import jwt from 'jsonwebtoken';
import { getDb } from '../config/database.js';
import { AppError } from './errorMiddleware.js';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new AppError(
      'Server authentication is not properly configured (JWT_SECRET missing or too short).',
      500
    );
  }
  return secret;
}

export async function verifyToken(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please provide a valid Bearer token.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication token is missing.', 401);
    }

    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);

    const db = await getDb();
    const admin = await db.get(
      'SELECT id, name, email, role, created_at FROM admins WHERE id = ? AND email = ?',
      [decoded.id, decoded.email]
    );

    if (!admin) {
      throw new AppError('Invalid or expired session. Please log in again.', 401);
    }

    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid authentication token.', 401));
    }
    return next(err);
  }
}
