import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { bootstrapAdminFromEnv, getDb, initializeDatabase } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import { UPLOADS_ROOT } from './utils/fileHelpers.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function buildCorsOptions() {
  const configured = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const defaultDevOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];

  const allowedOrigins =
    configured.length > 0
      ? configured
      : process.env.NODE_ENV === 'production'
        ? []
        : defaultDevOrigins;

  return {
    origin(origin, callback) {
      // Allow same-origin, server-to-server, curl, and Postman requests with no Origin header
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin "${origin}" is not allowed by CORS policy.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

export async function createApp({ dbPath } = {}) {
  await initializeDatabase(dbPath);
  const adminStatus = await bootstrapAdminFromEnv();
  if (process.env.NODE_ENV !== 'test') {
    if (adminStatus.created) {
      console.log(`[Auth] Initial admin account created for ${adminStatus.email}`);
    } else if (adminStatus.reason && adminStatus.reason !== 'Admin account already exists') {
      console.warn(`[Auth] ${adminStatus.reason} Run "npm run seed:admin" to create an admin.`);
    }
  }

  fs.mkdirSync(UPLOADS_ROOT, { recursive: true });

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use('/api', apiLimiter);

  app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
      dotfiles: 'deny',
      index: false,
      maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
    })
  );

  app.get('/api/health', async (_req, res, next) => {
    try {
      const db = await getDb();
      await db.get('SELECT 1');
      res.json({
        success: true,
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/certificates', certificateRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/profile', profileRoutes);

  // Serve built Vite frontend if present (useful for unified production hosting)
  const distDir = path.join(PROJECT_ROOT, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  if (process.env.SERVE_FRONTEND !== 'false' && fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/|\/uploads\/).*/, (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export async function startServer() {
  const port = Number(process.env.PORT) || 5000;
  const app = await createApp();
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`Portfolio API server running on http://localhost:${port}`);
      resolve(server);
    });
  });
}

const entryFile = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entryFile === __filename) {
  startServer().catch((err) => {
    console.error('Failed to start backend server:', err);
    process.exit(1);
  });
}
