# Vishwanath Nagasanavar — Portfolio (Full-Stack)

Personal portfolio web application for **Vishwanath Nagasanavar** (B.Tech AIML Student at REVA University, Bengaluru), featuring the existing React + Vite + Tailwind CSS frontend connected to a Node.js + Express + SQLite REST API backend.

## Architecture Overview

- **Frontend (`src/`)**: React 19, Vite, Tailwind CSS v4, TypeScript (`src/App.tsx`, `src/components/`, `src/services/api.ts`).
- **Backend (`server/`)**: Node.js, Express.js, SQLite (`sqlite3`), JWT authentication (`jsonwebtoken`), bcrypt password hashing (`bcrypt`), Multer file uploads (`multer`), Helmet, CORS, and rate limiting (`express-rate-limit`).

### Backend Folder Structure

```text
server/
  config/
    database.js            # SQLite connection, schema creation, initial portfolio seeding
  controllers/
    authController.js      # Admin login, session verification, logout, password update
    projectController.js   # Project CRUD + image upload handling
    skillController.js     # Skill CRUD + grouped skill output
    certificateController.js # Certificate CRUD + document/image upload handling
    contactController.js   # Public contact submission + spam protection + admin inbox
    profileController.js   # Profile, education, avatar, and resume PDF management
  middleware/
    authMiddleware.js      # Bearer JWT verification + active admin lookup
    errorMiddleware.js     # Centralized operational, Multer, and SQLite error handling
    rateLimitMiddleware.js # Rate limiters for login, contact form, and general API
    uploadMiddleware.js    # Multer storage, MIME/extension checks, magic-byte validation
  routes/
    authRoutes.js
    projectRoutes.js
    skillRoutes.js
    certificateRoutes.js
    contactRoutes.js
    profileRoutes.js
  tests/
    api.test.js            # End-to-end backend API & upload integration tests
  uploads/                 # Persisted uploads (projects/, certificates/, profile/, resume/, skills/)
  utils/
    fileHelpers.js         # Magic-byte verification and safe file cleanup
    seedAdmin.js           # Secure CLI script for initial admin account setup
    validators.js          # Input sanitization, URL/email checks, spam heuristics
  server.js                # Express app factory and HTTP server entry point
```

## Database Schema (SQLite)

Tables are automatically initialized on server startup:

- `admins`: `id`, `name`, `email`, `password_hash`, `role`, `created_at`, `updated_at`
- `projects`: `id`, `slug`, `title`, `description`, `technologies`, `category`, `featured`, `image_url`, `image_alt`, `github_url`, `live_demo_url`, `highlights`, `architecture_summary`, `fallback_icon`, `display_order`, `created_at`, `updated_at`
- `skills`: `id`, `name`, `category`, `category_icon`, `category_description`, `proficiency`, `icon`, `image_url`, `display_order`, `created_at`, `updated_at`
- `certificates`: `id`, `name`, `issuing_organisation`, `issue_date`, `credential_url`, `document_url`, `description`, `created_at`, `updated_at`
- `contact_messages`: `id`, `name`, `email`, `subject`, `message`, `is_read`, `ip_address`, `user_agent`, `created_at`, `read_at`
- `profile`: `id`, `monogram`, `name`, `professional_title`, `institution`, `location`, `email`, `hero_bio`, `about_heading`, `about_paragraphs`, `professional_interests`, `profile_image`, `profile_image_alt`, `resume_file`, `social_links`, `education_details`, `updated_at`

On first run, `profile`, `projects`, and `skills` are seeded with the portfolio data. No hardcoded default admin account is created.

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in strong values:
   ```bash
   cp .env.example .env
   ```
   Generate a secure `JWT_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. **Create the initial admin account**:
   Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` (or pass them via CLI) and run:
   ```bash
   npm run seed:admin
   ```
   *(If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are present in `.env` when `admins` is empty, the server also bootstraps the admin account on first boot.)*

4. **Start backend and frontend in development**:
   In terminal 1 (Backend API on port `5000`):
   ```bash
   npm run server:dev
   ```
   In terminal 2 (Vite frontend on port `3000`, proxying `/api` and `/uploads` to port `5000`):
   ```bash
   npm run dev
   ```

5. **Run verification checks**:
   ```bash
   npm run lint
   npm run build
   npm run test:api
   ```

## Environment Variables

| Variable | Description | Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `PORT` | Express server port | `5000` |
| `SQLITE_DB_PATH` | Path to SQLite database file | `./server/data/portfolio.db` |
| `JWT_SECRET` | Secret key used to sign/verify JWT tokens (min 16 chars, 32+ recommended) | `<random-hex>` |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `ADMIN_NAME` | Initial admin display name | `Vishwanath Nagasanavar` |
| `ADMIN_EMAIL` | Initial admin login email | `admin@yourdomain.com` |
| `ADMIN_PASSWORD` | Initial admin password (min 8 chars) | `<strong-password>` |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins | `https://your-portfolio.vercel.app` |
| `SERVE_FRONTEND` | Serve `dist/` from Express when present (`true` / `false`) | `true` |
| `VITE_API_BASE_URL` | Frontend API base URL (leave blank when using Vite proxy or same-origin hosting) | `https://api.yourdomain.com` |
| `VITE_PROXY_TARGET` | Local Vite dev proxy target | `http://localhost:5000` |

## API Endpoints

### Health
- `GET /api/health` — Database connectivity and server status.

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Admin login (`{ email, password }`), rate-limited, returns JWT token.
- `GET /api/auth/me` — *(Protected)* Verify token and return current admin details.
- `POST /api/auth/logout` — *(Protected)* Logout acknowledgement (client clears stored token).
- `PUT /api/auth/password` — *(Protected)* Change admin password (`{ currentPassword, newPassword }`).

### Profile (`/api/profile`)
- `GET /api/profile` — Fetch portfolio profile, social links, education details, and resume URL.
- `PUT /api/profile` — *(Protected)* Update profile fields, social links, and education details.
- `POST /api/profile/image` — *(Protected)* Upload profile portrait (`multipart/form-data`, field: `profile_image`, JPG/PNG/WEBP/GIF up to 5 MB).
- `POST /api/profile/resume` — *(Protected)* Upload resume PDF (`multipart/form-data`, field: `resume_file`, PDF up to 10 MB).

### Projects (`/api/projects`)
- `GET /api/projects` — List all projects (optional `?category=` and `?featured=true|false`).
- `GET /api/projects/:id` — Get single project by numeric `id` or `slug`.
- `POST /api/projects` — *(Protected)* Create project (JSON or `multipart/form-data` with `image`).
- `PUT /api/projects/:id` — *(Protected)* Update project (JSON or `multipart/form-data` with `image`).
- `DELETE /api/projects/:id` — *(Protected)* Delete project and clean up local uploaded image.

### Skills (`/api/skills`)
- `GET /api/skills` — List all skills (`data` flat list + `groups` grouped by category).
- `GET /api/skills/:id` — Get single skill.
- `POST /api/skills` — *(Protected)* Add skill (optional `image` upload).
- `PUT /api/skills/:id` — *(Protected)* Update skill.
- `DELETE /api/skills/:id` — *(Protected)* Delete skill.

### Certificates (`/api/certificates`)
- `GET /api/certificates` — List all certificates.
- `GET /api/certificates/:id` — Get single certificate.
- `POST /api/certificates` — *(Protected)* Add certificate (optional `document` upload: JPG/PNG/WEBP/GIF/PDF up to 10 MB).
- `PUT /api/certificates/:id` — *(Protected)* Update certificate.
- `DELETE /api/certificates/:id` — *(Protected)* Delete certificate and clean up local uploaded document.

### Contact (`/api/contact`)
- `POST /api/contact` — Public contact form submission (`{ name, email, subject, message }`), rate-limited with spam & duplicate protection.
- `GET /api/contact` — *(Protected)* List all contact messages and unread count (optional `?status=unread|read`).
- `GET /api/contact/:id` — *(Protected)* View single message.
- `PATCH /api/contact/:id/read` — *(Protected)* Mark message as read/unread (`{ is_read: true|false }`).
- `DELETE /api/contact/:id` — *(Protected)* Delete message.

## Production Deployment Guide

### Important Note About SQLite & Serverless Platforms (e.g., Vercel)

**Do not deploy SQLite (`portfolio.db`) or local Multer disk uploads (`server/uploads/`) to ephemeral serverless functions such as Vercel Serverless Functions.** Serverless filesystems are ephemeral and reset on every cold start or deployment, which would cause data and uploaded files to be lost.

### Recommended Deployment Topologies

1. **Unified Persistent Container / Node Host (Render, Railway, Fly.io, or VPS)** *(Recommended for SQLite + Multer)*:
   - Mount a persistent disk volume (e.g., `/data` on Render/Railway/Fly.io).
   - Set `SQLITE_DB_PATH=/data/portfolio.db`.
   - Build the frontend (`npm run build`) and start the backend (`npm run server`) with `NODE_ENV=production` and `SERVE_FRONTEND=true`.
   - Express serves `/api/*`, `/uploads/*`, and the built `dist/` frontend from a single persistent service.

2. **Split Frontend (Vercel) + Persistent Backend (Render / Railway / Fly.io)**:
   - Deploy the React/Vite frontend (`dist/`) to Vercel with `VITE_API_BASE_URL=https://your-backend-domain.com`.
   - Deploy `server/` on Render, Railway, or Fly.io with a persistent volume for `SQLITE_DB_PATH` and `server/uploads/`.
   - Set `CORS_ORIGIN=https://your-vercel-domain.vercel.app` and `SERVE_FRONTEND=false` on the backend.
   - If you later want serverless/multi-region database persistence without a volume, replace the `sqlite3` driver in `server/config/database.js` with a managed database such as **Turso (LibSQL)** or **PostgreSQL** and store uploaded files in **S3 / Cloudflare R2 / Cloudinary**.
