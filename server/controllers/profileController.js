import { getDb } from '../config/database.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteLocalUploadIfExists } from '../utils/fileHelpers.js';
import { isValidEmail, isValidHttpOrUploadUrl, sanitizeText } from '../utils/validators.js';

function safeParseJson(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function formatProfile(row) {
  return {
    id: row.id,
    monogram: row.monogram,
    name: row.name,
    professional_title: row.professional_title,
    role: row.professional_title,
    institution: row.institution,
    location: row.location,
    email: row.email,
    hero_bio: row.hero_bio,
    about_heading: row.about_heading,
    about_paragraphs: safeParseJson(row.about_paragraphs, []),
    professional_interests: safeParseJson(row.professional_interests, []),
    profile_image: row.profile_image,
    profile_image_alt: row.profile_image_alt,
    resume_file: row.resume_file,
    social_links: safeParseJson(row.social_links, []),
    education_details: safeParseJson(row.education_details, []),
    updated_at: row.updated_at,
  };
}

function parseArrayPayload(value, fieldName) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      throw new AppError(`${fieldName} must be a valid JSON array.`, 400);
    }
  }
  throw new AppError(`${fieldName} must be an array.`, 400);
}

export async function getProfile(_req, res, next) {
  try {
    const db = await getDb();
    const row = await db.get('SELECT * FROM profile WHERE id = 1');
    if (!row) {
      throw new AppError('Profile record is not initialized.', 404);
    }

    res.json({
      success: true,
      data: formatProfile(row),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM profile WHERE id = 1');
    if (!existing) {
      throw new AppError('Profile record is not initialized.', 404);
    }

    const monogram =
      req.body?.monogram !== undefined
        ? sanitizeText(req.body.monogram, 10)
        : existing.monogram;
    const name =
      req.body?.name !== undefined ? sanitizeText(req.body.name, 120) : existing.name;
    const professionalTitle =
      req.body?.professional_title !== undefined || req.body?.role !== undefined
        ? sanitizeText(req.body?.professional_title ?? req.body?.role, 200)
        : existing.professional_title;
    const institution =
      req.body?.institution !== undefined
        ? sanitizeText(req.body.institution, 160)
        : existing.institution;
    const location =
      req.body?.location !== undefined
        ? sanitizeText(req.body.location, 160)
        : existing.location;
    const email =
      req.body?.email !== undefined
        ? sanitizeText(req.body.email, 254).toLowerCase()
        : existing.email;
    const heroBio =
      req.body?.hero_bio !== undefined
        ? sanitizeText(req.body.hero_bio, 1000)
        : existing.hero_bio;
    const aboutHeading =
      req.body?.about_heading !== undefined
        ? sanitizeText(req.body.about_heading, 240)
        : existing.about_heading;

    if (!name) throw new AppError('Name cannot be empty.', 400);
    if (!professionalTitle) throw new AppError('Professional title cannot be empty.', 400);
    if (!isValidEmail(email)) throw new AppError('Please provide a valid email address.', 400);
    if (!heroBio) throw new AppError('Hero bio / about summary cannot be empty.', 400);

    const aboutParagraphs =
      req.body?.about_paragraphs !== undefined
        ? JSON.stringify(
            parseArrayPayload(req.body.about_paragraphs, 'about_paragraphs')
              .map((p) => sanitizeText(String(p), 1200))
              .filter(Boolean)
          )
        : existing.about_paragraphs;

    const professionalInterests =
      req.body?.professional_interests !== undefined
        ? JSON.stringify(
            parseArrayPayload(req.body.professional_interests, 'professional_interests')
              .map((item) => sanitizeText(String(item), 80))
              .filter(Boolean)
          )
        : existing.professional_interests;

    let socialLinks = existing.social_links;
    if (req.body?.social_links !== undefined) {
      const parsed = parseArrayPayload(req.body.social_links, 'social_links');
      const cleaned = parsed.map((item) => {
        const sName = sanitizeText(item?.name || '', 40);
        const href = sanitizeText(item?.href || '', 500);
        const ariaLabel = sanitizeText(item?.ariaLabel || `${name} on ${sName}`, 120);
        if (!sName || !href || !isValidHttpOrUploadUrl(href)) {
          throw new AppError('Each social link must have a name and a valid HTTP/HTTPS URL.', 400);
        }
        return { name: sName, href, ariaLabel };
      });
      socialLinks = JSON.stringify(cleaned);
    }

    let educationDetails = existing.education_details;
    if (req.body?.education_details !== undefined) {
      const parsed = parseArrayPayload(req.body.education_details, 'education_details');
      const cleaned = parsed.map((item, index) => {
        const degree = sanitizeText(item?.degree || '', 200);
        const inst = sanitizeText(item?.institution || '', 200);
        if (!degree || !inst) {
          throw new AppError(
            'Each education entry must include both degree and institution.',
            400
          );
        }
        return {
          id: sanitizeText(item?.id || `edu-${index + 1}`, 60),
          kicker: sanitizeText(item?.kicker || 'Academic Credential', 80),
          degree,
          institution: inst,
          description: sanitizeText(item?.description || '', 800),
        };
      });
      educationDetails = JSON.stringify(cleaned);
    }

    const profileImage =
      req.body?.profile_image !== undefined
        ? sanitizeText(req.body.profile_image, 1000)
        : existing.profile_image;
    const profileImageAlt =
      req.body?.profile_image_alt !== undefined
        ? sanitizeText(req.body.profile_image_alt, 250)
        : existing.profile_image_alt;
    const resumeFile =
      req.body?.resume_file !== undefined
        ? sanitizeText(req.body.resume_file, 1000)
        : existing.resume_file;

    if (!isValidHttpOrUploadUrl(profileImage)) {
      throw new AppError('Profile image must be a valid HTTP/HTTPS URL or uploaded path.', 400);
    }
    if (!isValidHttpOrUploadUrl(resumeFile)) {
      throw new AppError('Resume file must be a valid HTTP/HTTPS URL or uploaded path.', 400);
    }

    await db.run(
      `
      UPDATE profile
      SET monogram = ?, name = ?, professional_title = ?, institution = ?, location = ?,
          email = ?, hero_bio = ?, about_heading = ?, about_paragraphs = ?,
          professional_interests = ?, profile_image = ?, profile_image_alt = ?,
          resume_file = ?, social_links = ?, education_details = ?,
          updated_at = datetime('now')
      WHERE id = 1
    `,
      [
        monogram,
        name,
        professionalTitle,
        institution,
        location,
        email,
        heroBio,
        aboutHeading,
        aboutParagraphs,
        professionalInterests,
        profileImage,
        profileImageAlt,
        resumeFile,
        socialLinks,
        educationDetails,
      ]
    );

    if (existing.profile_image && existing.profile_image !== profileImage) {
      deleteLocalUploadIfExists(existing.profile_image);
    }
    if (existing.resume_file && existing.resume_file !== resumeFile) {
      deleteLocalUploadIfExists(existing.resume_file);
    }

    const updated = await db.get('SELECT * FROM profile WHERE id = 1');
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: formatProfile(updated),
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('Please upload a valid profile image file (field: profile_image).', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM profile WHERE id = 1');
    if (!existing) {
      throw new AppError('Profile record is not initialized.', 404);
    }

    const altText =
      req.body?.profile_image_alt !== undefined
        ? sanitizeText(req.body.profile_image_alt, 250)
        : existing.profile_image_alt;

    await db.run(
      `
      UPDATE profile
      SET profile_image = ?, profile_image_alt = ?, updated_at = datetime('now')
      WHERE id = 1
    `,
      [req.file.publicUrl, altText]
    );

    if (existing.profile_image && existing.profile_image !== req.file.publicUrl) {
      deleteLocalUploadIfExists(existing.profile_image);
    }

    const updated = await db.get('SELECT * FROM profile WHERE id = 1');
    res.json({
      success: true,
      message: 'Profile image uploaded successfully.',
      data: formatProfile(updated),
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('Please upload a valid PDF resume file (field: resume_file).', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM profile WHERE id = 1');
    if (!existing) {
      throw new AppError('Profile record is not initialized.', 404);
    }

    await db.run(
      `
      UPDATE profile
      SET resume_file = ?, updated_at = datetime('now')
      WHERE id = 1
    `,
      [req.file.publicUrl]
    );

    if (existing.resume_file && existing.resume_file !== req.file.publicUrl) {
      deleteLocalUploadIfExists(existing.resume_file);
    }

    const updated = await db.get('SELECT * FROM profile WHERE id = 1');
    res.json({
      success: true,
      message: 'Resume PDF uploaded successfully.',
      data: formatProfile(updated),
    });
  } catch (err) {
    next(err);
  }
}
