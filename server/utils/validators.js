export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidHttpOrUploadUrl(value) {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeText(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLength);
}

export function parseJsonArrayField(value, fallback = []) {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return trimmed
        .split(/\r?\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return fallback;
}

export function parseBooleanFlag(value, fallback = false) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (lower === 'true' || lower === '1' || lower === 'yes') return true;
    if (lower === 'false' || lower === '0' || lower === 'no') return false;
  }
  return fallback;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function detectContactSpam({ name, email, subject, message, honeypot }) {
  if (honeypot && String(honeypot).trim().length > 0) {
    return 'Spam submission detected.';
  }

  const combined = `${name} ${subject} ${message}`;
  const urlMatches = combined.match(/https?:\/\/|www\./gi) || [];
  if (urlMatches.length > 3) {
    return 'Message contains too many external links.';
  }

  if (/(.)\1{14,}/.test(message)) {
    return 'Message appears to contain invalid repeated characters.';
  }

  const blockedPhrases = ['viagra', 'casino', 'crypto giveaway', 'seo backlinks'];
  const lowerMsg = combined.toLowerCase();
  if (blockedPhrases.some((phrase) => lowerMsg.includes(phrase))) {
    return 'Message was flagged as potential spam.';
  }

  return null;
}

export function parsePositiveIntId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}
