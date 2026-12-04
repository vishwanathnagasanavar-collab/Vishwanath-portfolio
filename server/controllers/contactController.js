import { getDb } from '../config/database.js';
import { AppError } from '../middleware/errorMiddleware.js';
import {
  detectContactSpam,
  isValidEmail,
  parseBooleanFlag,
  parsePositiveIntId,
  sanitizeText,
} from '../utils/validators.js';

export async function submitContactMessage(req, res, next) {
  try {
    const name = sanitizeText(req.body?.name, 100);
    const email = sanitizeText(req.body?.email, 254).toLowerCase();
    const subject = sanitizeText(req.body?.subject || 'Portfolio Inquiry', 150) || 'Portfolio Inquiry';
    const message = sanitizeText(req.body?.message, 3000);
    const honeypot = req.body?._gotcha ?? req.body?.website ?? '';

    const errors = {};
    if (name.length < 2) {
      errors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (subject.length < 2) {
      errors.subject = 'Subject must be at least 2 characters.';
    }
    if (message.length < 10) {
      errors.message = 'Message must be at least 10 characters long.';
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError('Please check your form details and try again.', 400, errors);
    }

    const spamReason = detectContactSpam({ name, email, subject, message, honeypot });
    if (spamReason) {
      throw new AppError(spamReason, 400);
    }

    const db = await getDb();

    // Prevent rapid duplicate submissions with identical email & message within 10 minutes
    const recentDuplicate = await db.get(
      `
      SELECT id FROM contact_messages
      WHERE email = ? AND message = ? AND datetime(created_at) >= datetime('now', '-10 minutes')
    `,
      [email, message]
    );

    if (recentDuplicate) {
      throw new AppError(
        'This exact message was already submitted recently. Please wait before sending again.',
        429
      );
    }

    const ipAddress = sanitizeText(req.ip || req.socket?.remoteAddress || '', 64);
    const userAgent = sanitizeText(req.get('user-agent') || '', 300);

    const result = await db.run(
      `
      INSERT INTO contact_messages (name, email, subject, message, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
      [name, email, subject, message, ipAddress, userAgent]
    );

    const created = await db.get(
      'SELECT id, name, email, subject, created_at FROM contact_messages WHERE id = ?',
      [result.lastInsertRowid]
    );

    res.status(201).json({
      success: true,
      message: 'Thank you — your message has been sent successfully.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllMessages(req, res, next) {
  try {
    const db = await getDb();
    const { status } = req.query;

    let query = 'SELECT * FROM contact_messages';
    if (status === 'unread') {
      query += ' WHERE is_read = 0';
    } else if (status === 'read') {
      query += ' WHERE is_read = 1';
    }
    query += ' ORDER BY created_at DESC, id DESC';

    const rows = await db.all(query);
    const unreadRow = await db.get(
      'SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = 0'
    );

    res.json({
      success: true,
      count: rows.length,
      unreadCount: unreadRow.count,
      data: rows.map((row) => ({ ...row, is_read: Boolean(row.is_read) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMessageById(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid message ID.', 400);
    }

    const db = await getDb();
    const row = await db.get('SELECT * FROM contact_messages WHERE id = ?', [id]);
    if (!row) {
      throw new AppError('Contact message not found.', 404);
    }

    res.json({
      success: true,
      data: { ...row, is_read: Boolean(row.is_read) },
    });
  } catch (err) {
    next(err);
  }
}

export async function markMessageRead(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid message ID.', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM contact_messages WHERE id = ?', [id]);
    if (!existing) {
      throw new AppError('Contact message not found.', 404);
    }

    const isRead =
      req.body?.is_read !== undefined ? parseBooleanFlag(req.body.is_read, true) : true;
    const flag = isRead ? 1 : 0;

    await db.run(
      `
      UPDATE contact_messages
      SET is_read = ?, read_at = CASE WHEN ? = 1 THEN COALESCE(read_at, datetime('now')) ELSE NULL END
      WHERE id = ?
    `,
      [flag, flag, id]
    );

    const updated = await db.get('SELECT * FROM contact_messages WHERE id = ?', [id]);
    res.json({
      success: true,
      message: isRead ? 'Message marked as read.' : 'Message marked as unread.',
      data: { ...updated, is_read: Boolean(updated.is_read) },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid message ID.', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT id FROM contact_messages WHERE id = ?', [id]);
    if (!existing) {
      throw new AppError('Contact message not found.', 404);
    }

    await db.run('DELETE FROM contact_messages WHERE id = ?', [id]);
    res.json({
      success: true,
      message: 'Message deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}
