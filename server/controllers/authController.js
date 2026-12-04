import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getDb } from '../config/database.js';
import { getJwtSecret } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { isValidEmail } from '../utils/validators.js';

export async function login(req, res, next) {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      throw new AppError('Please provide a valid email and password.', 400);
    }

    const db = await getDb();
    const admin = await db.get('SELECT * FROM admins WHERE email = ?', [email]);
    if (!admin) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role },
      getJwtSecret(),
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        created_at: admin.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

export function getCurrentAdmin(req, res) {
  res.json({
    success: true,
    admin: req.admin,
  });
}

export function logout(_req, res) {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export async function changePassword(req, res, next) {
  try {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || newPassword.length < 8) {
      throw new AppError(
        'Current password is required and new password must be at least 8 characters.',
        400
      );
    }

    const db = await getDb();
    const admin = await db.get('SELECT * FROM admins WHERE id = ?', [req.admin.id]);
    if (!admin) {
      throw new AppError('Admin account not found.', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password_hash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect.', 401);
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await db.run(
      `UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`,
      [newHash, admin.id]
    );

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}
