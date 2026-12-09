import { githubProjectsData, githubSyncMeta } from '../data/githubProjectsData.js';
import {
  GITHUB_USERNAME,
  GITHUB_SYNC_INTERVAL_MS,
  mergeRepositoriesWithCurated,
  toFeaturedHomeProjects,
  extractSkillsFromProjects
} from '../utils/githubProjectMapper.js';
import { enrichRepositoriesFromGitHub } from '../utils/githubRepoEnricher.js';

export const GITHUB_SYNC_CACHE_KEY = 'portfolio_github_sync_v3';
const LEGACY_CACHE_KEYS = ['portfolio_github_sync_v1', 'portfolio_github_sync_v2'];
const CACHE_VERSION = 3;
const MAX_GITHUB_PAGES = 5;

const listeners = new Set();
let inFlightSync = null;
let inFlightIsForce = false;

export function isGithubSyncDue(syncedAt, now = Date.now()) {
  if (!syncedAt || !Number.isFinite(syncedAt)) return true;
  return now - syncedAt >= GITHUB_SYNC_INTERVAL_MS;
}

export function getNextSyncTimestamp(syncedAt, now = Date.now()) {
  const base = Number.isFinite(syncedAt) ? syncedAt : now;
  return base + GITHUB_SYNC_INTERVAL_MS;
}

export function readGithubSyncCache() {
  if (typeof window === 'undefined' || !window.localStorage) return null;

  try {
    const raw = window.localStorage.getItem(GITHUB_SYNC_CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      parsed.version !== CACHE_VERSION ||
      !Number.isFinite(parsed.syncedAt) ||
      !Array.isArray(parsed.repositories)
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function writeGithubSyncCache(repositories, syncedAt) {
  if (typeof window === 'undefined' || !window.localStorage) return;

  const payload = {
    version: CACHE_VERSION,
    syncedAt,
    nextSyncAt: syncedAt + GITHUB_SYNC_INTERVAL_MS,
    repositories
  };

  try {
    LEGACY_CACHE_KEYS.forEach(oldKey => window.localStorage.removeItem(oldKey));
    window.localStorage.setItem(GITHUB_SYNC_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function buildSnapshot({ repositories = null, syncedAt = null, source = 'static' }) {
  const effectiveSyncedAt = Number.isFinite(syncedAt) ? syncedAt : null;
  const staticSyncedAt = githubSyncMeta?.lastSyncedAt ? Date.parse(githubSyncMeta.lastSyncedAt) : null;
  const referenceTimeMs = effectiveSyncedAt || (Number.isFinite(staticSyncedAt) ? staticSyncedAt : null);

  const projects = mergeRepositoriesWithCurated(
    repositories,
    githubProjectsData,
    GITHUB_USERNAME,
    referenceTimeMs
  );
  const featuredProjects = toFeaturedHomeProjects(projects, 6);
  const skills = extractSkillsFromProjects(repositories, projects);

  return {
    repositories: Array.isArray(repositories) ? repositories : [],
    projects,
    featuredProjects,
    skills,
    syncedAt: effectiveSyncedAt,
    nextSyncAt: effectiveSyncedAt ? effectiveSyncedAt + GITHUB_SYNC_INTERVAL_MS : null,
    syncIntervalMs: GITHUB_SYNC_INTERVAL_MS,
    source
  };
}

export function getInitialGithubSnapshot() {
  const cached = readGithubSyncCache();
  if (cached) {
    return buildSnapshot({
      repositories: cached.repositories,
      syncedAt: cached.syncedAt,
      source: 'cache'
    });
  }

  const staticSyncedAt = githubSyncMeta?.lastSyncedAt ? Date.parse(githubSyncMeta.lastSyncedAt) : null;
  return buildSnapshot({
    repositories: null,
    syncedAt: Number.isFinite(staticSyncedAt) ? staticSyncedAt : null,
    source: 'static'
  });
}

function notifyListeners(snapshot) {
  listeners.forEach(listener => {
    try {
      listener(snapshot);
    } catch {
      // Isolate listener errors
    }
  });
}

export function subscribeGithubSync(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function fetchFromPortfolioApi(forceRefresh = false) {
  const endpoint = forceRefresh
    ? `/api/github-projects?refresh=1&t=${Date.now()}`
    : '/api/github-projects';
  const response = await fetch(endpoint, {
    cache: forceRefresh ? 'no-store' : 'default',
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`Portfolio GitHub API failed with status ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Portfolio GitHub API returned non-JSON response');
  }

  const payload = await response.json();
  if (!Array.isArray(payload?.projects)) {
    throw new Error('Portfolio GitHub API payload missing projects array');
  }

  const now = Date.now();
  const parsedServerSyncedAt = payload.syncedAt ? Date.parse(payload.syncedAt) : now;
  const syncedAt =
    !forceRefresh &&
    Number.isFinite(parsedServerSyncedAt) &&
    !isGithubSyncDue(parsedServerSyncedAt, now)
      ? parsedServerSyncedAt
      : now;

  return {
    repositories: payload.projects,
    syncedAt,
    source: payload.provider || 'api'
  };
}

function normalizeDirectRepos(allRepos) {
  return allRepos
    .filter(
      repo =>
        repo &&
        !repo.fork &&
        !repo.private &&
        !repo.disabled &&
        (!repo.visibility || repo.visibility === 'public') &&
        repo.name?.toLowerCase() !== GITHUB_USERNAME.toLowerCase()
    )
    .map(repo => ({
      name: repo.name,
      description: repo.description || '',
      language: repo.language || '',
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      homepage: repo.homepage || '',
      html_url: repo.html_url,
      stargazers_count: Number(repo.stargazers_count || 0),
      forks_count: Number(repo.forks_count || 0),
      default_branch: repo.default_branch || 'HEAD',
      updated_at: repo.updated_at || null,
      pushed_at: repo.pushed_at || null,
      created_at: repo.created_at || null,
      archived: Boolean(repo.archived)
    }));
}

async function fetchDirectUsersRepos(forceRefresh = false) {
  const allRepos = [];

  for (let page = 1; page <= MAX_GITHUB_PAGES; page += 1) {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&direction=desc&per_page=100&page=${page}`,
      {
        cache: forceRefresh ? 'reload' : 'default',
        headers: {
          Accept: 'application/vnd.github+json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub Users API failed with status ${response.status}`);
    }

    const batch = await response.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    allRepos.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }

  return normalizeDirectRepos(allRepos);
}

async function fetchDirectSearchRepos(forceRefresh = false) {
  const allRepos = [];
  const query = encodeURIComponent(`user:${GITHUB_USERNAME} fork:false`);

  for (let page = 1; page <= MAX_GITHUB_PAGES; page += 1) {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${query}&sort=updated&order=desc&per_page=100&page=${page}`,
      {
        cache: forceRefresh ? 'reload' : 'default',
        headers: {
          Accept: 'application/vnd.github+json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub Search API failed with status ${response.status}`);
    }

    const payload = await response.json();
    const items = Array.isArray(payload?.items) ? payload.items : [];
    if (items.length === 0) {
      break;
    }

    allRepos.push(...items);
    if (items.length < 100 || allRepos.length >= Number(payload.total_count || 0)) {
      break;
    }
  }

  return normalizeDirectRepos(allRepos);
}

async function fetchDirectFromGithubApi(forceRefresh = false) {
  let repositories;
  let source;
  try {
    repositories = await fetchDirectUsersRepos(forceRefresh);
    source = 'github';
  } catch {
    repositories = await fetchDirectSearchRepos(forceRefresh);
    source = 'github-search';
  }

  const enriched = await enrichRepositoriesFromGitHub(repositories, GITHUB_USERNAME, {
    concurrency: 10,
    timeoutMs: 4000
  });

  return {
    repositories: enriched,
    syncedAt: Date.now(),
    source
  };
}

async function fetchLiveRepositories(forceRefresh = false) {
  try {
    return await fetchFromPortfolioApi(forceRefresh);
  } catch {
    return await fetchDirectFromGithubApi(forceRefresh);
  }
}

export async function syncGithubData({ force = false } = {}) {
  const cached = readGithubSyncCache();

  if (!force && cached && !isGithubSyncDue(cached.syncedAt)) {
    return buildSnapshot({
      repositories: cached.repositories,
      syncedAt: cached.syncedAt,
      source: 'cache'
    });
  }

  if (inFlightSync && (!force || inFlightIsForce)) {
    return inFlightSync;
  }

  const syncTask = (async () => {
    const result = await fetchLiveRepositories(force);
    writeGithubSyncCache(result.repositories, result.syncedAt);

    const snapshot = buildSnapshot({
      repositories: result.repositories,
      syncedAt: result.syncedAt,
      source: result.source
    });

    notifyListeners(snapshot);
    return snapshot;
  })();

  inFlightSync = syncTask;
  inFlightIsForce = force;

  try {
    return await syncTask;
  } finally {
    if (inFlightSync === syncTask) {
      inFlightSync = null;
      inFlightIsForce = false;
    }
  }
}
