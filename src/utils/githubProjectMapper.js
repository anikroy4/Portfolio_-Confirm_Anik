export const GITHUB_USERNAME = 'anikroy4';
export const GITHUB_SYNC_INTERVAL_HOURS = 24;
export const GITHUB_SYNC_INTERVAL_MS = GITHUB_SYNC_INTERVAL_HOURS * 60 * 60 * 1000;
export const NEW_REPO_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

export const techCategories = {
  languages: ['JavaScript', 'TypeScript', 'Python', 'HTML', 'HTML5', 'CSS', 'CSS3', 'Java', 'C', 'C++', 'PHP', 'Assembly', 'Jupyter Notebook'],
  frameworks: ['React', 'Next.js', 'Vue', 'Angular', 'Express', 'Node.js', 'Django', 'Laravel', 'Vite', 'WebRTC'],
  libraries: ['Mongoose', 'Axios', 'Redux', 'jQuery', 'Framer Motion', 'Firebase', 'Socket.io', 'JSON Web Token'],
  databases: ['MongoDB', 'MySQL', 'PostgreSQL', 'Firebase', 'Supabase'],
  css: ['Tailwind CSS', 'Bootstrap', 'SCSS', 'Sass', 'styled-components', 'CSS3']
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
  html: 'HTML',
  html5: 'HTML5',
  css: 'CSS',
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
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  vue: 'Vue',
  angular: 'Angular',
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
  mongoose: 'Mongoose',
  axios: 'Axios',
  redux: 'Redux',
  jquery: 'jQuery',
  firebase: 'Firebase',
  'socket.io': 'Socket.io',
  socketio: 'Socket.io',
  'framer-motion': 'Framer Motion',
  framermotion: 'Framer Motion',
  'styled-components': 'styled-components',
  styledcomponents: 'styled-components',
  jwt: 'JSON Web Token',
  'json-web-token': 'JSON Web Token',
  'json web token': 'JSON Web Token',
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
  node: 'Node.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  express: 'Express.js',
  'express.js': 'Express.js',
  expressjs: 'Express.js',
  mongodb: 'MongoDB',
  mongoose: 'Mongoose',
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
  'social',
  'social_media',
  'socialmedia',
  'social-media',
  'socialmeida',
  'chat',
  'novacart',
  'novacraft',
  'elderlycare',
  'caregiver',
  'carely',
  'cleaning',
  'ecommerce',
  'ecommarce'
];

const forceFullstackTitles = [
  'Todo FullStack Project',
  'Todo_FullStack_Project',
  'Social Media Clone',
  'Social_Media_Clone',
  'ElderlyCareGiverWeb',
  'Cleaningwebsite',
  'Cleaning Website',
  'Cleaning-Website',
  'Quriarbox-website',
  'carely_connect',
  'Virtul-Meet'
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

    for (const [category, names] of Object.entries(techCategories)) {
      if (names.some(name => normalized.toLowerCase() === name.toLowerCase())) {
        if (!categories[category].includes(normalized)) {
          categories[category].push(normalized);
        }
        return;
      }
    }
  });

  return categories;
}

export function determineExpertise(categories, title = '', category = '') {
  if (category === 'C / Algorithms' || category === 'Java & OOP') {
    return 'learning';
  }

  const normalizedTitle = title ? title.toLowerCase().replace(/[\s-]/g, '_') : '';
  if (
    forceFullstackTitles.some(t => t.toLowerCase() === (title || '').toLowerCase()) ||
    fullstackTitleKeywords.some(kw => normalizedTitle.includes(kw.toLowerCase()))
  ) {
    return 'fullstack';
  }

  const hasBackend =
    categories.frameworks.some(f => ['Express', 'Node.js', 'Django', 'Laravel'].includes(f)) ||
    categories.languages.includes('PHP') ||
    categories.databases.length > 0;

  const hasFrontend =
    categories.frameworks.some(f => ['React', 'Next.js', 'Vue', 'Angular'].includes(f)) ||
    categories.languages.some(l => ['HTML', 'HTML5', 'CSS', 'CSS3', 'JavaScript', 'TypeScript'].includes(l));

  if (hasBackend && hasFrontend) return 'fullstack';
  if (hasBackend) return 'backend';
  return 'frontend';
}

export function determineProjectCategory(repo, categories, expertise) {
  const haystack = `${repo.name || ''} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();

  if (/\b(game|tic[-_ ]?tac[-_ ]?toe|snake|chess|puzzle|quiz|arcade)\b/.test(haystack)) {
    return 'Games';
  }

  if (
    categories.languages.some(l => ['C', 'C++', 'Assembly'].includes(l)) ||
    /\b(algorithm|algorithom|data[-_ ]?structure|spl|microprocessor)\b/.test(haystack)
  ) {
    return 'C / Algorithms';
  }

  if (categories.languages.includes('Java') || /\b(aoop|java)\b/.test(haystack)) {
    return 'Java & OOP';
  }

  if (expertise === 'fullstack' || expertise === 'backend') {
    return 'Full-Stack';
  }

  if (
    categories.frameworks.some(f => ['React', 'Next.js', 'Vue', 'Angular', 'Vite'].includes(f)) ||
    /\b(react|nextjs|vite|portfolio|dashboard)\b/.test(haystack)
  ) {
    return 'React & Web Apps';
  }

  return 'Frontend & UI';
}

function buildHighlights(repo, category, isLive) {
  const highlights = [];

  if (isLive) {
    if ((repo.homepage || '').toLowerCase().includes('vercel')) {
      highlights.push('Live on Vercel');
    } else if ((repo.homepage || '').toLowerCase().includes('github.io')) {
      highlights.push('Live on GitHub Pages');
    } else if ((repo.homepage || '').toLowerCase().includes('netlify')) {
      highlights.push('Live on Netlify');
    } else {
      highlights.push('Live Deployed');
    }
  }

  if (category === 'Full-Stack') {
    highlights.push('Full-Stack Architecture', 'REST API');
  } else if (category === 'React & Web Apps') {
    highlights.push('Modern React', 'Responsive UI');
  } else if (category === 'Games') {
    highlights.push('Interactive Gameplay', 'Browser Game');
  } else if (category === 'C / Algorithms') {
    highlights.push('Algorithms', 'Core CS');
  } else if (category === 'Java & OOP') {
    highlights.push('Object-Oriented', 'Java');
  } else {
    highlights.push('Responsive Design', 'Clean UI');
  }

  if (repo.language && highlights.length < 3) {
    highlights.push(normalizeTechName(repo.language));
  }

  return [...new Set(highlights)].slice(0, 3);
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

export function buildProjectFromRepository(repo, referenceTimeMs = null) {
  const rawTechnologies = [repo.language, ...(repo.topics || [])].filter(Boolean);
  const normalizedTech = [...new Set(rawTechnologies.map(normalizeTechName).filter(Boolean))];
  const categories = categorizeTech(normalizedTech);
  const live = normalizeLiveUrl(repo.homepage);
  const isLive = live !== '#';

  const provisionalExpertise = determineExpertise(categories, repo.name || '');
  const category = determineProjectCategory(repo, categories, provisionalExpertise);
  const expertise = determineExpertise(categories, repo.name || '', category);

  const tech = [...new Set([
    ...normalizedTech,
    ...(isLive && live.includes('vercel.app') ? ['Vercel'] : []),
    ...(isLive && live.includes('github.io') ? ['GitHub Pages'] : [])
  ])].slice(0, 8);

  return {
    title: repo.name,
    desc:
      repo.description?.trim() ||
      `Open-source ${categories.languages[0] || 'web'} project built and maintained on GitHub.`,
    category,
    expertise,
    tech: tech.length > 0 ? tech : ['GitHub'],
    stars: Number(repo.stargazers_count || 0),
    live,
    code: repo.html_url || `https://github.com/${GITHUB_USERNAME}/${repo.name}`,
    highlights: buildHighlights(repo, category, isLive),
    languages: categories.languages,
    frameworks: categories.frameworks,
    libraries: categories.libraries,
    databases: categories.databases,
    css: categories.css,
    isLive,
    isNew: isWithinNewWindow(repo.created_at, repo.updated_at, referenceTimeMs),
    createdAt: repo.created_at || null,
    updatedAt: repo.updated_at || null,
    pushedAt: repo.pushed_at || null
  };
}

export function sortProjects(projects, sortBy = 'latest') {
  return [...projects].sort((a, b) => {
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

      const existing = curatedByName.get(key);

      if (existing) {
        const liveFromRepo = normalizeLiveUrl(repo.homepage);
        const live = liveFromRepo !== '#' ? liveFromRepo : existing.live || '#';
        const isLive = live !== '#';

        const extraTech = [repo.language, ...(repo.topics || [])]
          .filter(Boolean)
          .map(normalizeTechName)
          .filter(Boolean);

        const mergedTech = [...new Set([...(existing.tech || []), ...extraTech])].slice(0, 8);
        const extraCategories = categorizeTech(extraTech);

        const createdAt = repo.created_at || existing.createdAt || null;
        const updatedAt = repo.updated_at || existing.updatedAt || null;
        const pushedAt = repo.pushed_at || existing.pushedAt || null;
        const isNew = Boolean(
          referenceTimeMs &&
          createdAt &&
          Number.isFinite(Date.parse(createdAt)) &&
          referenceTimeMs - Date.parse(createdAt) <= NEW_REPO_WINDOW_MS
        );

        mergedProjects.push({
          ...existing,
          title: repo.name,
          desc: repo.description?.trim() || existing.desc || 'A project built and maintained on GitHub.',
          stars: Number(repo.stargazers_count ?? 0),
          live,
          code: repo.html_url || existing.code,
          isLive,
          isNew,
          tech: mergedTech,
          languages: [...new Set([...(existing.languages || []), ...extraCategories.languages])],
          frameworks: [...new Set([...(existing.frameworks || []), ...extraCategories.frameworks])],
          libraries: [...new Set([...(existing.libraries || []), ...extraCategories.libraries])],
          databases: [...new Set([...(existing.databases || []), ...extraCategories.databases])],
          css: [...new Set([...(existing.css || []), ...extraCategories.css])],
          createdAt,
          updatedAt,
          pushedAt
        });
      } else {
        const created = buildProjectFromRepository(repo, referenceTimeMs);
        if (!repo.created_at) {
          created.isNew = true;
        }
        mergedProjects.push(created);
      }
    });

  return sortProjects(mergedProjects, 'latest');
}

function getFeaturedBucket(project) {
  if (project?.isNew) return 3;
  const hasStars = (project?.stars || 0) > 0;
  const hasLive = Boolean(project?.isLive || (project?.live && project.live !== '#'));
  if (hasStars && hasLive) return 2;
  if (hasStars || hasLive) return 1;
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

  if (Array.isArray(repositories)) {
    repositories
      .filter(repo => isPublicNonForkRepo(repo))
      .forEach(repo => {
        if (repo.language) rawSkills.push(repo.language);
        if (Array.isArray(repo.topics)) rawSkills.push(...repo.topics);
      });
  } else {
    projects.forEach(project => {
      rawSkills.push(...(project.languages || []), ...(project.frameworks || []), ...(project.databases || []));
    });
  }

  return [...new Set(rawSkills.map(normalizeResumeSkill).filter(Boolean))];
}
