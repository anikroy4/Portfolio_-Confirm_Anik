import { getProjectImage } from '../data/projectImages.js';

export const GITHUB_USERNAME = 'anikroy4';
export const GITHUB_SYNC_INTERVAL_HOURS = 24;
export const GITHUB_SYNC_INTERVAL_MS = GITHUB_SYNC_INTERVAL_HOURS * 60 * 60 * 1000;
export const NEW_REPO_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export const techCategories = {
  languages: [
    'JavaScript',
    'TypeScript',
    'Python',
    'HTML',
    'HTML5',
    'CSS',
    'CSS3',
    'Java',
    'C',
    'C++',
    'PHP',
    'Assembly',
    'Jupyter Notebook'
  ],
  frameworks: [
    'React',
    'Next.js',
    'Vue',
    'Angular',
    'Svelte',
    'Express',
    'Node.js',
    'React Router',
    'Django',
    'Laravel',
    'Vite',
    'WebRTC'
  ],
  libraries: [
    'Redux Toolkit',
    'Redux',
    'Mongoose',
    'Axios',
    'Socket.io',
    'JSON Web Token',
    'Google OAuth',
    'Framer Motion',
    'Nodemailer',
    'Helmet',
    'Zod',
    'Multer',
    'Cloudinary',
    'bcrypt',
    'Recharts',
    'Chart.js',
    'Lucide Icons',
    'React Icons',
    'SweetAlert2',
    'jQuery',
    'Three.js',
    'Stripe',
    'Prisma',
    'HTML5 Canvas'
  ],
  databases: ['MongoDB', 'MySQL', 'PostgreSQL', 'Firebase', 'Supabase', 'Redis', 'SQLite'],
  css: [
    'Tailwind CSS',
    'Bootstrap',
    'SCSS',
    'Sass',
    'styled-components',
    'Material UI',
    'Chakra UI',
    'Headless UI',
    'CSS3'
  ]
};

export const technologyAliases = {
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  python: 'Python',
  py: 'Python',
  php: 'PHP',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  'c++': 'C++',
  assembly: 'Assembly',
  'jupyter notebook': 'Jupyter Notebook',
  jupyter: 'Jupyter Notebook',
  html: 'HTML5',
  html5: 'HTML5',
  css: 'CSS3',
  css3: 'CSS3',
  scss: 'SCSS',
  sass: 'Sass',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  'tailwind-css': 'Tailwind CSS',
  bootstrap: 'Bootstrap',
  react: 'React',
  'react.js': 'React',
  reactjs: 'React',
  'react-router': 'React Router',
  'react-router-dom': 'React Router',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  vue: 'Vue',
  angular: 'Angular',
  svelte: 'Svelte',
  vite: 'Vite',
  webrtc: 'WebRTC',
  node: 'Node.js',
  'node.js': 'Node.js',
  nodejs: 'Node.js',
  express: 'Express',
  'express.js': 'Express',
  expressjs: 'Express',
  django: 'Django',
  laravel: 'Laravel',
  mongodb: 'MongoDB',
  mongo: 'MongoDB',
  mysql: 'MySQL',
  postgresql: 'PostgreSQL',
  postgres: 'PostgreSQL',
  supabase: 'Supabase',
  redis: 'Redis',
  sqlite: 'SQLite',
  prisma: 'Prisma',
  mongoose: 'Mongoose',
  axios: 'Axios',
  'redux-toolkit': 'Redux Toolkit',
  'redux toolkit': 'Redux Toolkit',
  redux: 'Redux',
  jquery: 'jQuery',
  firebase: 'Firebase',
  'socket.io': 'Socket.io',
  socketio: 'Socket.io',
  'framer-motion': 'Framer Motion',
  framermotion: 'Framer Motion',
  'styled-components': 'styled-components',
  styledcomponents: 'styled-components',
  'material-ui': 'Material UI',
  mui: 'Material UI',
  'chakra-ui': 'Chakra UI',
  'headless-ui': 'Headless UI',
  jwt: 'JSON Web Token',
  'json-web-token': 'JSON Web Token',
  'json web token': 'JSON Web Token',
  'google-oauth': 'Google OAuth',
  'google oauth': 'Google OAuth',
  nodemailer: 'Nodemailer',
  helmet: 'Helmet',
  zod: 'Zod',
  multer: 'Multer',
  cloudinary: 'Cloudinary',
  bcrypt: 'bcrypt',
  recharts: 'Recharts',
  'chart.js': 'Chart.js',
  'lucide icons': 'Lucide Icons',
  'lucide-react': 'Lucide Icons',
  'react icons': 'React Icons',
  'react-icons': 'React Icons',
  sweetalert2: 'SweetAlert2',
  'three.js': 'Three.js',
  stripe: 'Stripe',
  'html5 canvas': 'HTML5 Canvas',
  figma: 'Figma',
  photoshop: 'Photoshop',
  illustrator: 'Illustrator',
  netlify: 'Netlify',
  vercel: 'Vercel',
  git: 'Git',
  github: 'GitHub',
  'github-pages': 'GitHub Pages',
  npm: 'npm'
};

export const resumeSkillAliases = {
  js: 'JavaScript (ES6+)',
  javascript: 'JavaScript (ES6+)',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  html: 'HTML5',
  html5: 'HTML5',
  css: 'CSS3',
  css3: 'CSS3',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  'tailwind-css': 'Tailwind CSS',
  react: 'React.js',
  'react.js': 'React.js',
  reactjs: 'React.js',
  'react router': 'React Router',
  'redux toolkit': 'Redux Toolkit',
  redux: 'Redux',
  node: 'Node.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  express: 'Express.js',
  'express.js': 'Express.js',
  expressjs: 'Express.js',
  mongodb: 'MongoDB',
  mongoose: 'Mongoose',
  'socket.io': 'Socket.io',
  'json web token': 'JWT Auth',
  'google oauth': 'Google OAuth',
  'framer motion': 'Framer Motion',
  axios: 'Axios',
  python: 'Python',
  bootstrap: 'Bootstrap',
  firebase: 'Firebase',
  vite: 'Vite',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  mysql: 'MySQL',
  postgresql: 'PostgreSQL',
  supabase: 'Supabase',
  php: 'PHP',
  java: 'Java',
  c: 'C',
  'c++': 'C++'
};

const cardGradients = [
  'from-blue-600 via-indigo-600 to-purple-600',
  'from-slate-800 via-blue-800 to-indigo-700',
  'from-blue-500 via-blue-600 to-indigo-600',
  'from-indigo-600 via-blue-700 to-slate-700',
  'from-blue-700 via-indigo-700 to-blue-800',
  'from-slate-700 via-indigo-700 to-blue-700'
];

const fullstackTitleKeywords = [
  'fullstack',
  'full-stack',
  'full_stack',
  'mern',
  'carely',
  'elderlycare',
  'caregiver'
];

export function normalizeTechName(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return technologyAliases[trimmed.toLowerCase()] || trimmed;
}

export function normalizeResumeSkill(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return resumeSkillAliases[trimmed.toLowerCase()] || normalizeTechName(trimmed);
}

export function normalizeLiveUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (!trimmed || trimmed === '#') return '#';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return '#';
}

export function categorizeTech(allTech) {
  const categories = {
    languages: [],
    frameworks: [],
    libraries: [],
    databases: [],
    css: []
  };

  allTech.forEach(tech => {
    const normalized = normalizeTechName(tech);
    if (!normalized) return;

    // CSS3 belongs in css styling (and not duplicated into languages when HTML/JS exists)
    if (normalized === 'CSS3' && !categories.css.includes('CSS3')) {
      categories.css.push('CSS3');
      return;
    }

    for (const [category, names] of Object.entries(techCategories)) {
      if (names.some(name => normalized.toLowerCase() === name.toLowerCase())) {
        if (!categories[category].includes(normalized)) {
          categories[category].push(normalized);
        }
        return;
      }
    }
  });

  // Remove bare Redux if Redux Toolkit is already present
  if (categories.libraries.includes('Redux Toolkit')) {
    categories.libraries = categories.libraries.filter(l => l !== 'Redux');
  }

  return categories;
}

export function determineExpertise(
  categories,
  title = '',
  category = '',
  detectedArchitecture = null
) {
  if (category === 'C / Algorithms' || category === 'Java & OOP') {
    return 'learning';
  }

  const hasBackend = Boolean(
    detectedArchitecture?.hasBackend ||
    categories.frameworks.some(f => ['Express', 'Node.js', 'Django', 'Laravel'].includes(f)) ||
    categories.languages.includes('PHP') ||
    categories.databases.some(d => ['MongoDB', 'MySQL', 'PostgreSQL', 'Supabase', 'Redis'].includes(d))
  );

  const hasFrontend = Boolean(
    detectedArchitecture?.hasFrontend ||
    categories.frameworks.some(f => ['React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Vite'].includes(f)) ||
    categories.css.length > 0 ||
    categories.languages.some(l => ['HTML', 'HTML5', 'JavaScript', 'TypeScript'].includes(l))
  );

  if (hasBackend && hasFrontend) return 'fullstack';

  const normalizedTitle = title ? title.toLowerCase().replace(/[\s-]/g, '_') : '';
  if (fullstackTitleKeywords.some(kw => normalizedTitle.includes(kw))) {
    return 'fullstack';
  }

  if (hasBackend) return 'backend';
  if (/(^|[-_ ])api($|[-_ ])/i.test(title || '')) return 'backend';
  return 'frontend';
}

export function determineProjectCategory(repo, categories, expertise) {
  const haystack = `${repo.name || ''} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();

  if (/(game|tic[-_ ]?tac[-_ ]?toe|snake|chess|puzzle|quiz|arcade)/i.test(haystack)) {
    return 'Games';
  }

  // Academic / CS / AI / Algorithms / Hardware repos without a React/Web full-stack frontend
  const isPureCsOrAi =
    !categories.frameworks.some(f => ['React', 'Next.js', 'Vue', 'Angular', 'Vite', 'Express'].includes(f)) &&
    (categories.languages.some(l => ['C', 'C++', 'Assembly', 'Jupyter Notebook', 'Python'].includes(l)) ||
      /\b(algorithm|algorithom|data[-_ ]?structure|spl|artificial[-_ ]?intelligence|microprocessor[-_ ]?lab)\b/.test(haystack));

  if (isPureCsOrAi) {
    return 'C / Algorithms';
  }

  if (categories.languages.includes('Java') || /\b(aoop|java)\b/.test(haystack)) {
    return 'Java & OOP';
  }

  if (expertise === 'fullstack' || expertise === 'backend') {
    return 'Full-Stack';
  }

  if (
    categories.frameworks.some(f => ['React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Vite'].includes(f)) ||
    /\b(react|nextjs|vite|portfolio|dashboard)\b/.test(haystack)
  ) {
    return 'React & Web Apps';
  }

  return 'Frontend & UI';
}

function buildHighlights(repo, category, isLive, categories) {
  const highlights = [];

  if (isLive) {
    const liveUrl = (repo.homepage || '').toLowerCase();
    if (liveUrl.includes('vercel')) {
      highlights.push('Live on Vercel');
    } else if (liveUrl.includes('github.io')) {
      highlights.push('Live on GitHub Pages');
    } else if (liveUrl.includes('netlify')) {
      highlights.push('Live on Netlify');
    } else {
      highlights.push('Live Deployed');
    }
  }

  const hasMern =
    categories.databases.includes('MongoDB') &&
    categories.frameworks.includes('Express') &&
    categories.frameworks.includes('React');

  if (hasMern) highlights.push('MERN Stack');
  if (categories.libraries.includes('Socket.io')) highlights.push('Realtime Socket.io');
  if (
    categories.libraries.includes('JSON Web Token') &&
    categories.libraries.includes('Google OAuth')
  ) {
    highlights.push('JWT & OAuth');
  } else if (categories.libraries.includes('JSON Web Token')) {
    highlights.push('JWT Auth');
  }
  if (categories.frameworks.includes('WebRTC')) highlights.push('WebRTC Video');
  if (categories.libraries.includes('Redux Toolkit')) highlights.push('Redux Toolkit');
  if (categories.databases.includes('MySQL') && categories.languages.includes('PHP')) {
    highlights.push('PHP & MySQL');
  }
  if (categories.css.includes('Tailwind CSS') && highlights.length < 3) {
    highlights.push('Tailwind CSS');
  }

  if (highlights.length < 3) {
    if (category === 'Full-Stack') {
      highlights.push('Full-Stack Architecture', 'REST API');
    } else if (category === 'React & Web Apps') {
      highlights.push('Modern React', 'Responsive UI');
    } else if (category === 'Games') {
      highlights.push('Interactive Gameplay', 'Browser Game');
    } else if (category === 'C / Algorithms') {
      if (categories.languages.includes('Jupyter Notebook')) {
        highlights.push('AI & Search', 'Jupyter Notebook');
      } else {
        highlights.push('Algorithms', 'Core CS');
      }
    } else if (category === 'Java & OOP') {
      highlights.push('Object-Oriented', 'Java');
    } else {
      highlights.push('Responsive Design', 'Clean UI');
    }
  }

  if (repo.language && highlights.length < 3) {
    highlights.push(normalizeTechName(repo.language));
  }

  return [...new Set(highlights)].slice(0, 3);
}

function isCleanDescription(text) {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (trimmed.length < 10) return false;
  if (/[\uFFFD\0]/.test(trimmed)) return false;
  if (/(this template provides a minimal setup|welcome to the .* project repository)/i.test(trimmed)) {
    return false;
  }
  return true;
}

function buildDynamicDescription(repo, categories, category, fallbackDesc = '') {
  if (isCleanDescription(repo.description)) return repo.description.trim();
  if (isCleanDescription(repo.readmeSummary)) return repo.readmeSummary.trim();
  if (isCleanDescription(repo.packageDescription)) return repo.packageDescription.trim();
  if (isCleanDescription(fallbackDesc)) return fallbackDesc.trim();

  const stackParts = [
    ...categories.frameworks.slice(0, 3),
    ...categories.databases.slice(0, 2),
    ...categories.css.slice(0, 1)
  ];
  if (stackParts.length > 0) {
    const prefix =
      category === 'Full-Stack'
        ? 'Full-stack web application'
        : category === 'Games'
        ? 'Interactive browser game'
        : 'Web application';
    return `${prefix} built with ${stackParts.join(', ')}.`;
  }

  if (categories.languages.includes('Jupyter Notebook')) {
    return 'Artificial Intelligence laboratory coursework and Jupyter Notebook implementations.';
  }

  return `Open-source ${categories.languages[0] || 'software'} project built and maintained on GitHub.`;
}

export function getProjectActivityTimestamp(project) {
  return Math.max(
    Date.parse(project?.pushedAt || '') || 0,
    Date.parse(project?.createdAt || '') || 0,
    Date.parse(project?.updatedAt || '') || 0
  );
}

function isWithinNewWindow(createdAt, updatedAt, referenceTimeMs) {
  if (!referenceTimeMs || !Number.isFinite(referenceTimeMs)) return false;

  if (createdAt) {
    const createdMs = Date.parse(createdAt);
    if (Number.isFinite(createdMs)) {
      return referenceTimeMs - createdMs <= NEW_REPO_WINDOW_MS;
    }
  }

  if (updatedAt) {
    const updatedMs = Date.parse(updatedAt);
    if (Number.isFinite(updatedMs)) {
      return referenceTimeMs - updatedMs <= 7 * 24 * 60 * 60 * 1000;
    }
  }

  return false;
}

export function buildProjectFromRepository(repo, referenceTimeMs = null, existingFallback = null) {
  const rawTechnologies = [
    ...(Array.isArray(repo.detectedTech) ? repo.detectedTech : []),
    repo.language,
    ...(Array.isArray(repo.topics) ? repo.topics : [])
  ].filter(Boolean);

  // If GitHub enrichment didn't run (offline/legacy), retain existing curated tech as fallback
  if (!repo.enrichedFromGitHub && existingFallback) {
    rawTechnologies.push(
      ...(existingFallback.tech || []),
      ...(existingFallback.languages || []),
      ...(existingFallback.frameworks || []),
      ...(existingFallback.libraries || []),
      ...(existingFallback.databases || []),
      ...(existingFallback.css || [])
    );
  }

  const normalizedTech = [...new Set(rawTechnologies.map(normalizeTechName).filter(Boolean))];
  const categories = categorizeTech(normalizedTech);

  // Ensure languages has at least repo.language if it was purely CSS/HTML
  if (categories.languages.length === 0 && repo.language) {
    const normLang = normalizeTechName(repo.language);
    if (normLang) categories.languages.push(normLang);
  }

  const liveFromRepo = normalizeLiveUrl(repo.homepage);
  const live = liveFromRepo !== '#' ? liveFromRepo : normalizeLiveUrl(existingFallback?.live);
  const isLive = live !== '#';

  const provisionalExpertise = determineExpertise(
    categories,
    repo.name || '',
    '',
    repo.detectedArchitecture
  );
  const category = determineProjectCategory(repo, categories, provisionalExpertise);
  const expertise = determineExpertise(
    categories,
    repo.name || '',
    category,
    repo.detectedArchitecture
  );

  // Deduplicate and build comprehensive flat tech list for search & badges
  const tech = [
    ...new Set([
      ...categories.frameworks,
      ...categories.databases,
      ...categories.css,
      ...categories.libraries,
      ...categories.languages,
      ...normalizedTech,
      ...(isLive && live.includes('vercel.app') ? ['Vercel'] : []),
      ...(isLive && live.includes('github.io') ? ['GitHub Pages'] : []),
      ...(isLive && live.includes('netlify.app') ? ['Netlify'] : [])
    ])
  ].slice(0, 12);

  const createdAt = repo.created_at || existingFallback?.createdAt || null;
  const updatedAt = repo.updated_at || existingFallback?.updatedAt || null;
  const pushedAt = repo.pushed_at || existingFallback?.pushedAt || null;

  const isNew = isWithinNewWindow(createdAt, updatedAt, referenceTimeMs);
  const image =
    getProjectImage(repo.name, live) ||
    repo.previewImage ||
    existingFallback?.image ||
    null;

  return {
    title: repo.name,
    desc: buildDynamicDescription(
      { ...repo, homepage: live !== '#' ? live : '' },
      categories,
      category,
      existingFallback?.desc
    ),
    category,
    expertise,
    tech: tech.length > 0 ? tech : ['GitHub'],
    stars: Number(repo.stargazers_count ?? 0),
    image,
    live,
    code: repo.html_url || existingFallback?.code || `https://github.com/${GITHUB_USERNAME}/${repo.name}`,
    highlights: buildHighlights(
      { ...repo, homepage: live !== '#' ? live : '' },
      category,
      isLive,
      categories
    ),
    languages: categories.languages,
    frameworks: categories.frameworks,
    libraries: categories.libraries,
    databases: categories.databases,
    css: categories.css,
    isLive,
    isNew,
    createdAt,
    updatedAt,
    pushedAt
  };
}

export function sortProjects(projects, sortBy = 'latest') {
  return [...projects].sort((a, b) => {
    if (sortBy === 'featured') {
      const bucketDiff = getFeaturedBucket(b) - getFeaturedBucket(a);
      if (bucketDiff !== 0) return bucketDiff;
      const timeDiff = getProjectActivityTimestamp(b) - getProjectActivityTimestamp(a);
      if (timeDiff !== 0) return timeDiff;
      if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
      return (a.title || '').localeCompare(b.title || '');
    }

    if (sortBy === 'name') {
      return (a.title || '').localeCompare(b.title || '');
    }

    if (sortBy === 'stars') {
      if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
      const bLive = Boolean(b.isLive || (b.live && b.live !== '#'));
      const aLive = Boolean(a.isLive || (a.live && a.live !== '#'));
      if (bLive !== aLive) return bLive ? 1 : -1;
      const timeDiff = getProjectActivityTimestamp(b) - getProjectActivityTimestamp(a);
      if (timeDiff !== 0) return timeDiff;
      return (a.title || '').localeCompare(b.title || '');
    }

    if (sortBy === 'live') {
      const bLive = Boolean(b.isLive || (b.live && b.live !== '#'));
      const aLive = Boolean(a.isLive || (a.live && a.live !== '#'));
      if (bLive !== aLive) return bLive ? 1 : -1;
      if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
      const timeDiff = getProjectActivityTimestamp(b) - getProjectActivityTimestamp(a);
      if (timeDiff !== 0) return timeDiff;
      return (a.title || '').localeCompare(b.title || '');
    }

    // Default: 'latest' - newest pushed/created/updated repositories surface first
    const timeDiff = getProjectActivityTimestamp(b) - getProjectActivityTimestamp(a);
    if (timeDiff !== 0) return timeDiff;
    if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
    const bLive = Boolean(b.isLive || (b.live && b.live !== '#'));
    const aLive = Boolean(a.isLive || (a.live && a.live !== '#'));
    if (bLive !== aLive) return bLive ? 1 : -1;
    return (a.title || '').localeCompare(b.title || '');
  });
}

function isPublicNonForkRepo(repo, username = GITHUB_USERNAME) {
  return Boolean(
    repo &&
    repo.name &&
    !repo.fork &&
    !repo.private &&
    !repo.disabled &&
    (!repo.visibility || repo.visibility === 'public') &&
    repo.name.toLowerCase() !== username.toLowerCase()
  );
}

export function mergeRepositoriesWithCurated(
  repositories = null,
  curatedProjects = [],
  username = GITHUB_USERNAME,
  referenceTimeMs = null
) {
  if (!Array.isArray(repositories)) {
    const mappedCurated = curatedProjects.map(project => ({
      ...project,
      image: project.image || getProjectImage(project.title, project.live),
      isNew:
        typeof project.isNew === 'boolean'
          ? project.isNew
          : Boolean(
              referenceTimeMs &&
              project.createdAt &&
              referenceTimeMs - Date.parse(project.createdAt) <= NEW_REPO_WINDOW_MS
            )
    }));
    return sortProjects(mappedCurated, 'latest');
  }

  const curatedByName = new Map(
    curatedProjects.map(project => [project.title.toLowerCase(), project])
  );
  const seenKeys = new Set();
  const mergedProjects = [];

  repositories
    .filter(repo => isPublicNonForkRepo(repo, username))
    .forEach(repo => {
      const key = repo.name.toLowerCase();
      if (seenKeys.has(key)) return;
      seenKeys.add(key);

      const existing = curatedByName.get(key) || null;
      const built = buildProjectFromRepository(repo, referenceTimeMs, existing);
      if (!repo.created_at && !existing) {
        built.isNew = true;
      }
      mergedProjects.push(built);
    });

  return sortProjects(mergedProjects, 'latest');
}

function getFeaturedBucket(project) {
  const hasStars = (project?.stars || 0) > 0;
  const hasLive = Boolean(project?.isLive || (project?.live && project.live !== '#'));
  const hasImage = Boolean(project?.image || getProjectImage(project?.title, project?.live));

  if (project?.isNew && hasLive) return 4;
  if (hasStars && hasLive) return 3;
  if (hasLive && hasImage) return 2;
  if (hasStars && hasImage) return 1;
  return 0;
}

export function toFeaturedHomeProjects(projects = [], limit = 6) {
  const ranked = [...projects].sort((a, b) => {
    const bucketDiff = getFeaturedBucket(b) - getFeaturedBucket(a);
    if (bucketDiff !== 0) return bucketDiff;

    const timeDiff = getProjectActivityTimestamp(b) - getProjectActivityTimestamp(a);
    if (timeDiff !== 0) return timeDiff;

    if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
    return (a.title || '').localeCompare(b.title || '');
  });

  return ranked.slice(0, limit).map((project, idx) => {
    const hasLive = Boolean(project.live && project.live !== '#');
    return {
      title: (project.title || '').replace(/[-_]+/g, ' ').trim(),
      image: project.image || getProjectImage(project.title, project.live),
      description: project.desc || project.description || 'A project built and maintained on GitHub.',
      expertise: project.expertise || 'frontend',
      languages: project.languages || [],
      frameworks: project.frameworks || [],
      libraries: project.libraries || [],
      databases: project.databases || [],
      css: project.css || [],
      tech: project.tech || [],
      stars: Number(project.stars || 0),
      isLive: hasLive,
      isNew: Boolean(project.isNew),
      liveLink: hasLive ? project.live : project.code,
      sourceLink: project.code,
      gradient: cardGradients[idx % cardGradients.length],
      highlights: project.highlights || []
    };
  });
}

export function extractSkillsFromProjects(repositories = null, projects = []) {
  const rawSkills = [];

  if (Array.isArray(repositories) && repositories.length > 0) {
    repositories
      .filter(repo => isPublicNonForkRepo(repo))
      .forEach(repo => {
        if (repo.language) rawSkills.push(repo.language);
        if (Array.isArray(repo.topics)) rawSkills.push(...repo.topics);
        if (Array.isArray(repo.detectedTech)) rawSkills.push(...repo.detectedTech);
      });
  } else {
    projects.forEach(project => {
      rawSkills.push(
        ...(project.languages || []),
        ...(project.frameworks || []),
        ...(project.databases || []),
        ...(project.libraries || []),
        ...(project.css || [])
      );
    });
  }

  return [...new Set(rawSkills.map(normalizeResumeSkill).filter(Boolean))];
}
