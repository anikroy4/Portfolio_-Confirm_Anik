/* global process */

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || 'anikroy4';
const SYNC_INTERVAL_SECONDS = 24 * 60 * 60; // 24 hours
const MAX_PAGES = 5;

function buildGitHubHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-projects-daily-sync'
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

function normalizeRepoRecord(repository) {
  return {
    name: repository.name,
    description: repository.description || '',
    language: repository.language || '',
    topics: Array.isArray(repository.topics) ? repository.topics : [],
    homepage: repository.homepage || '',
    html_url: repository.html_url,
    stargazers_count: Number(repository.stargazers_count || 0),
    forks_count: Number(repository.forks_count || 0),
    updated_at: repository.updated_at || null,
    pushed_at: repository.pushed_at || null,
    created_at: repository.created_at || null,
    archived: Boolean(repository.archived)
  };
}

function filterValidRepos(repositories, username) {
  return repositories.filter(
    repository =>
      repository &&
      repository.name &&
      !repository.fork &&
      !repository.private &&
      repository.name.toLowerCase() !== username.toLowerCase()
  );
}

// Tier 1: Primary GitHub REST Users Repos API (5,000 req/hr with GITHUB_TOKEN, 60/hr without)
async function fetchViaUsersApi(username, headers) {
  const allRepos = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const githubResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&page=${page}`,
      { headers }
    );

    if (!githubResponse.ok) {
      const error = new Error(`Users API responded with status ${githubResponse.status}`);
      error.status = githubResponse.status;
      throw error;
    }

    const batch = await githubResponse.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    allRepos.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }

  return filterValidRepos(allRepos, username).map(normalizeRepoRecord);
}

// Tier 2: GitHub Search API (separate rate-limit quota: 10 req/min, returns full repo JSON including homepage & topics)
async function fetchViaSearchApi(username, headers) {
  const allRepos = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const query = encodeURIComponent(`user:${username} fork:false`);
    const searchResponse = await fetch(
      `https://api.github.com/search/repositories?q=${query}&sort=updated&order=desc&per_page=100&page=${page}`,
      { headers }
    );

    if (!searchResponse.ok) {
      const error = new Error(`Search API responded with status ${searchResponse.status}`);
      error.status = searchResponse.status;
      throw error;
    }

    const payload = await searchResponse.json();
    const items = Array.isArray(payload?.items) ? payload.items : [];
    if (items.length === 0) {
      break;
    }

    allRepos.push(...items);
    if (items.length < 100 || allRepos.length >= Number(payload.total_count || 0)) {
      break;
    }
  }

  return filterValidRepos(allRepos, username).map(normalizeRepoRecord);
}

function decodeHtmlEntities(text) {
  return String(text || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function parseRepositoriesFromProfileHtml(html, username) {
  const items = [...html.matchAll(/<li[^>]*itemprop="owns"[\s\S]*?<\/li>/g)];
  const repos = [];

  for (const match of items) {
    const block = match[0];
    const nameMatch = block.match(/<a[^>]*href="\/([^"/]+\/([^"/]+))"[^>]*itemprop="name codeRepository"[^>]*>([\s\S]*?)<\/a>/);
    if (!nameMatch) continue;

    const fullPath = nameMatch[1];
    const name = decodeHtmlEntities(nameMatch[3] || nameMatch[2]);
    if (!name || name.toLowerCase() === username.toLowerCase()) continue;

    const descMatch = block.match(/<p[^>]*itemprop="description"[^>]*>([\s\S]*?)<\/p>/);
    const langMatch = block.match(/<span[^>]*itemprop="programmingLanguage"[^>]*>([\s\S]*?)<\/span>/);
    const starMatch = block.match(/href="\/[^"]+\/stargazers"[^>]*>[\s\S]*?<\/svg>([\s\S]*?)<\/a>/);
    const updatedMatch = block.match(/<relative-time[^>]*datetime="([^"]+)"/);
    const topicMatches = [...block.matchAll(/class="[^"]*topic-tag[^"]*"[^>]*>([\s\S]*?)<\/a>/g)];

    const starsRaw = starMatch ? starMatch[1].replace(/[^0-9]/g, '') : '0';
    const topics = topicMatches
      .map(m => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, '')))
      .filter(Boolean);

    repos.push({
      name,
      description: descMatch ? decodeHtmlEntities(descMatch[1].replace(/<[^>]+>/g, '')) : '',
      language: langMatch ? decodeHtmlEntities(langMatch[1].replace(/<[^>]+>/g, '')) : '',
      topics,
      homepage: '',
      html_url: `https://github.com/${fullPath}`,
      stargazers_count: Number(starsRaw || 0),
      forks_count: 0,
      updated_at: updatedMatch ? updatedMatch[1] : null,
      pushed_at: updatedMatch ? updatedMatch[1] : null,
      created_at: null,
      archived: false
    });
  }

  return repos;
}

// Tier 3: Public GitHub profile HTML fallback (unaffected by api.github.com REST rate limits)
async function fetchViaPublicProfileHtml(username) {
  const allRepos = [];
  const seenNames = new Set();
  let nextUrl = `https://github.com/${encodeURIComponent(username)}?tab=repositories&type=source`;

  for (let page = 1; page <= MAX_PAGES && nextUrl; page += 1) {
    const response = await fetch(nextUrl, {
      headers: {
        Accept: 'text/html',
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioGitHubSync/1.0)'
      }
    });

    if (!response.ok) {
      const error = new Error(`GitHub profile page responded with status ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const html = await response.text();
    const parsed = parseRepositoriesFromProfileHtml(html, username);

    for (const repo of parsed) {
      const key = repo.name.toLowerCase();
      if (!seenNames.has(key)) {
        seenNames.add(key);
        allRepos.push(repo);
      }
    }

    const nextMatch =
      html.match(/href="([^"]+)"[^>]*rel="next"/) ||
      html.match(/rel="next"[^>]*href="([^"]+)"/) ||
      html.match(/class="next_page"[^>]*href="([^"]+)"/);

    if (nextMatch?.[1]) {
      const decodedHref = decodeHtmlEntities(nextMatch[1]);
      nextUrl = decodedHref.startsWith('http') ? decodedHref : `https://github.com${decodedHref}`;
    } else {
      nextUrl = null;
    }
  }

  if (allRepos.length === 0) {
    throw new Error('Could not parse repositories from GitHub profile page');
  }

  return allRepos;
}

export async function fetchGitHubRepositoriesWithFallback(username = GITHUB_USERNAME) {
  const headers = buildGitHubHeaders();
  const errors = [];

  try {
    const projects = await fetchViaUsersApi(username, headers);
    return { projects, provider: 'github-users-api' };
  } catch (err) {
    errors.push(`users-api: ${err.message}`);
  }

  try {
    const projects = await fetchViaSearchApi(username, headers);
    return { projects, provider: 'github-search-api' };
  } catch (err) {
    errors.push(`search-api: ${err.message}`);
  }

  try {
    const projects = await fetchViaPublicProfileHtml(username);
    return { projects, provider: 'github-web-fallback' };
  } catch (err) {
    errors.push(`web-fallback: ${err.message}`);
  }

  const combined = new Error(`All GitHub sync sources failed (${errors.join('; ')})`);
  combined.status = 502;
  throw combined;
}

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const parsedUrl = new URL(request.url || '/', 'http://localhost');
  const refreshParam = request.query?.refresh ?? parsedUrl.searchParams.get('refresh');
  const forceRefresh = refreshParam === '1' || refreshParam === 'true';

  try {
    const { projects, provider } = await fetchGitHubRepositoriesWithFallback(GITHUB_USERNAME);
    const syncedAtMs = Date.now();
    const nextSyncAtMs = syncedAtMs + SYNC_INTERVAL_SECONDS * 1000;

    if (forceRefresh) {
      response.setHeader('Cache-Control', 'no-store, max-age=0');
    } else {
      // Cache on Vercel Edge CDN for 24 hours (86400s)
      response.setHeader(
        'Cache-Control',
        `public, max-age=3600, s-maxage=${SYNC_INTERVAL_SECONDS}, stale-while-revalidate=3600`
      );
    }

    return response.status(200).json({
      username: GITHUB_USERNAME,
      provider,
      syncedAt: new Date(syncedAtMs).toISOString(),
      nextSyncAt: new Date(nextSyncAtMs).toISOString(),
      syncIntervalSeconds: SYNC_INTERVAL_SECONDS,
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error('Could not load GitHub projects:', error);
    const status =
      Number.isInteger(error?.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 502;
    return response.status(status).json({
      error: error?.message || 'GitHub repositories could not be loaded.'
    });
  }
}
