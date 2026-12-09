/* global process */
import { enrichRepositoriesFromGitHub } from '../src/utils/githubRepoEnricher.js';
import { getMongoDb } from './_lib/mongodb.js';

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || 'anikroy4';
const SYNC_INTERVAL_SECONDS = 24 * 60 * 60; // 24 hours
const SYNC_INTERVAL_MS = SYNC_INTERVAL_SECONDS * 1000;
const MAX_PAGES = 5;

const PROJECTS_COLLECTION = 'github_projects';
const SYNC_META_COLLECTION = 'github_sync_meta';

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
    default_branch: repository.default_branch || 'HEAD',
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
      !repository.disabled &&
      (!repository.visibility || repository.visibility === 'public') &&
      repository.name.toLowerCase() !== username.toLowerCase()
  );
}

async function fetchSinglePublicRepo(username, repoName, headers) {
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}`,
    {
      headers: { ...headers, 'Cache-Control': 'no-cache' },
      cache: 'no-store'
    }
  );

  if (!response.ok) {
    return null;
  }

  const repo = await response.json();
  if (
    !repo ||
    repo.private ||
    repo.fork ||
    repo.disabled ||
    (repo.visibility && repo.visibility !== 'public')
  ) {
    return null;
  }

  return normalizeRepoRecord(repo);
}

// Tier 1: Primary GitHub REST Users Repos API (5,000 req/hr with GITHUB_TOKEN, 60/hr without)
async function fetchViaUsersApi(username, headers, forceRefresh = false) {
  const allRepos = [];
  const requestHeaders = forceRefresh
    ? { ...headers, 'Cache-Control': 'no-cache', Pragma: 'no-cache' }
    : headers;

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const cacheBuster = forceRefresh ? `&_t=${Date.now()}` : '';
    const githubResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&direction=desc&per_page=100&page=${page}${cacheBuster}`,
      { headers: requestHeaders, cache: 'no-store' }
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
async function fetchViaSearchApi(username, headers, forceRefresh = false) {
  const allRepos = [];
  const requestHeaders = forceRefresh
    ? { ...headers, 'Cache-Control': 'no-cache' }
    : headers;

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const query = encodeURIComponent(`user:${username} fork:false`);
    const searchResponse = await fetch(
      `https://api.github.com/search/repositories?q=${query}&sort=updated&order=desc&per_page=100&page=${page}`,
      { headers: requestHeaders, cache: 'no-store' }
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
      default_branch: 'HEAD',
      updated_at: updatedMatch ? updatedMatch[1] : null,
      pushed_at: updatedMatch ? updatedMatch[1] : null,
      created_at: null,
      archived: false
    });
  }

  return repos;
}

// Tier 3: Public GitHub profile HTML fallback (unaffected by api.github.com REST rate limits)
async function fetchViaPublicProfileHtml(username, maxPages = MAX_PAGES) {
  const allRepos = [];
  const seenNames = new Set();
  let nextUrl = `https://github.com/${encodeURIComponent(username)}?tab=repositories&type=source`;

  for (let page = 1; page <= maxPages && nextUrl; page += 1) {
    const response = await fetch(nextUrl, {
      cache: 'no-store',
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
    if (!html.includes('user-repositories-list')) {
      throw new Error('Invalid GitHub profile repositories HTML');
    }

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

  return allRepos;
}

async function reconcileWithPublicHtml(apiRepos, htmlRepos, username, headers) {
  const apiByName = new Map(
    apiRepos.map(repo => [repo.name.toLowerCase(), repo])
  );

  const reconciled = await Promise.all(
    htmlRepos.map(async htmlRepo => {
      const apiRepo = apiByName.get(htmlRepo.name.toLowerCase());
      if (apiRepo) {
        return {
          ...apiRepo,
          stargazers_count: Math.max(apiRepo.stargazers_count, htmlRepo.stargazers_count),
          updated_at: htmlRepo.updated_at || apiRepo.updated_at
        };
      }

      // Repo is public on GitHub profile HTML (e.g. newly created or switched Private -> Public)
      // even if list API caches haven't refreshed yet; try single-repo lookup for full metadata.
      const singleRepo = await fetchSinglePublicRepo(username, htmlRepo.name, headers).catch(() => null);
      return singleRepo || htmlRepo;
    })
  );

  return reconciled;
}

export async function fetchGitHubRepositoriesWithFallback(
  username = GITHUB_USERNAME,
  { forceRefresh = false, enrich = true } = {}
) {
  const headers = buildGitHubHeaders();
  const errors = [];

  const finalize = async (projects, provider) => {
    if (!enrich) return { projects, provider };
    const enriched = await enrichRepositoriesFromGitHub(projects, username, {
      concurrency: 12,
      timeoutMs: 3500
    });
    return { projects: enriched, provider };
  };

  try {
    if (forceRefresh) {
      const [usersResult, htmlResult] = await Promise.allSettled([
        fetchViaUsersApi(username, headers, true),
        fetchViaPublicProfileHtml(username, MAX_PAGES)
      ]);

      if (usersResult.status === 'fulfilled' && htmlResult.status === 'fulfilled') {
        const projects = await reconcileWithPublicHtml(
          usersResult.value,
          htmlResult.value,
          username,
          headers
        );
        return finalize(projects, 'github-users+web');
      }

      if (usersResult.status === 'fulfilled') {
        return finalize(usersResult.value, 'github-users-api');
      }

      throw usersResult.reason;
    }

    const projects = await fetchViaUsersApi(username, headers, false);
    return finalize(projects, 'github-users-api');
  } catch (err) {
    errors.push(`users-api: ${err.message}`);
  }

  // Hybrid Tier 2 + Tier 3: Profile HTML has 0s lag for public/private/new/renamed/deleted repos,
  // while Search API / single-repo API supplies full metadata (homepage, topics, created_at, pushed_at).
  const [searchResult, htmlResult] = await Promise.allSettled([
    fetchViaSearchApi(username, headers, forceRefresh),
    fetchViaPublicProfileHtml(username, MAX_PAGES)
  ]);

  if (searchResult.status === 'fulfilled' && htmlResult.status === 'fulfilled') {
    const projects = await reconcileWithPublicHtml(
      searchResult.value,
      htmlResult.value,
      username,
      headers
    );
    return finalize(projects, 'github-search+web');
  }

  if (searchResult.status === 'fulfilled') {
    return finalize(searchResult.value, 'github-search-api');
  }
  errors.push(`search-api: ${searchResult.reason?.message || 'failed'}`);

  if (htmlResult.status === 'fulfilled') {
    return finalize(htmlResult.value, 'github-web-fallback');
  }
  errors.push(`web-fallback: ${htmlResult.reason?.message || 'failed'}`);

  const combined = new Error(`All GitHub sync sources failed (${errors.join('; ')})`);
  combined.status = 502;
  throw combined;
}

async function readCachedProjectsFromDb(db, username) {
  if (!db) return null;

  try {
    const meta = await db.collection(SYNC_META_COLLECTION).findOne({ _id: username });
    if (!meta) return null;

    const docs = await db
      .collection(PROJECTS_COLLECTION)
      .find({ githubUsername: username })
      .toArray();

    if (!Array.isArray(docs) || docs.length === 0) return null;

    const projects = docs.map(doc => {
      const { _id, githubUsername, nameLower, dbUpdatedAt, ...repo } = doc;
      void _id;
      void githubUsername;
      void nameLower;
      void dbUpdatedAt;
      return repo;
    });

    const syncedAtMs = Number(meta.syncedAtMs || Date.parse(meta.syncedAt || '') || 0);
    const isFresh = syncedAtMs > 0 && Date.now() - syncedAtMs < SYNC_INTERVAL_MS;

    return {
      projects,
      provider: meta.provider || 'mongodb',
      syncedAtMs,
      nextSyncAtMs: syncedAtMs + SYNC_INTERVAL_MS,
      isFresh
    };
  } catch (error) {
    console.warn('[mongodb] Failed to read cached projects:', error?.message || error);
    return null;
  }
}

async function writeProjectsToDb(db, username, projects, provider, syncedAtMs) {
  if (!db || !Array.isArray(projects)) return false;

  try {
    const nowDate = new Date(syncedAtMs);
    const projectCol = db.collection(PROJECTS_COLLECTION);
    const metaCol = db.collection(SYNC_META_COLLECTION);

    const activeIds = [];
    const operations = projects.map(project => {
      const nameLower = String(project.title || project.name || '').toLowerCase();
      const docId = `${username}:${nameLower}`;
      activeIds.push(docId);
      return {
        updateOne: {
          filter: { _id: docId },
          update: {
            $set: {
              ...project,
              githubUsername: username,
              nameLower,
              dbUpdatedAt: nowDate
            }
          },
          upsert: true
        }
      };
    });

    if (operations.length > 0) {
      await projectCol.bulkWrite(operations, { ordered: false });
    }

    await projectCol.deleteMany({
      githubUsername: username,
      _id: { $nin: activeIds }
    });

    await metaCol.updateOne(
      { _id: username },
      {
        $set: {
          username,
          provider,
          count: projects.length,
          syncedAtMs,
          syncedAt: nowDate.toISOString(),
          nextSyncAt: new Date(syncedAtMs + SYNC_INTERVAL_MS).toISOString(),
          updatedAt: nowDate
        }
      },
      { upsert: true }
    );

    return true;
  } catch (error) {
    console.warn('[mongodb] Failed to persist synced projects:', error?.message || error);
    return false;
  }
}

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const parsedUrl = new URL(request.url || '/', 'http://localhost');
  const refreshParam = request.query?.refresh ?? parsedUrl.searchParams.get('refresh');
  const forceRefresh = refreshParam === '1' || refreshParam === 'true';

  const db = await getMongoDb();
  const dbCached = await readCachedProjectsFromDb(db, GITHUB_USERNAME);

  // Serve directly from MongoDB when cached data is fresh (<24h) and not force-refreshing
  if (!forceRefresh && dbCached?.isFresh) {
    response.setHeader(
      'Cache-Control',
      `public, max-age=3600, s-maxage=${SYNC_INTERVAL_SECONDS}, stale-while-revalidate=3600`
    );
    return response.status(200).json({
      username: GITHUB_USERNAME,
      provider: `mongodb:${dbCached.provider}`,
      persisted: true,
      syncedAt: new Date(dbCached.syncedAtMs).toISOString(),
      nextSyncAt: new Date(dbCached.nextSyncAtMs).toISOString(),
      syncIntervalSeconds: SYNC_INTERVAL_SECONDS,
      count: dbCached.projects.length,
      projects: dbCached.projects
    });
  }

  try {
    const { projects, provider } = await fetchGitHubRepositoriesWithFallback(GITHUB_USERNAME, {
      forceRefresh
    });
    const syncedAtMs = Date.now();
    const nextSyncAtMs = syncedAtMs + SYNC_INTERVAL_SECONDS * 1000;
    const persisted = await writeProjectsToDb(db, GITHUB_USERNAME, projects, provider, syncedAtMs);

    if (forceRefresh) {
      response.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    } else {
      response.setHeader(
        'Cache-Control',
        `public, max-age=3600, s-maxage=${SYNC_INTERVAL_SECONDS}, stale-while-revalidate=3600`
      );
    }

    return response.status(200).json({
      username: GITHUB_USERNAME,
      provider: persisted ? `mongodb+${provider}` : provider,
      persisted,
      syncedAt: new Date(syncedAtMs).toISOString(),
      nextSyncAt: new Date(nextSyncAtMs).toISOString(),
      syncIntervalSeconds: SYNC_INTERVAL_SECONDS,
      count: projects.length,
      projects
    });
  } catch (error) {
    // Graceful degradation: serve stale MongoDB snapshot if live GitHub fetch failed
    if (dbCached?.projects?.length > 0) {
      response.setHeader('Cache-Control', 'no-store');
      return response.status(200).json({
        username: GITHUB_USERNAME,
        provider: 'mongodb-stale',
        persisted: true,
        stale: true,
        syncedAt: new Date(dbCached.syncedAtMs).toISOString(),
        nextSyncAt: new Date(dbCached.nextSyncAtMs).toISOString(),
        syncIntervalSeconds: SYNC_INTERVAL_SECONDS,
        count: dbCached.projects.length,
        projects: dbCached.projects
      });
    }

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
