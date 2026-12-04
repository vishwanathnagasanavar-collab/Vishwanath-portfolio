import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { closeDb, getDb, initializeDatabase } from '../config/database.js';
import { isValidEmail } from './validators.js';

dotenv.config();

async function runSeed() {
  const email = (process.argv[2] || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || '';
  const name = (process.argv[4] || process.env.ADMIN_NAME || 'Portfolio Admin').trim();

  if (!email || !isValidEmail(email)) {
    console.error('Error: Provide a valid ADMIN_EMAIL in .env or as the first CLI argument.');
    process.exit(1);
  }

  if (!password || password.length < 8) {
    console.error(
      'Error: Provide an ADMIN_PASSWORD (minimum 8 characters) in .env or as the second CLI argument.'
    );
    process.exit(1);
  }

  await initializeDatabase();
  const db = await getDb();
  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await db.get('SELECT id, email FROM admins WHERE email = ?', [email]);
  if (existing) {
    await db.run(
      `UPDATE admins SET name = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?`,
      [name, passwordHash, existing.id]
    );
    console.log(`Updated existing admin account: ${email}`);
  } else {
    await db.run(
      `INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')`,
      [name, email, passwordHash]
    );
    console.log(`Created initial admin account: ${email}`);
  }

  await closeDb();
}

runSeed().catch(async (err) => {
  console.error('Failed to seed admin account:', err.message);
  await closeDb();
  process.exit(1);
});
