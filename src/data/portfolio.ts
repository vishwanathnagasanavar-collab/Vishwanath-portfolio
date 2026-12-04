export interface SkillGroup {
  id: string;
  title: string;
  icon: 'neurology' | 'code' | 'palette';
  description: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  stack: string;
  category: 'AI & IoT' | 'Web Apps';
  featured: boolean;
  description: string;
  imageUrl: string;
  imageAlt: string;
  githubUrl: string;
  liveDemoUrl?: string;
  highlights: string[];
  architectureSummary: string;
  fallbackIcon: 'sprout' | 'bot' | 'qr' | 'graduation' | 'printer';
}

export interface EducationItem {
  id: string;
  kicker: string;
  degree: string;
  institution: string;
  description: string;
}

export const PORTFOLIO_PROFILE = {
  monogram: 'VN',
  name: 'Vishwanath Nagasanavar',
  role: 'B.Tech Artificial Intelligence and Machine Learning Student',
  institution: 'REVA University, Bengaluru',
  location: 'Bengaluru, India',
  email: 'vishwanathnagasanavar@gmail.com',
  heroBio:
    'I am an Artificial Intelligence and Machine Learning student passionate about technology, innovation, and software development. I enjoy learning new technologies, exploring creative ideas, and building practical digital solutions.',
  portraitUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrDOWKbfPJNh-3XTyjVrrUBExp1SGMQAVBU8BhluIQmxIWxF7KBDpcI3vzQGdJHnbCIbpJ0HPEUXFj9TSVlsbYxySfKIhvWMwsIReDffurjgLTIyw1TQWSFtifnZ37UqACrLE2ek1UOA-Z95f46IOLlhHh650uhlNWcYE5j88XzQdzbKaEqwrzpQq71IvgK5tOgiiI1BoXAeVIQKeAWch33sG56G_BhqgC0wnUcDjPs9TGZeVlorJzukgw',
  portraitAlt:
    'Editorial studio portrait of Vishwanath Nagasanavar with subtle blue lighting on a soft purple backdrop',
  socials: [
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
};

export const PROFESSIONAL_INTERESTS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Web Development',
  'Software Development',
  'Emerging Technologies',
  'Graphic Design',
  'Video Editing',
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'ai-engineering',
    title: 'AI & Engineering',
    icon: 'neurology',
    description: 'Model training, computer vision pipelines, and data-driven automation.',
    skills: ['Python', 'AI', 'Machine Learning'],
  },
  {
    id: 'web-version-control',
    title: 'Web & Version Control',
    icon: 'code',
    description: 'Responsive interfaces, component architecture, and collaborative workflows.',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'GitHub'],
  },
  {
    id: 'creative-direction',
    title: 'Creative Direction',
    icon: 'palette',
    description: 'Visual identity, editorial layout composition, and motion storytelling.',
    skills: ['Graphic Design', 'Video Editing'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'farmer-platform',
    title: 'Direct Farmer-to-Buyer Platform',
    stack: 'React · JavaScript · HTML · CSS',
    category: 'Web Apps',
    featured: true,
    description:
      'A transparent digital marketplace connecting local farmers directly with buyers, eliminating middlemen with real-time produce listings and direct order coordination.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDY5slcOfsyYCropAAEDJOi5yFbf2Ua3zgbJjHfyIJks3FeZv8VGGaTE0AFKu-8uTbdnIgJEPeogKCXvM-1IPgHvXd7p0-3XuLtOlO5RvBjwFLR0ZJscdieC6miqi1onN-i3Lv8cPCtwoNHqaTe0i3VC5WPs01htxKmobsN7i79fjaVTdbTEw-A7wDF56myYcVk3FC9ovWuqQRVWtjhE9KBnHiREc8rwkTmVBZ4v1HhpVc7jM0DxvjJX9aBTrcskyc',
    imageAlt: 'Direct Farmer-to-Buyer Platform interface preview',
    githubUrl: 'https://github.com',
    highlights: [
      'Direct harvest catalog allowing farmers to publish daily pricing and stock levels without intermediaries.',
      'Streamlined buyer discovery with produce filtering, transparent farm origin details, and order summaries.',
      'Responsive component layout tailored for both mobile field use and desktop procurement.',
    ],
    architectureSummary:
      'Built with modular React state management and clean HTML/CSS layouts for fast load times on low-bandwidth connections.',
    fallbackIcon: 'sprout',
  },
  {
    id: 'yolo-robot',
    title: 'IoT-Based Human Detection Robot Using YOLO',
    stack: 'Python · YOLO · Computer Vision · IoT',
    category: 'AI & IoT',
    featured: true,
    description:
      'Autonomous wheeled rover combining real-time YOLO object detection with IoT telemetry for search, surveillance, and human presence alerts.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDdiY2XqjV4R-_J0vQ46nEyf4QDH9-tjDGS-zx9qoAgasg9VpCaZ0wyLilQhvFcz1Wm-egBGaIz68YdGiEr0WL9XUhc5PDeoDiV6h6UIM7GU7u6X7vj7-yPXb21BtQ_bvVHnxZnndKOgki-JaeBmgOslnNKXOuzSdgRH_SEGv4LtvNfT7dZcx8kdxNWmqJ5CIXoQoEqgTVWMvx0PahdpApAifVpP_OL_AKrDG2BNHwM55kX5W-Iskwk4ND9',
    imageAlt: 'IoT-Based Human Detection Robot Using YOLO hardware prototype',
    githubUrl: 'https://github.com',
    highlights: [
      'Real-time human bounding-box inference via YOLO computer vision pipeline running on live camera feeds.',
      'Embedded microcontroller motor actuation and obstacle-aware navigation derived from ECE hardware fundamentals.',
      'Remote IoT alert dispatching when human presence is confirmed within restricted or search zones.',
    ],
    architectureSummary:
      'Integrates Python-based YOLO inference with wireless IoT telemetry packets bridging embedded chassis control and monitoring.',
    fallbackIcon: 'bot',
  },
  {
    id: 'qr-generator',
    title: 'QR Code Generator',
    stack: 'HTML · CSS · JavaScript',
    category: 'Web Apps',
    featured: false,
    description:
      'Fast, minimalist web utility for generating high-contrast scannable QR codes with instant export and clean customization controls.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBR87fvZSyez6gkLBf2-LEubqRKnfKbCFuRpDthzKpNA1uHMBXFSakqXkNuBPJDbSElA4s_77_1NRBoAZAMw5C1BWxnfkLqoJ0_W-Rj7kJRPWB3CIw7ejprzV5THeP9Gdn7h2oK8uPSEkPtyBgfHxrD6dVPPQUTe1VQifhZo-QI_AuiVB0xDpWyCMIswe8UhHHUSOjWWg4nPAH6Hd_QDZH5VoEC5SB3Er9l9OPNUPugIbQNcYaAU6phT0ST_X4',
    imageAlt: 'QR Code Generator web application preview',
    githubUrl: 'https://github.com',
    highlights: [
      'Instant client-side QR matrix encoding for URLs, contact cards, and plain text.',
      'High-contrast output preview engineered for reliable mobile camera scanning.',
      'One-click image export with zero server round-trips.',
    ],
    architectureSummary:
      'Lightweight vanilla JavaScript canvas pipeline with clean CSS controls for immediate zero-latency rendering.',
    fallbackIcon: 'qr',
  },
  {
    id: 'attendance-system',
    title: 'Student Attendance Management System',
    stack: 'Python · React · JavaScript',
    category: 'Web Apps',
    featured: false,
    description:
      'Streamlined academic portal for tracking daily attendance records, generating percentage reports, and reducing manual faculty overhead.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrASmHxiiY4Q7JA4q6Ug-h-bw6CVovwmagnXUAmZ4ZQvyGm5IEk8EUpwilESNy5aEVSxC3EBpYFFyxDeGgpuEl-UUPTxBF1zsLpAtXEhIGMV1pt-BgKICMScR6wX6SACrHMrSAoR7Kbl1sAzcqHgsZ0d6g5JaHSPRc_TjuiapCGsMOnx3_HMWLGDYkqnLi1kqmHaAcPLXGxSiARPMc5yB1duS-7_Q8IX5kxUZYZ8-jVR84xz-M4WX_ABxSwhI_u4sTcP9Q',
    imageAlt: 'Student Attendance Management System interface preview',
    githubUrl: 'https://github.com',
    highlights: [
      'Fast roster marking workflow designed to cut daily classroom roll-call time.',
      'Automated attendance threshold calculation and tabular percentage summaries per student.',
      'Structured backend storage in Python paired with an intuitive React faculty dashboard.',
    ],
    architectureSummary:
      'React frontend paired with Python data processing to compute cohort attendance ratios and exportable reports.',
    fallbackIcon: 'graduation',
  },
  {
    id: 'printing-press',
    title: 'Vidyasagara Printing Press Management System',
    stack: 'HTML · CSS · JavaScript · Python',
    category: 'Web Apps',
    featured: false,
    description:
      'End-to-end operations tool built to manage print job queues, client orders, billing workflows, and inventory tracking.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrALuaCfwnevT-mSYqKon1T1MJQeBjVS966exlYER0jG6M2zvrC0kVqTvYqEzO7pJu7qN_Ilx54JyadDH1qWlv--P-tJDA-1Lf2h-guwLlApLjNudx7u-LEg92hdfjjwc1ay7ZGtbNXiAq40M6XAJgcWeSF92y1cwMdc-yWQjxDc-KZq6HPiOdcQS1C64Sa4T7I4LdvqUo6qSXe7Q2GPZ1bWhaReRooPijdmEKkrWwIGCyywSYCuvo1YS02OVPH_',
    imageAlt: 'Vidyasagara Printing Press Management System interface preview',
    githubUrl: 'https://github.com',
    highlights: [
      'Centralized job queue tracking from intake specifications through press completion and dispatch.',
      'Automated invoice line-item calculation for paper stock, ink coverage, and binding options.',
      'Low-stock alerts for paper reams and consumables to prevent production bottlenecks.',
    ],
    architectureSummary:
      'Full-stack operations workflow combining Python order logic with a structured HTML/CSS/JavaScript management console.',
    fallbackIcon: 'printer',
  },
];

export const EDUCATION: EducationItem[] = [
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
];
