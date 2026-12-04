import type { EducationItem, ProjectItem, SkillGroup } from '../data/portfolio';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const AUTH_TOKEN_KEY = 'portfolio_admin_token';

export interface PortfolioProfileData {
  monogram: string;
  name: string;
  role: string;
  institution: string;
  location: string;
  email: string;
  heroBio: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  professionalInterests: string[];
  portraitUrl: string;
  portraitAlt: string;
  resumeFile: string;
  socials: Array<{
    name: string;
    href: string;
    ariaLabel: string;
  }>;
  education: EducationItem[];
}

export interface CertificateItem {
  id: number;
  name: string;
  issuing_organisation: string;
  issue_date: string;
  credential_url: string;
  document_url: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  read_at: string | null;
}

export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(message: string, status: number, details?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

export function getStoredAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function clearStoredAuthToken(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (!(rest.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getStoredAuthToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (auth && response.status === 401) {
      clearStoredAuthToken();
    }
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.details
    );
  }

  return payload as T;
}

interface RawProfileResponse {
  success: boolean;
  data: {
    monogram: string;
    name: string;
    professional_title: string;
    institution: string;
    location: string;
    email: string;
    hero_bio: string;
    about_heading: string;
    about_paragraphs: string[];
    professional_interests: string[];
    profile_image: string;
    profile_image_alt: string;
    resume_file: string;
    social_links: Array<{ name: string; href: string; ariaLabel: string }>;
    education_details: EducationItem[];
  };
}

interface RawProject {
  id: number;
  slug: string;
  title: string;
  description: string;
  technologies: string;
  stack?: string;
  category: 'AI & IoT' | 'Web Apps';
  featured: boolean;
  image_url: string;
  image_alt: string;
  github_url: string;
  live_demo_url?: string;
  highlights: string[];
  architecture_summary: string;
  fallback_icon: ProjectItem['fallbackIcon'];
}

interface RawSkillsResponse {
  success: boolean;
  groups: Array<{
    id: string;
    title: string;
    icon: SkillGroup['icon'];
    description: string;
    skills: string[];
  }>;
}

export async function fetchProfile(signal?: AbortSignal): Promise<PortfolioProfileData> {
  const res = await apiRequest<RawProfileResponse>('/api/profile', { signal });
  const d = res.data;
  return {
    monogram: d.monogram,
    name: d.name,
    role: d.professional_title,
    institution: d.institution,
    location: d.location,
    email: d.email,
    heroBio: d.hero_bio,
    aboutHeading: d.about_heading,
    aboutParagraphs: d.about_paragraphs,
    professionalInterests: d.professional_interests,
    portraitUrl: resolveAssetUrl(d.profile_image),
    portraitAlt: d.profile_image_alt,
    resumeFile: resolveAssetUrl(d.resume_file),
    socials: d.social_links,
    education: d.education_details,
  };
}

export async function fetchProjects(signal?: AbortSignal): Promise<ProjectItem[]> {
  const res = await apiRequest<{ success: boolean; data: RawProject[] }>('/api/projects', {
    signal,
  });
  return res.data.map((p) => ({
    id: p.slug || String(p.id),
    title: p.title,
    stack: p.stack || p.technologies,
    category: p.category === 'AI & IoT' ? 'AI & IoT' : 'Web Apps',
    featured: Boolean(p.featured),
    description: p.description,
    imageUrl: resolveAssetUrl(p.image_url),
    imageAlt: p.image_alt,
    githubUrl: p.github_url,
    liveDemoUrl: p.live_demo_url || '',
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    architectureSummary: p.architecture_summary || '',
    fallbackIcon: p.fallback_icon || 'sprout',
  }));
}

export async function fetchSkills(signal?: AbortSignal): Promise<SkillGroup[]> {
  const res = await apiRequest<RawSkillsResponse>('/api/skills', { signal });
  return res.groups.map((g) => ({
    id: g.id,
    title: g.title,
    icon: g.icon === 'neurology' || g.icon === 'palette' ? g.icon : 'code',
    description: g.description,
    skills: g.skills,
  }));
}

export async function fetchCertificates(signal?: AbortSignal): Promise<CertificateItem[]> {
  const res = await apiRequest<{ success: boolean; data: CertificateItem[] }>(
    '/api/certificates',
    { signal }
  );
  return res.data.map((cert) => ({
    ...cert,
    document_url: resolveAssetUrl(cert.document_url),
  }));
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}): Promise<{ success: boolean; message: string }> {
  return apiRequest<{ success: boolean; message: string }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Admin Authentication & Session Handling
export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; admin: AdminUser }> {
  const res = await apiRequest<{ success: boolean; token: string; admin: AdminUser }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  setStoredAuthToken(res.token);
  return { token: res.token, admin: res.admin };
}

export async function fetchCurrentAdmin(): Promise<AdminUser | null> {
  const token = getStoredAuthToken();
  if (!token) return null;
  try {
    const res = await apiRequest<{ success: boolean; admin: AdminUser }>('/api/auth/me', {
      auth: true,
    });
    return res.admin;
  } catch {
    clearStoredAuthToken();
    return null;
  }
}

export async function logoutAdmin(): Promise<void> {
  const token = getStoredAuthToken();
  try {
    if (token) {
      await apiRequest('/api/auth/logout', { method: 'POST', auth: true });
    }
  } finally {
    clearStoredAuthToken();
  }
}

export async function fetchContactMessages(): Promise<{
  data: ContactMessageItem[];
  unreadCount: number;
}> {
  return apiRequest('/api/contact', { auth: true });
}

export async function markContactMessageRead(id: number, isRead = true) {
  return apiRequest(`/api/contact/${id}/read`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify({ is_read: isRead }),
  });
}

export async function deleteContactMessage(id: number) {
  return apiRequest(`/api/contact/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}
