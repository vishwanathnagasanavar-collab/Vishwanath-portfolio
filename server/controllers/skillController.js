import { getDb } from '../config/database.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteLocalUploadIfExists } from '../utils/fileHelpers.js';
import {
  isValidHttpOrUploadUrl,
  parsePositiveIntId,
  sanitizeText,
  slugify,
} from '../utils/validators.js';

const DEFAULT_CATEGORY_METADATA = {
  'AI & Engineering': {
    icon: 'neurology',
    description: 'Model training, computer vision pipelines, and data-driven automation.',
  },
  'Web & Version Control': {
    icon: 'code',
    description: 'Responsive interfaces, component architecture, and collaborative workflows.',
  },
  'Creative Direction': {
    icon: 'palette',
    description: 'Visual identity, editorial layout composition, and motion storytelling.',
  },
};

function groupSkillsByCategory(skills) {
  const groupMap = new Map();

  for (const skill of skills) {
    const existing = groupMap.get(skill.category);
    const meta = DEFAULT_CATEGORY_METADATA[skill.category] || {
      icon: skill.category_icon || skill.icon || 'code',
      description: skill.category_description || '',
    };

    if (!existing) {
      groupMap.set(skill.category, {
        id: slugify(skill.category) || 'skills',
        title: skill.category,
        icon: skill.category_icon || meta.icon,
        description: skill.category_description || meta.description,
        skills: [skill.name],
        items: [skill],
      });
    } else {
      existing.skills.push(skill.name);
      existing.items.push(skill);
    }
  }

  return Array.from(groupMap.values());
}

export async function getAllSkills(req, res, next) {
  try {
    const db = await getDb();
    const { category } = req.query;

    const rows =
      typeof category === 'string' && category.trim()
        ? await db.all(
            'SELECT * FROM skills WHERE category = ? ORDER BY display_order ASC, id ASC',
            [category.trim()]
          )
        : await db.all('SELECT * FROM skills ORDER BY display_order ASC, id ASC');

    res.json({
      success: true,
      count: rows.length,
      data: rows,
      groups: groupSkillsByCategory(rows),
    });
  } catch (err) {
    next(err);
  }
}

export async function getSkillById(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid skill ID.', 400);
    }

    const db = await getDb();
    const row = await db.get('SELECT * FROM skills WHERE id = ?', [id]);
    if (!row) {
      throw new AppError('Skill not found.', 404);
    }

    res.json({
      success: true,
      data: row,
    });
  } catch (err) {
    next(err);
  }
}

export async function createSkill(req, res, next) {
  try {
    const db = await getDb();
    const name = sanitizeText(req.body?.name, 80);
    const category = sanitizeText(req.body?.category, 80);

    if (!name) {
      throw new AppError('Skill name is required.', 400);
    }
    if (!category) {
      throw new AppError('Skill category is required.', 400);
    }

    const rawProficiency = req.body?.proficiency ?? 80;
    const proficiency = Number(rawProficiency);
    if (!Number.isInteger(proficiency) || proficiency < 1 || proficiency > 100) {
      throw new AppError('Skill proficiency must be an integer between 1 and 100.', 400);
    }

    const defaultMeta = DEFAULT_CATEGORY_METADATA[category] || {};
    const categoryIcon = sanitizeText(
      req.body?.category_icon || req.body?.icon || defaultMeta.icon || 'code',
      50
    );
    const categoryDescription = sanitizeText(
      req.body?.category_description ?? defaultMeta.description ?? '',
      400
    );
    const icon = sanitizeText(req.body?.icon || categoryIcon, 80);
    const imageUrl = req.file
      ? req.file.publicUrl
      : sanitizeText(req.body?.image_url ?? '', 500);

    if (!isValidHttpOrUploadUrl(imageUrl)) {
      throw new AppError('Skill image URL must be a valid HTTP/HTTPS URL or uploaded path.', 400);
    }

    const displayOrder = Number.isFinite(Number(req.body?.display_order))
      ? Number(req.body.display_order)
      : 0;

    const result = await db.run(
      `
      INSERT INTO skills (
        name, category, category_icon, category_description,
        proficiency, icon, image_url, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        name,
        category,
        categoryIcon,
        categoryDescription,
        proficiency,
        icon,
        imageUrl,
        displayOrder,
      ]
    );

    const created = await db.get('SELECT * FROM skills WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({
      success: true,
      message: 'Skill added successfully.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSkill(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid skill ID.', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM skills WHERE id = ?', [id]);
    if (!existing) {
      throw new AppError('Skill not found.', 404);
    }

    const name = req.body?.name !== undefined ? sanitizeText(req.body.name, 80) : existing.name;
    const category =
      req.body?.category !== undefined ? sanitizeText(req.body.category, 80) : existing.category;

    if (!name) {
      throw new AppError('Skill name cannot be empty.', 400);
    }
    if (!category) {
      throw new AppError('Skill category cannot be empty.', 400);
    }

    const proficiency =
      req.body?.proficiency !== undefined ? Number(req.body.proficiency) : existing.proficiency;
    if (!Number.isInteger(proficiency) || proficiency < 1 || proficiency > 100) {
      throw new AppError('Skill proficiency must be an integer between 1 and 100.', 400);
    }

    const categoryIcon =
      req.body?.category_icon !== undefined
        ? sanitizeText(req.body.category_icon, 50)
        : existing.category_icon;
    const categoryDescription =
      req.body?.category_description !== undefined
        ? sanitizeText(req.body.category_description, 400)
        : existing.category_description;
    const icon = req.body?.icon !== undefined ? sanitizeText(req.body.icon, 80) : existing.icon;

    let imageUrl = existing.image_url;
    if (req.file) {
      imageUrl = req.file.publicUrl;
    } else if (req.body?.image_url !== undefined) {
      imageUrl = sanitizeText(req.body.image_url, 500);
    }

    if (!isValidHttpOrUploadUrl(imageUrl)) {
      throw new AppError('Skill image URL must be a valid HTTP/HTTPS URL or uploaded path.', 400);
    }

    const displayOrder =
      req.body?.display_order !== undefined && Number.isFinite(Number(req.body.display_order))
        ? Number(req.body.display_order)
        : existing.display_order;

    await db.run(
      `
      UPDATE skills
      SET name = ?, category = ?, category_icon = ?, category_description = ?,
          proficiency = ?, icon = ?, image_url = ?, display_order = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `,
      [
        name,
        category,
        categoryIcon,
        categoryDescription,
        proficiency,
        icon,
        imageUrl,
        displayOrder,
        id,
      ]
    );

    if (existing.image_url && existing.image_url !== imageUrl) {
      deleteLocalUploadIfExists(existing.image_url);
    }

    const updated = await db.get('SELECT * FROM skills WHERE id = ?', [id]);
    res.json({
      success: true,
      message: 'Skill updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteSkill(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid skill ID.', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM skills WHERE id = ?', [id]);
    if (!existing) {
      throw new AppError('Skill not found.', 404);
    }

    await db.run('DELETE FROM skills WHERE id = ?', [id]);
    deleteLocalUploadIfExists(existing.image_url);

    res.json({
      success: true,
      message: 'Skill deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}
