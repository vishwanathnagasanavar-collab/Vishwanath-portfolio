import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

// Configure isolated test environment before importing app modules
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-api-test-'));
const testDbPath = path.join(tempDir, 'test-portfolio.db');

process.env.NODE_ENV = 'test';
process.env.SQLITE_DB_PATH = testDbPath;
process.env.JWT_SECRET = 'test-super-secret-jwt-key-at-least-32-chars';
process.env.ADMIN_NAME = 'Test Admin';
process.env.ADMIN_EMAIL = 'admin@testportfolio.dev';
process.env.ADMIN_PASSWORD = 'StrongTestPassword!2026';
process.env.LOGIN_RATE_LIMIT_MAX = '50';
process.env.CONTACT_RATE_LIMIT_MAX = '50';

const { closeDb, getDb } = await import('../config/database.js');
const { createApp } = await import('../server.js');
const { deleteLocalUploadIfExists } = await import('../utils/fileHelpers.js');

// Minimal valid 1x1 PNG buffer (68 bytes)
const VALID_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

// Minimal valid PDF buffer
const VALID_PDF_BUFFER = Buffer.from(
  '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n',
  'utf8'
);

describe('Portfolio Backend API Integration Tests', () => {
  let server;
  let baseUrl;
  let adminToken;
  const uploadedArtifacts = [];

  before(async () => {
    const app = await createApp({ dbPath: testDbPath });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    for (const url of uploadedArtifacts) {
      deleteLocalUploadIfExists(url);
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closeDb();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('initializes SQLite tables, seeds portfolio data, and checks health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.database, 'connected');

    const db = await getDb();
    const tableRows = await db.all("SELECT name FROM sqlite_master WHERE type='table'");
    const tables = tableRows.map((r) => r.name);

    for (const expected of [
      'admins',
      'projects',
      'skills',
      'certificates',
      'contact_messages',
      'profile',
    ]) {
      assert.ok(tables.includes(expected), `Missing table: ${expected}`);
    }
  });

  it('rejects unauthenticated requests to protected admin routes', async () => {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'POST', path: '/api/projects' },
      { method: 'POST', path: '/api/skills' },
      { method: 'POST', path: '/api/certificates' },
      { method: 'GET', path: '/api/contact' },
      { method: 'PUT', path: '/api/profile' },
      { method: 'POST', path: '/api/profile/resume' },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401, `Expected 401 for ${ep.method} ${ep.path}`);
    }
  });

  it('authenticates admin with bcrypt + JWT and verifies /api/auth/me', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: 'WrongPassword123',
      }),
    });
    assert.equal(badRes.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.success, true);
    assert.ok(loginBody.token);
    assert.equal(loginBody.admin.email, process.env.ADMIN_EMAIL);
    assert.equal(loginBody.admin.password_hash, undefined);

    adminToken = loginBody.token;

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.admin.email, process.env.ADMIN_EMAIL);
  });

  it('performs full Project CRUD including image upload and cleanup', async () => {
    const listRes = await fetch(`${baseUrl}/api/projects`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.ok(listBody.data.length >= 5);

    const form = new FormData();
    form.append('title', 'Neural Telemetry Dashboard');
    form.append('description', 'Real-time telemetry dashboard for autonomous edge robotics.');
    form.append('technologies', 'Node.js · Express · React · SQLite');
    form.append('category', 'AI & IoT');
    form.append('featured', 'true');
    form.append('github_url', 'https://github.com/example/telemetry');
    form.append('live_demo_url', 'https://telemetry.example.com');
    form.append('image', new Blob([VALID_PNG_BUFFER], { type: 'image/png' }), 'preview.png');

    const createRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    assert.equal(createRes.status, 201);
    const createdBody = await createRes.json();
    const projectId = createdBody.data.id;
    assert.ok(createdBody.data.image_url.startsWith('/uploads/projects/'));
    uploadedArtifacts.push(createdBody.data.image_url);

    // Serve uploaded image back over HTTP
    const imgRes = await fetch(`${baseUrl}${createdBody.data.image_url}`);
    assert.equal(imgRes.status, 200);

    const getOneRes = await fetch(`${baseUrl}/api/projects/${projectId}`);
    assert.equal(getOneRes.status, 200);

    const updateRes = await fetch(`${baseUrl}/api/projects/${projectId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Neural Telemetry Dashboard v2',
        featured: false,
      }),
    });
    assert.equal(updateRes.status, 200);
    const updatedBody = await updateRes.json();
    assert.equal(updatedBody.data.title, 'Neural Telemetry Dashboard v2');
    assert.equal(updatedBody.data.featured, false);

    const deleteRes = await fetch(`${baseUrl}/api/projects/${projectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteRes.status, 200);

    const verifyMissing = await fetch(`${baseUrl}/api/projects/${projectId}`);
    assert.equal(verifyMissing.status, 404);
  });

  it('performs full Skills CRUD and returns grouped skills', async () => {
    const createRes = await fetch(`${baseUrl}/api/skills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'PyTorch',
        category: 'AI & Engineering',
        proficiency: 87,
        icon: 'neurology',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    const skillId = created.data.id;

    const listRes = await fetch(`${baseUrl}/api/skills`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.ok(Array.isArray(listBody.groups));
    const aiGroup = listBody.groups.find((g) => g.title === 'AI & Engineering');
    assert.ok(aiGroup.skills.includes('PyTorch'));

    const updateRes = await fetch(`${baseUrl}/api/skills/${skillId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ proficiency: 92 }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.data.proficiency, 92);

    const deleteRes = await fetch(`${baseUrl}/api/skills/${skillId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteRes.status, 200);
  });

  it('performs full Certificate CRUD including PDF upload validation', async () => {
    const form = new FormData();
    form.append('name', 'Deep Learning Specialization');
    form.append('issuing_organisation', 'DeepLearning.AI');
    form.append('issue_date', '2026-06-15');
    form.append('description', 'Completed neural networks, CNNs, and sequence models.');
    form.append('document', new Blob([VALID_PDF_BUFFER], { type: 'application/pdf' }), 'cert.pdf');

    const createRes = await fetch(`${baseUrl}/api/certificates`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    const certId = created.data.id;
    assert.ok(created.data.document_url.startsWith('/uploads/certificates/'));
    uploadedArtifacts.push(created.data.document_url);

    const listRes = await fetch(`${baseUrl}/api/certificates`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.data.length, 1);

    const updateRes = await fetch(`${baseUrl}/api/certificates/${certId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ issuing_organisation: 'DeepLearning.AI & Coursera' }),
    });
    assert.equal(updateRes.status, 200);

    const deleteRes = await fetch(`${baseUrl}/api/certificates/${certId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteRes.status, 200);
  });

  it('rejects disguised/invalid file uploads with magic-byte verification', async () => {
    const fakePdfForm = new FormData();
    fakePdfForm.append(
      'resume_file',
      new Blob([Buffer.from('<script>alert(1)</script>')], { type: 'application/pdf' }),
      'malicious.pdf'
    );

    const badResumeRes = await fetch(`${baseUrl}/api/profile/resume`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: fakePdfForm,
    });
    assert.equal(badResumeRes.status, 400);
  });

  it('validates contact submissions, blocks spam, and supports admin message management', async () => {
    const invalidRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'not-an-email',
        message: 'short',
      }),
    });
    assert.equal(invalidRes.status, 400);

    const spamRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Spam Bot',
        email: 'bot@example.com',
        subject: 'Offer',
        message: 'Check this out right now!',
        _gotcha: 'http://spam.invalid',
      }),
    });
    assert.equal(spamRes.status, 400);

    const validRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Recruiter Jane',
        email: 'jane@techcorp.com',
        subject: 'AI/ML Internship Opportunity',
        message: 'Hi Vishwanath, we would love to discuss an AI/ML internship role with you.',
      }),
    });
    assert.equal(validRes.status, 201);
    const validBody = await validRes.json();
    const msgId = validBody.data.id;

    // Duplicate check
    const dupRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Recruiter Jane',
        email: 'jane@techcorp.com',
        subject: 'AI/ML Internship Opportunity',
        message: 'Hi Vishwanath, we would love to discuss an AI/ML internship role with you.',
      }),
    });
    assert.equal(dupRes.status, 429);

    const adminListRes = await fetch(`${baseUrl}/api/contact`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminListRes.status, 200);
    const adminListBody = await adminListRes.json();
    assert.equal(adminListBody.unreadCount, 1);

    const markReadRes = await fetch(`${baseUrl}/api/contact/${msgId}/read`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ is_read: true }),
    });
    assert.equal(markReadRes.status, 200);
    const markReadBody = await markReadRes.json();
    assert.equal(markReadBody.data.is_read, true);

    const deleteMsgRes = await fetch(`${baseUrl}/api/contact/${msgId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteMsgRes.status, 200);
  });

  it('reads and updates profile, profile image, and resume PDF', async () => {
    const getRes = await fetch(`${baseUrl}/api/profile`);
    assert.equal(getRes.status, 200);
    const profileBody = await getRes.json();
    assert.equal(profileBody.data.name, 'Vishwanath Nagasanavar');

    const updateRes = await fetch(`${baseUrl}/api/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        location: 'Bengaluru, Karnataka, India',
      }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.data.location, 'Bengaluru, Karnataka, India');

    const imgForm = new FormData();
    imgForm.append(
      'profile_image',
      new Blob([VALID_PNG_BUFFER], { type: 'image/png' }),
      'avatar.png'
    );
    const avatarRes = await fetch(`${baseUrl}/api/profile/image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: imgForm,
    });
    assert.equal(avatarRes.status, 200);
    const avatarBody = await avatarRes.json();
    assert.ok(avatarBody.data.profile_image.startsWith('/uploads/profile/'));
    uploadedArtifacts.push(avatarBody.data.profile_image);

    const resumeForm = new FormData();
    resumeForm.append(
      'resume_file',
      new Blob([VALID_PDF_BUFFER], { type: 'application/pdf' }),
      'vishwanath-resume.pdf'
    );
    const resumeRes = await fetch(`${baseUrl}/api/profile/resume`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: resumeForm,
    });
    assert.equal(resumeRes.status, 200);
    const resumeBody = await resumeRes.json();
    assert.ok(resumeBody.data.resume_file.startsWith('/uploads/resume/'));
    uploadedArtifacts.push(resumeBody.data.resume_file);
  });

  it('supports admin password update, logout, and exposes rate limit headers', async () => {
    const newPassword = 'UpdatedStrongPassword!2026';
    const pwRes = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        currentPassword: process.env.ADMIN_PASSWORD,
        newPassword,
      }),
    });
    assert.equal(pwRes.status, 200);

    const reloginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: newPassword,
      }),
    });
    assert.equal(reloginRes.status, 200);
    assert.ok(reloginRes.headers.get('ratelimit-limit'));

    const reloginBody = await reloginRes.json();
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${reloginBody.token}` },
    });
    assert.equal(logoutRes.status, 200);
  });
});
