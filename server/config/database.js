import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..');

let dbInstance = null;

const INITIAL_PROFILE = {
  monogram: 'VN',
  name: 'Vishwanath Nagasanavar',
  professional_title: 'B.Tech Artificial Intelligence and Machine Learning Student',
  institution: 'REVA University, Bengaluru',
  location: 'Bengaluru, India',
  email: 'vishwanathnagasanavar@gmail.com',
  hero_bio:
    'I am an Artificial Intelligence and Machine Learning student passionate about technology, innovation, and software development. I enjoy learning new technologies, exploring creative ideas, and building practical digital solutions.',
  about_heading: 'Bridging intelligent systems with thoughtful design.',
  about_paragraphs: [
    'I am currently pursuing a B.Tech in Artificial Intelligence and Machine Learning at REVA University, Bengaluru, building on a strong hardware and systems foundation from my Diploma in Electronics and Communication Engineering.',
    'My work sits at the intersection of machine learning, full-stack software development, and visual storytelling—combining analytical rigor with clean editorial interfaces, graphic design, and video editing.',
  ],
  professional_interests: [
    'Artificial Intelligence',
    'Machine Learning',
    'Web Development',
    'Software Development',
    'Emerging Technologies',
    'Graphic Design',
    'Video Editing',
  ],
  profile_image:
    'https://lh3.googleusercontent.com/aida/ALJJyrDOWKbfPJNh-3XTyjVrrUBExp1SGMQAVBU8BhluIQmxIWxF7KBDpcI3vzQGdJHnbCIbpJ0HPEUXFj9TSVlsbYxySfKIhvWMwsIReDffurjgLTIyw1TQWSFtifnZ37UqACrLE2ek1UOA-Z95f46IOLlhHh650uhlNWcYE5j88XzQdzbKaEqwrzpQq71IvgK5tOgiiI1BoXAeVIQKeAWch33sG56G_BhqgC0wnUcDjPs9TGZeVlorJzukgw',
  profile_image_alt:
    'Editorial studio portrait of Vishwanath Nagasanavar with subtle blue lighting on a soft purple backdrop',
  resume_file: '',
  social_links: [
    {
      name: 'LinkedIn',
      href: 'https://www.linkedin.com',
      ariaLabel: 'Vishwanath Nagasanavar on LinkedIn',
    },
    {
      name: 'GitHub',
      href: 'https://github.com',
      ariaLabel: 'Vishwanath Nagasanavar on GitHub',
    },
    {
      name: 'Instagram',
      href: 'https://www.instagram.com',
      ariaLabel: 'Vishwanath Nagasanavar on Instagram',
    },
  ],
  education_details: [
    {
      id: 'btech-aiml',
      kicker: 'Undergraduate Degree',
      degree: 'B.Tech in Artificial Intelligence and Machine Learning',
      institution: 'REVA University, Bengaluru',
      description:
        'Specializing in machine learning algorithms, computer vision, and full-stack software engineering with hands-on applied research projects.',
    },
    {
      id: 'diploma-ece',
      kicker: 'Technical Diploma',
      degree: 'Diploma in Electronics and Communication Engineering',
      institution: 'Hardware Systems & Embedded Foundations',
      description:
        'Built core engineering discipline across embedded microcontrollers, signal processing, and IoT hardware integration.',
    },
  ],
};

const INITIAL_PROJECTS = [
  {
    slug: 'farmer-platform',
    title: 'Direct Farmer-to-Buyer Platform',
    technologies: 'React · JavaScript · HTML · CSS',
    category: 'Web Apps',
    featured: 1,
    description:
      'A transparent digital marketplace connecting local farmers directly with buyers, eliminating middlemen with real-time produce listings and direct order coordination.',
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrDY5slcOfsyYCropAAEDJOi5yFbf2Ua3zgbJjHfyIJks3FeZv8VGGaTE0AFKu-8uTbdnIgJEPeogKCXvM-1IPgHvXd7p0-3XuLtOlO5RvBjwFLR0ZJscdieC6miqi1onN-i3Lv8cPCtwoNHqaTe0i3VC5WPs01htxKmobsN7i79fjaVTdbTEw-A7wDF56myYcVk3FC9ovWuqQRVWtjhE9KBnHiREc8rwkTmVBZ4v1HhpVc7jM0DxvjJX9aBTrcskyc',
    image_alt: 'Direct Farmer-to-Buyer Platform interface preview',
    github_url: 'https://github.com',
    live_demo_url: '',
    highlights: [
      'Direct harvest catalog allowing farmers to publish daily pricing and stock levels without intermediaries.',
      'Streamlined buyer discovery with produce filtering, transparent farm origin details, and order summaries.',
      'Responsive component layout tailored for both mobile field use and desktop procurement.',
    ],
    architecture_summary:
      'Built with modular React state management and clean HTML/CSS layouts for fast load times on low-bandwidth connections.',
    fallback_icon: 'sprout',
    display_order: 1,
  },
  {
    slug: 'yolo-robot',
    title: 'IoT-Based Human Detection Robot Using YOLO',
    technologies: 'Python · YOLO · Computer Vision · IoT',
    category: 'AI & IoT',
    featured: 1,
    description:
      'Autonomous wheeled rover combining real-time YOLO object detection with IoT telemetry for search, surveillance, and human presence alerts.',
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrDdiY2XqjV4R-_J0vQ46nEyf4QDH9-tjDGS-zx9qoAgasg9VpCaZ0wyLilQhvFcz1Wm-egBGaIz68YdGiEr0WL9XUhc5PDeoDiV6h6UIM7GU7u6X7vj7-yPXb21BtQ_bvVHnxZnndKOgki-JaeBmgOslnNKXOuzSdgRH_SEGv4LtvNfT7dZcx8kdxNWmqJ5CIXoQoEqgTVWMvx0PahdpApAifVpP_OL_AKrDG2BNHwM55kX5W-Iskwk4ND9',
    image_alt: 'IoT-Based Human Detection Robot Using YOLO hardware prototype',
    github_url: 'https://github.com',
    live_demo_url: '',
    highlights: [
      'Real-time human bounding-box inference via YOLO computer vision pipeline running on live camera feeds.',
      'Embedded microcontroller motor actuation and obstacle-aware navigation derived from ECE hardware fundamentals.',
      'Remote IoT alert dispatching when human presence is confirmed within restricted or search zones.',
    ],
    architecture_summary:
      'Integrates Python-based YOLO inference with wireless IoT telemetry packets bridging embedded chassis control and monitoring.',
    fallback_icon: 'bot',
    display_order: 2,
  },
  {
    slug: 'qr-generator',
    title: 'QR Code Generator',
    technologies: 'HTML · CSS · JavaScript',
    category: 'Web Apps',
    featured: 0,
    description:
      'Fast, minimalist web utility for generating high-contrast scannable QR codes with instant export and clean customization controls.',
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrBR87fvZSyez6gkLBf2-LEubqRKnfKbCFuRpDthzKpNA1uHMBXFSakqXkNuBPJDbSElA4s_77_1NRBoAZAMw5C1BWxnfkLqoJ0_W-Rj7kJRPWB3CIw7ejprzV5THeP9Gdn7h2oK8uPSEkPtyBgfHxrD6dVPPQUTe1VQifhZo-QI_AuiVB0xDpWyCMIswe8UhHHUSOjWWg4nPAH6Hd_QDZH5VoEC5SB3Er9l9OPNUPugIbQNcYaAU6phT0ST_X4',
    image_alt: 'QR Code Generator web application preview',
    github_url: 'https://github.com',
    live_demo_url: '',
    highlights: [
      'Instant client-side QR matrix encoding for URLs, contact cards, and plain text.',
      'High-contrast output preview engineered for reliable mobile camera scanning.',
      'One-click image export with zero server round-trips.',
    ],
    architecture_summary:
      'Lightweight vanilla JavaScript canvas pipeline with clean CSS controls for immediate zero-latency rendering.',
    fallback_icon: 'qr',
    display_order: 3,
  },
  {
    slug: 'attendance-system',
    title: 'Student Attendance Management System',
    technologies: 'Python · React · JavaScript',
    category: 'Web Apps',
    featured: 0,
    description:
      'Streamlined academic portal for tracking daily attendance records, generating percentage reports, and reducing manual faculty overhead.',
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrASmHxiiY4Q7JA4q6Ug-h-bw6CVovwmagnXUAmZ4ZQvyGm5IEk8EUpwilESNy5aEVSxC3EBpYFFyxDeGgpuEl-UUPTxBF1zsLpAtXEhIGMV1pt-BgKICMScR6wX6SACrHMrSAoR7Kbl1sAzcqHgsZ0d6g5JaHSPRc_TjuiapCGsMOnx3_HMWLGDYkqnLi1kqmHaAcPLXGxSiARPMc5yB1duS-7_Q8IX5kxUZYZ8-jVR84xz-M4WX_ABxSwhI_u4sTcP9Q',
    image_alt: 'Student Attendance Management System interface preview',
    github_url: 'https://github.com',
    live_demo_url: '',
    highlights: [
      'Fast roster marking workflow designed to cut daily classroom roll-call time.',
      'Automated attendance threshold calculation and tabular percentage summaries per student.',
      'Structured backend storage in Python paired with an intuitive React faculty dashboard.',
    ],
    architecture_summary:
      'React frontend paired with Python data processing to compute cohort attendance ratios and exportable reports.',
    fallback_icon: 'graduation',
    display_order: 4,
  },
  {
    slug: 'printing-press',
    title: 'Vidyasagara Printing Press Management System',
    technologies: 'HTML · CSS · JavaScript · Python',
    category: 'Web Apps',
    featured: 0,
    description:
      'End-to-end operations tool built to manage print job queues, client orders, billing workflows, and inventory tracking.',
    image_url:
      'https://lh3.googleusercontent.com/aida/ALJJyrALuaCfwnevT-mSYqKon1T1MJQeBjVS966exlYER0jG6M2zvrC0kVqTvYqEzO7pJu7qN_Ilx54JyadDH1qWlv--P-tJDA-1Lf2h-guwLlApLjNudx7u-LEg92hdfjjwc1ay7ZGtbNXiAq40M6XAJgcWeSF92y1cwMdc-yWQjxDc-KZq6HPiOdcQS1C64Sa4T7I4LdvqUo6qSXe7Q2GPZ1bWhaReRooPijdmEKkrWwIGCyywSYCuvo1YS02OVPH_',
    image_alt: 'Vidyasagara Printing Press Management System interface preview',
    github_url: 'https://github.com',
    live_demo_url: '',
    highlights: [
      'Centralized job queue tracking from intake specifications through press completion and dispatch.',
      'Automated invoice line-item calculation for paper stock, ink coverage, and binding options.',
      'Low-stock alerts for paper reams and consumables to prevent production bottlenecks.',
    ],
    architecture_summary:
      'Full-stack operations workflow combining Python order logic with a structured HTML/CSS/JavaScript management console.',
    fallback_icon: 'printer',
    display_order: 5,
  },
];

const INITIAL_SKILLS = [
  {
    name: 'Python',
    category: 'AI & Engineering',
    category_icon: 'neurology',
    category_description: 'Model training, computer vision pipelines, and data-driven automation.',
    proficiency: 90,
    icon: 'neurology',
    display_order: 1,
  },
  {
    name: 'AI',
    category: 'AI & Engineering',
    category_icon: 'neurology',
    category_description: 'Model training, computer vision pipelines, and data-driven automation.',
    proficiency: 85,
    icon: 'neurology',
    display_order: 2,
  },
  {
    name: 'Machine Learning',
    category: 'AI & Engineering',
    category_icon: 'neurology',
    category_description: 'Model training, computer vision pipelines, and data-driven automation.',
    proficiency: 85,
    icon: 'neurology',
    display_order: 3,
  },
  {
    name: 'HTML',
    category: 'Web & Version Control',
    category_icon: 'code',
    category_description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    proficiency: 92,
    icon: 'code',
    display_order: 4,
  },
  {
    name: 'CSS',
    category: 'Web & Version Control',
    category_icon: 'code',
    category_description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    proficiency: 88,
    icon: 'code',
    display_order: 5,
  },
  {
    name: 'JavaScript',
    category: 'Web & Version Control',
    category_icon: 'code',
    category_description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    proficiency: 86,
    icon: 'code',
    display_order: 6,
  },
  {
    name: 'React',
    category: 'Web & Version Control',
    category_icon: 'code',
    category_description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    proficiency: 85,
    icon: 'code',
    display_order: 7,
  },
  {
    name: 'Git',
    category: 'Web & Version Control',
    category_icon: 'code',
    category_description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    proficiency: 84,
    icon: 'code',
    display_order: 8,
  },
  {
    name: 'GitHub',
    category: 'Web & Version Control',
    category_icon: 'code',
    category_description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    proficiency: 86,
    icon: 'code',
    display_order: 9,
  },
  {
    name: 'Graphic Design',
    category: 'Creative Direction',
    category_icon: 'palette',
    category_description: 'Visual identity, editorial layout composition, and motion storytelling.',
    proficiency: 88,
    icon: 'palette',
    display_order: 10,
  },
  {
    name: 'Video Editing',
    category: 'Creative Direction',
    category_icon: 'palette',
    category_description: 'Visual identity, editorial layout composition, and motion storytelling.',
    proficiency: 82,
    icon: 'palette',
    display_order: 11,
  },
];

class AsyncDatabase {
  constructor(rawDb) {
    this.raw = rawDb;
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.raw.run(sql, params, function onRun(err) {
        if (err) return reject(err);
        resolve({ lastInsertRowid: this.lastID, changes: this.changes });
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.raw.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.raw.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  }

  exec(sql) {
    return new Promise((resolve, reject) => {
      this.raw.exec(sql, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      this.raw.close((err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }
}

function resolveDbPath(customPath) {
  const configured =
    customPath || process.env.SQLITE_DB_PATH || path.join(SERVER_ROOT, 'data', 'portfolio.db');
  if (configured === ':memory:') {
    return configured;
  }
  const resolved = path.isAbsolute(configured) ? configured : path.resolve(process.cwd(), configured);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  return resolved;
}

function openSqlite(dbPath) {
  return new Promise((resolve, reject) => {
    const raw = new sqlite3.Database(dbPath, (err) => {
      if (err) return reject(err);
      resolve(new AsyncDatabase(raw));
    });
  });
}

async function createSchema(db) {
  await db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      technologies TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Web Apps',
      featured INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL DEFAULT '',
      image_alt TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      live_demo_url TEXT NOT NULL DEFAULT '',
      highlights TEXT NOT NULL DEFAULT '[]',
      architecture_summary TEXT NOT NULL DEFAULT '',
      fallback_icon TEXT NOT NULL DEFAULT 'code',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      category_icon TEXT NOT NULL DEFAULT 'code',
      category_description TEXT NOT NULL DEFAULT '',
      proficiency INTEGER NOT NULL DEFAULT 80,
      icon TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      issuing_organisation TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      credential_url TEXT NOT NULL DEFAULT '',
      document_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT 'Portfolio Inquiry',
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      ip_address TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      read_at TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      monogram TEXT NOT NULL DEFAULT 'VN',
      name TEXT NOT NULL,
      professional_title TEXT NOT NULL,
      institution TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL,
      hero_bio TEXT NOT NULL,
      about_heading TEXT NOT NULL DEFAULT '',
      about_paragraphs TEXT NOT NULL DEFAULT '[]',
      professional_interests TEXT NOT NULL DEFAULT '[]',
      profile_image TEXT NOT NULL DEFAULT '',
      profile_image_alt TEXT NOT NULL DEFAULT '',
      resume_file TEXT NOT NULL DEFAULT '',
      social_links TEXT NOT NULL DEFAULT '[]',
      education_details TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects (featured, display_order);
    CREATE INDEX IF NOT EXISTS idx_skills_category ON skills (category, display_order);
    CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_certificates_issue_date ON certificates (issue_date DESC);
  `);
}

async function seedInitialData(db) {
  await db.exec('BEGIN TRANSACTION');
  try {
    const profileRow = await db.get('SELECT COUNT(*) AS count FROM profile');
    if (profileRow.count === 0) {
      await db.run(
        `
        INSERT INTO profile (
          id, monogram, name, professional_title, institution, location, email,
          hero_bio, about_heading, about_paragraphs, professional_interests,
          profile_image, profile_image_alt, resume_file, social_links, education_details
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          INITIAL_PROFILE.monogram,
          INITIAL_PROFILE.name,
          INITIAL_PROFILE.professional_title,
          INITIAL_PROFILE.institution,
          INITIAL_PROFILE.location,
          INITIAL_PROFILE.email,
          INITIAL_PROFILE.hero_bio,
          INITIAL_PROFILE.about_heading,
          JSON.stringify(INITIAL_PROFILE.about_paragraphs),
          JSON.stringify(INITIAL_PROFILE.professional_interests),
          INITIAL_PROFILE.profile_image,
          INITIAL_PROFILE.profile_image_alt,
          INITIAL_PROFILE.resume_file,
          JSON.stringify(INITIAL_PROFILE.social_links),
          JSON.stringify(INITIAL_PROFILE.education_details),
        ]
      );
    }

    const projectRow = await db.get('SELECT COUNT(*) AS count FROM projects');
    if (projectRow.count === 0) {
      for (const project of INITIAL_PROJECTS) {
        await db.run(
          `
          INSERT INTO projects (
            slug, title, description, technologies, category, featured,
            image_url, image_alt, github_url, live_demo_url,
            highlights, architecture_summary, fallback_icon, display_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
          [
            project.slug,
            project.title,
            project.description,
            project.technologies,
            project.category,
            project.featured,
            project.image_url,
            project.image_alt,
            project.github_url,
            project.live_demo_url,
            JSON.stringify(project.highlights),
            project.architecture_summary,
            project.fallback_icon,
            project.display_order,
          ]
        );
      }
    }

    const skillRow = await db.get('SELECT COUNT(*) AS count FROM skills');
    if (skillRow.count === 0) {
      for (const skill of INITIAL_SKILLS) {
        await db.run(
          `
          INSERT INTO skills (
            name, category, category_icon, category_description,
            proficiency, icon, image_url, display_order
          ) VALUES (?, ?, ?, ?, ?, ?, '', ?)
        `,
          [
            skill.name,
            skill.category,
            skill.category_icon,
            skill.category_description,
            skill.proficiency,
            skill.icon,
            skill.display_order,
          ]
        );
      }
    }

    await db.exec('COMMIT');
  } catch (err) {
    await db.exec('ROLLBACK');
    throw err;
  }
}

export async function bootstrapAdminFromEnv(dbParam) {
  const db = dbParam || (await getDb());
  const adminRow = await db.get('SELECT COUNT(*) AS count FROM admins');
  if (adminRow.count > 0) {
    return { created: false, reason: 'Admin account already exists' };
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Portfolio Admin';

  if (!email || !password) {
    return {
      created: false,
      reason: 'ADMIN_EMAIL and ADMIN_PASSWORD are not configured; skipping initial admin creation.',
    };
  }

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.run(
    `INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')`,
    [name, email, passwordHash]
  );

  return { created: true, email };
}

export async function initializeDatabase(customPath) {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDbPath(customPath);
  const db = await openSqlite(dbPath);
  await createSchema(db);
  await seedInitialData(db);

  dbInstance = db;
  return dbInstance;
}

export async function getDb() {
  if (!dbInstance) {
    return initializeDatabase();
  }
  return dbInstance;
}

export async function closeDb() {
  if (dbInstance) {
    const toClose = dbInstance;
    dbInstance = null;
    await toClose.close();
  }
}
