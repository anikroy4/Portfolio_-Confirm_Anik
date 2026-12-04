import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GITHUB_SYNC_CACHE_KEY,
  getInitialGithubSnapshot,
  isGithubSyncDue,
  readGithubSyncCache,
  subscribeGithubSync,
  syncGithubData
} from '../services/githubSync';
import { GITHUB_SYNC_INTERVAL_MS } from '../utils/githubProjectMapper';

export function useGithubSync() {
  const [snapshot, setSnapshot] = useState(() => getInitialGithubSnapshot());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [syncNotice, setSyncNotice] = useState(null);
  const mountedRef = useRef(true);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const runSync = useCallback(async ({ force = false } = {}) => {
    const cached = readGithubSyncCache();
    if (!force && cached && !isGithubSyncDue(cached.syncedAt)) {
      return;
    }

    if (mountedRef.current) {
      setIsSyncing(true);
      setSyncError(null);
      if (force) {
        setSyncNotice(null);
      }
    }

    try {
      const nextSnapshot = await syncGithubData({ force });
      if (mountedRef.current && nextSnapshot) {
        setSnapshot(nextSnapshot);
        if (force) {
          setSyncNotice(`Synced ${nextSnapshot.projects.length} repos`);
          if (noticeTimerRef.current) {
            window.clearTimeout(noticeTimerRef.current);
          }
          noticeTimerRef.current = window.setTimeout(() => {
            if (mountedRef.current) {
              setSyncNotice(null);
            }
          }, 4000);
        }
      }
    } catch (error) {
      if (mountedRef.current) {
        setSyncError(error?.message || 'Unable to sync GitHub data right now.');
      }
    } finally {
      if (mountedRef.current) {
        setIsSyncing(false);
      }
    }
  }, []);

  // Subscribe to updates from sibling components or other browser tabs
  useEffect(() => {
    const unsubscribe = subscribeGithubSync(nextSnapshot => {
      if (mountedRef.current) {
        setSnapshot(nextSnapshot);
      }
    });

    const handleStorage = event => {
      if (event.key === GITHUB_SYNC_CACHE_KEY && mountedRef.current) {
        setSnapshot(getInitialGithubSnapshot());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Schedule automatic sync immediately if no 24-hour cache exists or 24 hours have passed,
  // otherwise schedule the next sync right when the 24-hour interval expires
  useEffect(() => {
    const cached = readGithubSyncCache();
    const lastSyncedAt = cached?.syncedAt || null;
    const delayMs = !lastSyncedAt || isGithubSyncDue(lastSyncedAt)
      ? 0
      : Math.max(1000, GITHUB_SYNC_INTERVAL_MS - (Date.now() - lastSyncedAt));

    const timerId = window.setTimeout(() => {
      runSync({ force: false });
    }, delayMs);

    return () => window.clearTimeout(timerId);
  }, [snapshot.syncedAt, runSync]);

  // Re-check 24-hour expiration when returning to the tab or reconnecting online
  useEffect(() => {
    const checkOnResume = () => {
      if (document.visibilityState === 'visible') {
        runSync({ force: false });
      }
    };

    const checkOnOnline = () => {
      runSync({ force: false });
    };

    document.addEventListener('visibilitychange', checkOnResume);
    window.addEventListener('focus', checkOnOnline);
    window.addEventListener('online', checkOnOnline);

    return () => {
      document.removeEventListener('visibilitychange', checkOnResume);
      window.removeEventListener('focus', checkOnOnline);
      window.removeEventListener('online', checkOnOnline);
    };
  }, [runSync]);

  const forceSync = useCallback(() => runSync({ force: true }), [runSync]);

  return {
    ...snapshot,
    isSyncing,
    syncError,
    syncNotice,
    forceSync
  };
}
