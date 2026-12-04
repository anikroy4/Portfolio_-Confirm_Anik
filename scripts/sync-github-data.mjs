/* global process */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchGitHubRepositoriesWithFallback } from '../api/github-projects.js';
import {
  githubProjectsData,
  projectCategories
} from '../src/data/githubProjectsData.js';
import {
  GITHUB_SYNC_INTERVAL_HOURS,
  GITHUB_USERNAME,
  mergeRepositoriesWithCurated
} from '../src/utils/githubProjectMapper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE_PATH = path.resolve(ROOT_DIR, 'src/data/githubProjectsData.js');

async function loadLocalEnvFiles() {
  for (const envName of ['.env', '.env.local']) {
    try {
      const content = await fs.readFile(path.join(ROOT_DIR, envName), 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx === -1) continue;
        const key = line.slice(0, eqIdx).trim();
        const val = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
        if (key && !process.env[key] && val) {
          process.env[key] = val;
        }
      }
    } catch {
      // Optional env file not found
    }
  }
}

function serializeDataModule({ syncMeta, categories, projects }) {
  return `// Real GitHub Projects & Categories Analyzed for Anik Roy (github.com/${syncMeta.username})
// Automatically synced every ${syncMeta.syncIntervalHours} hours via scripts/sync-github-data.mjs

export const githubSyncMeta = ${JSON.stringify(syncMeta, null, 2)};

export const projectCategories = ${JSON.stringify(categories, null, 2)};

export const githubProjectsData = ${JSON.stringify(projects, null, 2)};
`;
}

async function main() {
  await loadLocalEnvFiles();

  const username = process.env.GITHUB_USERNAME || GITHUB_USERNAME;
  const forceWrite = process.argv.includes('--force');

  console.log(`[github-sync] Fetching public repositories for "${username}"...`);
  const { projects: repositories, provider } = await fetchGitHubRepositoriesWithFallback(username, {
    forceRefresh: true
  });
  console.log(`[github-sync] Fetched ${repositories.length} repositories via ${provider}.`);

  const mergedProjects = mergeRepositoriesWithCurated(
    repositories,
    githubProjectsData,
    username,
    Date.now()
  );

  const hasChanges =
    JSON.stringify(mergedProjects) !== JSON.stringify(githubProjectsData);

  if (!hasChanges && !forceWrite) {
    console.log('[github-sync] No repository changes detected. Skipping file update.');
    return;
  }

  const syncMeta = {
    username,
    syncIntervalHours: GITHUB_SYNC_INTERVAL_HOURS,
    lastSyncedAt: new Date().toISOString()
  };

  const fileContent = serializeDataModule({
    syncMeta,
    categories: projectCategories,
    projects: mergedProjects
  });

  await fs.writeFile(DATA_FILE_PATH, fileContent, 'utf8');
  console.log(
    `[github-sync] Updated ${path.relative(process.cwd(), DATA_FILE_PATH)} with ${mergedProjects.length} projects at ${syncMeta.lastSyncedAt}.`
  );
}

main().catch(error => {
  console.error('[github-sync] Failed to sync GitHub data:', error);
  process.exit(1);
});
