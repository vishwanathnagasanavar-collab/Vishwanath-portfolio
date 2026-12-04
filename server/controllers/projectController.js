import { getDb } from '../config/database.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteLocalUploadIfExists } from '../utils/fileHelpers.js';
import {
  isValidHttpOrUploadUrl,
  parseBooleanFlag,
  parseJsonArrayField,
  parsePositiveIntId,
  sanitizeText,
  slugify,
} from '../utils/validators.js';

const VALID_FALLBACK_ICONS = new Set(['sprout', 'bot', 'qr', 'graduation', 'printer', 'code']);

function formatProject(row) {
  let highlights = [];
  try {
    const parsed = JSON.parse(row.highlights || '[]');
    highlights = Array.isArray(parsed) ? parsed : [];
  } catch {
    highlights = [];
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    technologies: row.technologies,
    stack: row.technologies,
    category: row.category,
    featured: Boolean(row.featured),
    image_url: row.image_url,
    image_alt: row.image_alt || `${row.title} preview`,
    github_url: row.github_url,
    live_demo_url: row.live_demo_url,
    highlights,
    architecture_summary: row.architecture_summary,
    fallback_icon: row.fallback_icon,
    display_order: row.display_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function findProjectRow(db, rawIdentifier) {
  const numericId = parsePositiveIntId(rawIdentifier);
  if (numericId !== null) {
    return db.get('SELECT * FROM projects WHERE id = ?', [numericId]);
  }
  return db.get('SELECT * FROM projects WHERE slug = ?', [String(rawIdentifier)]);
}

export async function getAllProjects(req, res, next) {
  try {
    const db = await getDb();
    const { category, featured } = req.query;

    const conditions = [];
    const params = [];

    if (typeof category === 'string' && category.trim()) {
      conditions.push('category = ?');
      params.push(category.trim());
    }

    if (featured !== undefined) {
      conditions.push('featured = ?');
      params.push(parseBooleanFlag(featured) ? 1 : 0);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await db.all(
      `SELECT * FROM projects ${whereClause} ORDER BY featured DESC, display_order ASC, id ASC`,
      params
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows.map(formatProject),
    });
  } catch (err) {
    next(err);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const db = await getDb();
    const row = await findProjectRow(db, req.params.id);
    if (!row) {
      throw new AppError('Project not found.', 404);
    }

    res.json({
      success: true,
      data: formatProject(row),
    });
  } catch (err) {
    next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const db = await getDb();
    const title = sanitizeText(req.body?.title, 160);
    const description = sanitizeText(req.body?.description, 2000);
    const technologies = sanitizeText(req.body?.technologies ?? req.body?.stack, 300);

    if (title.length < 2) {
      throw new AppError('Project title is required (minimum 2 characters).', 400);
    }
    if (description.length < 10) {
      throw new AppError('Project description is required (minimum 10 characters).', 400);
    }
    if (!technologies) {
      throw new AppError('Project technologies are required.', 400);
    }

    const githubUrl = sanitizeText(req.body?.github_url ?? req.body?.githubUrl ?? '', 500);
    const liveDemoUrl = sanitizeText(req.body?.live_demo_url ?? req.body?.liveDemoUrl ?? '', 500);
    const providedImageUrl = sanitizeText(req.body?.image_url ?? req.body?.imageUrl ?? '', 1000);
    const imageUrl = req.file ? req.file.publicUrl : providedImageUrl;

    if (!isValidHttpOrUploadUrl(githubUrl)) {
      throw new AppError('GitHub repository URL must be a valid HTTP/HTTPS URL.', 400);
    }
    if (!isValidHttpOrUploadUrl(liveDemoUrl)) {
      throw new AppError('Live demo URL must be a valid HTTP/HTTPS URL.', 400);
    }
    if (!isValidHttpOrUploadUrl(imageUrl)) {
      throw new AppError('Project image URL must be a valid HTTP/HTTPS URL or uploaded path.', 400);
    }

    const category = sanitizeText(req.body?.category || 'Web Apps', 80);
    const featured = parseBooleanFlag(req.body?.featured, false) ? 1 : 0;
    const imageAlt = sanitizeText(req.body?.image_alt ?? req.body?.imageAlt ?? `${title} preview`, 250);
    const highlights = parseJsonArrayField(req.body?.highlights, [])
      .map((item) => sanitizeText(String(item), 400))
      .filter(Boolean);
    const architectureSummary = sanitizeText(
      req.body?.architecture_summary ?? req.body?.architectureSummary ?? '',
      1500
    );
    const requestedIcon = sanitizeText(req.body?.fallback_icon ?? req.body?.fallbackIcon ?? 'code', 30);
    const fallbackIcon = VALID_FALLBACK_ICONS.has(requestedIcon) ? requestedIcon : 'code';
    const displayOrder = Number.isFinite(Number(req.body?.display_order))
      ? Number(req.body.display_order)
      : 0;

    const baseSlug = slugify(req.body?.slug || title) || `project-${Date.now()}`;
    let slug = baseSlug;
    let suffix = 1;
    while (await db.get('SELECT id FROM projects WHERE slug = ?', [slug])) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const result = await db.run(
      `
      INSERT INTO projects (
        slug, title, description, technologies, category, featured,
        image_url, image_alt, github_url, live_demo_url,
        highlights, architecture_summary, fallback_icon, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        slug,
        title,
        description,
        technologies,
        category,
        featured,
        imageUrl,
        imageAlt,
        githubUrl,
        liveDemoUrl,
        JSON.stringify(highlights),
        architectureSummary,
        fallbackIcon,
        displayOrder,
      ]
    );

    const created = await db.get('SELECT * FROM projects WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: formatProject(created),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const db = await getDb();
    const existing = await findProjectRow(db, req.params.id);
    if (!existing) {
      throw new AppError('Project not found.', 404);
    }

    const title =
      req.body?.title !== undefined ? sanitizeText(req.body.title, 160) : existing.title;
    const description =
      req.body?.description !== undefined
        ? sanitizeText(req.body.description, 2000)
        : existing.description;
    const technologies =
      req.body?.technologies !== undefined || req.body?.stack !== undefined
        ? sanitizeText(req.body?.technologies ?? req.body?.stack, 300)
        : existing.technologies;

    if (title.length < 2) {
      throw new AppError('Project title must be at least 2 characters.', 400);
    }
    if (description.length < 10) {
      throw new AppError('Project description must be at least 10 characters.', 400);
    }
    if (!technologies) {
      throw new AppError('Project technologies cannot be empty.', 400);
    }

    const githubUrl =
      req.body?.github_url !== undefined || req.body?.githubUrl !== undefined
        ? sanitizeText(req.body?.github_url ?? req.body?.githubUrl, 500)
        : existing.github_url;
    const liveDemoUrl =
      req.body?.live_demo_url !== undefined || req.body?.liveDemoUrl !== undefined
        ? sanitizeText(req.body?.live_demo_url ?? req.body?.liveDemoUrl, 500)
        : existing.live_demo_url;

    let imageUrl = existing.image_url;
    if (req.file) {
      imageUrl = req.file.publicUrl;
    } else if (req.body?.image_url !== undefined || req.body?.imageUrl !== undefined) {
      imageUrl = sanitizeText(req.body?.image_url ?? req.body?.imageUrl, 1000);
    }

    if (!isValidHttpOrUploadUrl(githubUrl)) {
      throw new AppError('GitHub repository URL must be a valid HTTP/HTTPS URL.', 400);
    }
    if (!isValidHttpOrUploadUrl(liveDemoUrl)) {
      throw new AppError('Live demo URL must be a valid HTTP/HTTPS URL.', 400);
    }
    if (!isValidHttpOrUploadUrl(imageUrl)) {
      throw new AppError('Project image URL must be a valid HTTP/HTTPS URL or uploaded path.', 400);
    }

    const category =
      req.body?.category !== undefined ? sanitizeText(req.body.category, 80) : existing.category;
    const featured =
      req.body?.featured !== undefined
        ? parseBooleanFlag(req.body.featured)
          ? 1
          : 0
        : existing.featured;
    const imageAlt =
      req.body?.image_alt !== undefined || req.body?.imageAlt !== undefined
        ? sanitizeText(req.body?.image_alt ?? req.body?.imageAlt, 250)
        : existing.image_alt;
    const highlights =
      req.body?.highlights !== undefined
        ? JSON.stringify(
            parseJsonArrayField(req.body.highlights, [])
              .map((item) => sanitizeText(String(item), 400))
              .filter(Boolean)
          )
        : existing.highlights;
    const architectureSummary =
      req.body?.architecture_summary !== undefined || req.body?.architectureSummary !== undefined
        ? sanitizeText(req.body?.architecture_summary ?? req.body?.architectureSummary, 1500)
        : existing.architecture_summary;
    const requestedIcon =
      req.body?.fallback_icon ?? req.body?.fallbackIcon ?? existing.fallback_icon;
    const fallbackIcon = VALID_FALLBACK_ICONS.has(requestedIcon)
      ? requestedIcon
      : existing.fallback_icon;
    const displayOrder =
      req.body?.display_order !== undefined && Number.isFinite(Number(req.body.display_order))
        ? Number(req.body.display_order)
        : existing.display_order;

    await db.run(
      `
      UPDATE projects
      SET title = ?, description = ?, technologies = ?, category = ?, featured = ?,
          image_url = ?, image_alt = ?, github_url = ?, live_demo_url = ?,
          highlights = ?, architecture_summary = ?, fallback_icon = ?,
          display_order = ?, updated_at = datetime('now')
      WHERE id = ?
    `,
      [
        title,
        description,
        technologies,
        category,
        featured,
        imageUrl,
        imageAlt,
        githubUrl,
        liveDemoUrl,
        highlights,
        architectureSummary,
        fallbackIcon,
        displayOrder,
        existing.id,
      ]
    );

    if (existing.image_url && existing.image_url !== imageUrl) {
      deleteLocalUploadIfExists(existing.image_url);
    }

    const updated = await db.get('SELECT * FROM projects WHERE id = ?', [existing.id]);
    res.json({
      success: true,
      message: 'Project updated successfully.',
      data: formatProject(updated),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const db = await getDb();
    const existing = await findProjectRow(db, req.params.id);
    if (!existing) {
      throw new AppError('Project not found.', 404);
    }

    await db.run('DELETE FROM projects WHERE id = ?', [existing.id]);
    deleteLocalUploadIfExists(existing.image_url);

    res.json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}
