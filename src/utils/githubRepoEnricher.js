const RAW_BASE = 'https://raw.githubusercontent.com';
const DEFAULT_CONCURRENCY = 10;
const DEFAULT_FETCH_TIMEOUT_MS = 4500;

const MANIFEST_PATHS = [
  { path: 'package.json', role: 'root' },
  { path: 'frontend/package.json', role: 'frontend' },
  { path: 'client/package.json', role: 'frontend' },
  { path: 'backend/package.json', role: 'backend' },
  { path: 'server/package.json', role: 'backend' }
];

// Maps npm package names -> canonical tech names (which map cleanly into categories)
const DEPENDENCY_TECH_MAP = {
  // Frameworks & core runtimes
  react: ['React'],
  'react-dom': ['React'],
  next: ['Next.js', 'React'],
  vue: ['Vue'],
  nuxt: ['Vue'],
  '@angular/core': ['Angular'],
  svelte: ['Svelte'],
  vite: ['Vite'],
  'react-router-dom': ['React Router'],
  'react-router': ['React Router'],
  express: ['Express', 'Node.js'],
  fastify: ['Node.js'],
  koa: ['Node.js'],
  '@nestjs/core': ['Node.js'],
  nodemon: ['Node.js'],
  'simple-peer': ['WebRTC'],
  peerjs: ['WebRTC'],
  '@zegocloud/zego-uikit-prebuilt': ['WebRTC'],

  // Languages
  typescript: ['TypeScript'],

  // Databases & BaaS
  mongoose: ['MongoDB', 'Mongoose'],
  mongodb: ['MongoDB'],
  'mongodb-memory-server': ['MongoDB'],
  pg: ['PostgreSQL'],
  mysql: ['MySQL'],
  mysql2: ['MySQL'],
  firebase: ['Firebase'],
  'firebase-admin': ['Firebase'],
  '@supabase/supabase-js': ['Supabase'],
  redis: ['Redis'],
  ioredis: ['Redis'],
  prisma: ['Prisma'],
  '@prisma/client': ['Prisma'],

  // Styling & CSS
  tailwindcss: ['Tailwind CSS'],
  '@tailwindcss/vite': ['Tailwind CSS'],
  '@tailwindcss/postcss': ['Tailwind CSS'],
  bootstrap: ['Bootstrap'],
  'react-bootstrap': ['Bootstrap'],
  sass: ['Sass'],
  'node-sass': ['Sass'],
  'styled-components': ['styled-components'],
  '@mui/material': ['Material UI'],
  '@chakra-ui/react': ['Chakra UI'],
  '@headlessui/react': ['Headless UI'],

  // Libraries & backend/frontend tools
  '@reduxjs/toolkit': ['Redux Toolkit'],
  redux: ['Redux'],
  'react-redux': ['Redux'],
  axios: ['Axios'],
  'socket.io': ['Socket.io'],
  'socket.io-client': ['Socket.io'],
  jsonwebtoken: ['JSON Web Token'],
  'framer-motion': ['Framer Motion'],
  motion: ['Framer Motion'],
  'google-auth-library': ['Google OAuth'],
  '@react-oauth/google': ['Google OAuth'],
  nodemailer: ['Nodemailer'],
  helmet: ['Helmet'],
  zod: ['Zod'],
  multer: ['Multer'],
  cloudinary: ['Cloudinary'],
  bcryptjs: ['bcrypt'],
  bcrypt: ['bcrypt'],
  recharts: ['Recharts'],
  'chart.js': ['Chart.js'],
  'lucide-react': ['Lucide Icons'],
  'react-icons': ['React Icons'],
  sweetalert2: ['SweetAlert2'],
  jquery: ['jQuery'],
  three: ['Three.js'],
  stripe: ['Stripe']
};

const BACKEND_INDICATORS = new Set([
  'express',
  'fastify',
  'koa',
  '@nestjs/core',
  'mongoose',
  'mongodb',
  'pg',
  'mysql',
  'mysql2',
  'jsonwebtoken',
  'bcryptjs',
  'bcrypt',
  'multer',
  'nodemailer',
  'helmet',
  'firebase-admin',
  'socket.io',
  'cors'
]);

const FRONTEND_INDICATORS = new Set([
  'react',
  'react-dom',
  'next',
  'vue',
  '@angular/core',
  'svelte',
  'vite',
  'react-scripts',
  'tailwindcss',
  '@tailwindcss/vite',
  'bootstrap',
  'styled-components',
  'framer-motion'
]);

async function fetchTextWithTimeout(url, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/plain, application/json, */*' }
    });
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      return new TextDecoder('utf-16le').decode(bytes.subarray(2));
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      return new TextDecoder('utf-16be').decode(bytes.subarray(2));
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function stripMarkdownFormatting(text) {
  return String(text || '')
    .replace(/\uFEFF|\uFFFD|\0/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // remove markdown images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // unwrap markdown links
    .replace(/<[^>]+>/g, ' ') // strip HTML tags
    .replace(/[`*_~]/g, '') // remove inline markdown syntax
    .replace(/\s+/g, ' ')
    .trim();
}

function isUsableSummaryLine(line) {
  if (!line || line.length < 24) return false;
  if (/[\uFFFD\0]/.test(line)) return false;
  if (/^(https?:\/\/|npm |yarn |pnpm |git |cd |\.\/|```)/i.test(line)) return false;
  if (/^(table of contents|getting started|installation|prerequisites|license|author|features|tech stack|live demo|screenshots?)$/i.test(line)) {
    return false;
  }
  if (/(this template provides a minimal setup|getting started with create react app|bootstrapped with create next app|expanding the eslint configuration|react \+ vite|welcome to the .* project repository)/i.test(line)) {
    return false;
  }
  if (/^[-=|:\s]+$/.test(line)) return false;
  return true;
}

export function extractReadmeSummary(readmeText, repoName = '') {
  if (!readmeText || typeof readmeText !== 'string') return '';

  const normalizedRepoName = repoName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const lines = readmeText.slice(0, 6000).split(/\r?\n/);
  let inCodeBlock = false;
  let subtitleCandidate = '';
  let paragraphLines = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return '';
    const joined = stripMarkdownFormatting(paragraphLines.join(' '));
    paragraphLines = [];
    if (isUsableSummaryLine(joined)) return joined;
    return '';
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Skip HTML wrapper tags, badges, horizontal rules, list items before paragraph
    if (!trimmed) {
      const p = flushParagraph();
      if (p) {
        return p.length > 220 ? `${p.slice(0, 217).trimEnd()}...` : p;
      }
      continue;
    }

    if (/^<(div|p|a|img|br|hr|details|summary|table|tr|td|th|\/)/i.test(trimmed)) {
      continue;
    }

    if (/^(\[!\[|!\[)/.test(trimmed)) {
      continue;
    }

    // Check subtitle heading (### ...) right under title
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const p = flushParagraph();
      if (p) {
        return p.length > 220 ? `${p.slice(0, 217).trimEnd()}...` : p;
      }
      const level = headingMatch[1].length;
      const headingText = stripMarkdownFormatting(headingMatch[2]);
      const headingNorm = headingText.toLowerCase().replace(/[^a-z0-9]/g, '');
      // Stop once we hit section headings like "Tech Stack" / "Installation"
      if (
        level === 2 &&
        /^(tech stack|features|getting started|installation|setup|architecture|api|folder|project structure|screenshots?)/i.test(headingText)
      ) {
        if (subtitleCandidate) break;
        continue;
      }
      if (
        !subtitleCandidate &&
        level >= 2 &&
        isUsableSummaryLine(headingText) &&
        headingNorm !== normalizedRepoName
      ) {
        subtitleCandidate = headingText;
      }
      continue;
    }

    if (/^([-*+]|\d+\.)\s+/.test(trimmed) || trimmed.startsWith('|') || trimmed.startsWith('>')) {
      const cleaned = stripMarkdownFormatting(trimmed.replace(/^>\s*/, ''));
      if (trimmed.startsWith('>') && isUsableSummaryLine(cleaned) && !subtitleCandidate) {
        subtitleCandidate = cleaned;
      }
      continue;
    }

    paragraphLines.push(trimmed);
  }

  const trailing = flushParagraph();
  const chosen = trailing || subtitleCandidate;
  if (!chosen) return '';
  return chosen.length > 220 ? `${chosen.slice(0, 217).trimEnd()}...` : chosen;
}

export function extractReadmePreviewImage(readmeText, username, repoName, branch = 'HEAD') {
  if (!readmeText || typeof readmeText !== 'string') return null;

  const candidates = [];
  for (const match of readmeText.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    candidates.push(match[1]);
  }
  for (const match of readmeText.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    candidates.push(match[1]);
  }

  for (const rawUrl of candidates) {
    if (!rawUrl) continue;
    const lower = rawUrl.toLowerCase();
    // Skip badges, shields, icons, avatars
    if (
      lower.includes('shields.io') ||
      lower.includes('badgen.net') ||
      lower.includes('badge') ||
      lower.includes('komarev') ||
      lower.includes('github-readme-stats') ||
      lower.endsWith('.svg')
    ) {
      continue;
    }
    if (/^https?:\/\//i.test(rawUrl)) {
      return rawUrl;
    }
    const cleanRel = rawUrl.replace(/^\.?\//, '');
    if (cleanRel && /\.(png|jpe?g|webp|gif)$/i.test(cleanRel)) {
      return `${RAW_BASE}/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${cleanRel}`;
    }
  }

  return null;
}

function extractLiveUrlFromReadme(readmeText) {
  if (!readmeText || typeof readmeText !== 'string') return '';
  const match = readmeText.match(
    /https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:vercel\.app|netlify\.app|github\.io|onrender\.com)(?:\/[^\s)"'<>]*)?/i
  );
  return match ? match[0].replace(/[.,;]+$/, '') : '';
}

function analyzePackageJson(pkg, role) {
  const deps = {
    ...(pkg?.dependencies || {}),
    ...(pkg?.devDependencies || {})
  };
  const depNames = Object.keys(deps).map(d => d.toLowerCase());
  const detectedTech = new Set();
  let hasFrontend = role === 'frontend';
  let hasBackend = role === 'backend';

  for (const dep of depNames) {
    const mapped = DEPENDENCY_TECH_MAP[dep];
    if (mapped) {
      mapped.forEach(item => detectedTech.add(item));
    }
    if (FRONTEND_INDICATORS.has(dep)) hasFrontend = true;
    if (BACKEND_INDICATORS.has(dep)) hasBackend = true;
  }

  // If Redux Toolkit is present, prefer Redux Toolkit over duplicate bare Redux
  if (detectedTech.has('Redux Toolkit') && detectedTech.has('Redux')) {
    detectedTech.delete('Redux');
  }

  const description =
    typeof pkg?.description === 'string' &&
    pkg.description.trim().length >= 16 &&
    !/^(this template|vite \+ react|a starter)/i.test(pkg.description.trim())
      ? pkg.description.trim()
      : '';

  return {
    tech: [...detectedTech],
    hasFrontend,
    hasBackend,
    description
  };
}

function analyzeIndexHtml(html) {
  if (!html || typeof html !== 'string') return [];
  const found = new Set(['HTML5', 'CSS3']);
  const lower = html.toLowerCase();
  if (lower.includes('bootstrap')) found.add('Bootstrap');
  if (lower.includes('tailwind')) found.add('Tailwind CSS');
  if (lower.includes('jquery')) found.add('jQuery');
  if (lower.includes('<script') && !lower.includes('/src/main.')) found.add('JavaScript');
  if (lower.includes('<canvas')) found.add('HTML5 Canvas');
  return [...found];
}

function shouldInspectNodeManifests(repo) {
  const lang = (repo?.language || '').toLowerCase();
  const name = (repo?.name || '').toLowerCase();
  if (['c', 'c++', 'java', 'assembly', 'jupyter notebook', 'python'].includes(lang)) {
    // Microprocessor / fullstack repos might still host a JS frontend folder
    return /web|site|app|react|node|front|back|stack|greenhouse|microprocessor|mircoprocessor/.test(name);
  }
  return true;
}

function isServerRuntime() {
  return typeof window === 'undefined';
}

async function fetchRepoPageSignals(owner, repoName, timeoutMs) {
  // Only run on server/Node (github.com HTML doesn't send browser CORS headers)
  if (!isServerRuntime()) {
    return { languages: [], subdirs: [] };
  }

  const html = await fetchTextWithTimeout(
    `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}`,
    timeoutMs
  );
  if (!html) return { languages: [], subdirs: [] };

  const languages = new Set();
  for (const match of html.matchAll(/href="\/[^"]+\/search\?l=([^"&]+)"[^>]*>[\s\S]*?<span[^>]*>([^<]+)<\/span>/gi)) {
    const label = stripMarkdownFormatting(match[2]);
    if (label && label.length <= 24) languages.add(label);
  }

  const subdirs = new Set();
  const escapedOwner = owner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedRepo = repoName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const treeRe = new RegExp(
    `/${escapedOwner}/${escapedRepo}/tree/[^/"'\\\\]+/([^/"'\\\\?#]+)`,
    'gi'
  );
  for (const match of html.matchAll(treeRe)) {
    try {
      const dirName = decodeURIComponent(match[1]);
      if (
        dirName &&
        !dirName.startsWith('.') &&
        !['node_modules', 'dist', 'build', 'public', 'assets', 'images', 'img', 'css', 'js', 'src', 'frontend', 'client', 'backend', 'server'].includes(dirName.toLowerCase())
      ) {
        subdirs.add(dirName);
      }
    } catch {
      // ignore malformed URI segment
    }
  }

  // Also parse GitHub's embedded initialPayload JSON if present
  for (const match of html.matchAll(/"name":"([^"]{1,60})","path":"([^"/\\]{1,60})","contentType":"directory"/g)) {
    const dirName = match[2];
    if (
      dirName &&
      !dirName.startsWith('.') &&
      !['node_modules', 'dist', 'build', 'public', 'assets', 'images', 'img', 'css', 'js', 'src', 'frontend', 'client', 'backend', 'server'].includes(dirName.toLowerCase())
    ) {
      subdirs.add(dirName);
    }
  }

  return {
    languages: [...languages],
    subdirs: [...subdirs].slice(0, 4)
  };
}

function encodeRepoPath(relPath) {
  return relPath
    .split('/')
    .map(segment => encodeURIComponent(segment))
    .join('/');
}

export async function enrichSingleRepositoryFromGitHub(
  repo,
  username,
  { timeoutMs = DEFAULT_FETCH_TIMEOUT_MS } = {}
) {
  if (!repo?.name) return repo;

  const owner = username || 'anikroy4';
  const branch = repo.default_branch || 'HEAD';
  const base = `${RAW_BASE}/${encodeURIComponent(owner)}/${encodeURIComponent(repo.name)}/${encodeURIComponent(branch)}`;

  const inspectManifests = shouldInspectNodeManifests(repo);

  const requests = [
    fetchTextWithTimeout(`${base}/README.md`, timeoutMs).then(text => ({ kind: 'readme', text }))
  ];

  if (inspectManifests) {
    for (const item of MANIFEST_PATHS) {
      requests.push(
        fetchTextWithTimeout(`${base}/${item.path}`, timeoutMs).then(text => ({
          kind: 'pkg',
          role: item.role,
          path: item.path,
          text
        }))
      );
    }
    requests.push(
      fetchTextWithTimeout(`${base}/index.html`, timeoutMs).then(text => ({
        kind: 'html',
        text
      }))
    );
  }

  const settled = await Promise.all(requests);

  const detectedTech = new Set();
  const packageDescriptions = [];
  let hasFrontend = false;
  let hasBackend = false;
  let readmeText = '';
  let rootIndexHtml = '';
  let foundAnyPackageJson = false;

  for (const res of settled) {
    if (!res?.text) continue;
    if (res.kind === 'readme') {
      readmeText = res.text;
    } else if (res.kind === 'html') {
      rootIndexHtml = res.text;
    } else if (res.kind === 'pkg') {
      try {
        const parsed = JSON.parse(res.text);
        foundAnyPackageJson = true;
        const analysis = analyzePackageJson(parsed, res.role);
        analysis.tech.forEach(t => detectedTech.add(t));
        if (analysis.hasFrontend) hasFrontend = true;
        if (analysis.hasBackend) hasBackend = true;
        if (analysis.description) {
          packageDescriptions.push({ role: res.role, text: analysis.description });
        }
      } catch {
        // Ignore malformed package.json
      }
    }
  }

  // Secondary discovery: when no frontend/backend manifest was found at standard paths
  // (e.g. nested app folders like smart-greenhouse/, Final Exam/, carely_connect/, CT-1/),
  // inspect the GitHub repo page dynamically for real languages and top-level directories
  const needsDeepInspect =
    !hasFrontend ||
    (!foundAnyPackageJson && !rootIndexHtml) ||
    (repo.language || '').toLowerCase() === 'php';

  if (needsDeepInspect) {
    const signals = await fetchRepoPageSignals(owner, repo.name, timeoutMs);
    signals.languages.forEach(lang => detectedTech.add(lang));

    if (signals.subdirs.length > 0 && inspectManifests) {
      const subChecks = [];
      for (const subdir of signals.subdirs) {
        const encodedDir = encodeRepoPath(subdir);
        subChecks.push(
          fetchTextWithTimeout(`${base}/${encodedDir}/package.json`, timeoutMs).then(text => ({
            kind: 'pkg',
            role: /back|server|api/i.test(subdir) ? 'backend' : 'frontend',
            text
          }))
        );
        if ((repo.language || '').toLowerCase() === 'php') {
          subChecks.push(
            fetchTextWithTimeout(`${base}/${encodedDir}/db_connect.php`, timeoutMs).then(text => ({
              kind: 'php-db',
              text
            }))
          );
        } else if (!rootIndexHtml) {
          subChecks.push(
            fetchTextWithTimeout(`${base}/${encodedDir}/index.html`, timeoutMs).then(text => ({
              kind: 'html',
              text
            }))
          );
        }
      }

      const subSettled = await Promise.all(subChecks);
      for (const res of subSettled) {
        if (!res?.text) continue;
        if (res.kind === 'pkg') {
          try {
            const parsed = JSON.parse(res.text);
            foundAnyPackageJson = true;
            const analysis = analyzePackageJson(parsed, res.role);
            analysis.tech.forEach(t => detectedTech.add(t));
            if (analysis.hasFrontend) hasFrontend = true;
            if (analysis.hasBackend) hasBackend = true;
            if (analysis.description) {
              packageDescriptions.push({ role: res.role, text: analysis.description });
            }
          } catch {
            // ignore malformed JSON
          }
        } else if (res.kind === 'html') {
          analyzeIndexHtml(res.text).forEach(t => detectedTech.add(t));
          hasFrontend = true;
        } else if (res.kind === 'php-db') {
          const lowerDb = res.text.toLowerCase();
          if (lowerDb.includes('mysql') || lowerDb.includes('mysqli') || lowerDb.includes('pdo')) {
            detectedTech.add('MySQL');
            hasBackend = true;
          }
        }
      }
    }
  }

  // Fallback for Node.js backend-only API repos without Express (e.g. raw http module in script.js)
  if (foundAnyPackageJson && !hasFrontend && !hasBackend && /(^|[-_ ])api($|[-_ ])/i.test(repo.name)) {
    detectedTech.add('Node.js');
    detectedTech.add('REST API');
    hasBackend = true;
  }

  // Fallback for nested known app structures when only root index.html exists
  if (!foundAnyPackageJson && rootIndexHtml) {
    analyzeIndexHtml(rootIndexHtml).forEach(t => detectedTech.add(t));
    hasFrontend = true;
  }

  // Detect PHP / MySQL repos from language
  const primaryLang = (repo.language || '').toLowerCase();
  if (primaryLang === 'php') {
    detectedTech.add('PHP');
    detectedTech.add('HTML5');
    detectedTech.add('CSS3');
    hasBackend = true;
    hasFrontend = true;
  } else if (primaryLang === 'html' || primaryLang === 'css') {
    detectedTech.add('HTML5');
    detectedTech.add('CSS3');
    hasFrontend = true;
  }

  // Deduplicate Redux if Redux Toolkit was found across frontend/backend packages
  if (detectedTech.has('Redux Toolkit') && detectedTech.has('Redux')) {
    detectedTech.delete('Redux');
  }

  // If Node.js backend uses Express/MongoDB, ensure Node.js is included
  if (
    detectedTech.has('Express') ||
    detectedTech.has('Mongoose') ||
    detectedTech.has('Nodemailer') ||
    detectedTech.has('Helmet')
  ) {
    detectedTech.add('Node.js');
    hasBackend = true;
  }

  // Secondary check: README tech mentions for repos whose manifests live in custom subfolders
  if (readmeText) {
    const readmeLower = readmeText.toLowerCase();
    if (!foundAnyPackageJson) {
      if (/\bmysql\b/.test(readmeLower)) detectedTech.add('MySQL');
      if (/\bmongodb\b/.test(readmeLower)) detectedTech.add('MongoDB');
      if (/\bpostgresql\b/.test(readmeLower)) detectedTech.add('PostgreSQL');
      if (/\breact\b/.test(readmeLower)) {
        detectedTech.add('React');
        hasFrontend = true;
      }
      if (/\bexpress\b/.test(readmeLower)) {
        detectedTech.add('Express');
        detectedTech.add('Node.js');
        hasBackend = true;
      }
      if (/\btailwind\b/.test(readmeLower)) detectedTech.add('Tailwind CSS');
      if (/\bbootstrap\b/.test(readmeLower)) detectedTech.add('Bootstrap');
      if (/\bvite\b/.test(readmeLower)) detectedTech.add('Vite');
    }
  }

  const readmeSummary = extractReadmeSummary(readmeText, repo.name);
  const preferredPkgDesc =
    packageDescriptions.find(d => d.role === 'root')?.text ||
    packageDescriptions.find(d => d.role === 'frontend')?.text ||
    packageDescriptions.find(d => d.role === 'backend')?.text ||
    '';

  const previewImage = extractReadmePreviewImage(readmeText, owner, repo.name, branch);
  const readmeLiveUrl = !repo.homepage ? extractLiveUrlFromReadme(readmeText) : '';

  return {
    ...repo,
    homepage: repo.homepage || readmeLiveUrl || '',
    detectedTech: [...detectedTech],
    detectedArchitecture: {
      hasFrontend,
      hasBackend
    },
    readmeSummary,
    packageDescription: preferredPkgDesc,
    previewImage,
    enrichedFromGitHub: true
  };
}

export async function enrichRepositoriesFromGitHub(
  repositories,
  username = 'anikroy4',
  { concurrency = DEFAULT_CONCURRENCY, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS } = {}
) {
  if (!Array.isArray(repositories) || repositories.length === 0) {
    return [];
  }

  const results = new Array(repositories.length);
  let nextIndex = 0;

  async function worker() {
    while (true) {
      const idx = nextIndex++;
      if (idx >= repositories.length) break;
      try {
        results[idx] = await enrichSingleRepositoryFromGitHub(repositories[idx], username, {
          timeoutMs
        });
      } catch {
        results[idx] = repositories[idx];
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, repositories.length) }, worker)
  );

  return results;
}
