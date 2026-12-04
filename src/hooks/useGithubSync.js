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
  const snapshotRef = useRef(snapshot);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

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

    const prevMap = new Map(
      (snapshotRef.current?.projects || []).map(p => [p.title.toLowerCase(), p.title])
    );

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
          const nextKeys = new Set(nextSnapshot.projects.map(p => p.title.toLowerCase()));
          const added = nextSnapshot.projects.filter(
            p => !prevMap.has(p.title.toLowerCase())
          );
          const removed = [...prevMap.entries()]
            .filter(([k]) => !nextKeys.has(k))
            .map(([, title]) => title);

          const clean = name => name.replace(/[-_]+/g, ' ').trim();
          const total = nextSnapshot.projects.length;

          let notice;
          if (added.length === 1 && removed.length === 0) {
            notice = `Synced! Added "${clean(added[0].title)}" (${total} public)`;
          } else if (removed.length === 1 && added.length === 0) {
            notice = `Synced! Hidden "${clean(removed[0])}" (${total} public)`;
          } else if (added.length > 0 && removed.length > 0) {
            notice = `Synced! +${added.length} public, -${removed.length} hidden (${total} total)`;
          } else if (added.length > 1) {
            notice = `Synced! +${added.length} public repos (${total} total)`;
          } else if (removed.length > 1) {
            notice = `Synced! -${removed.length} hidden repos (${total} public)`;
          } else {
            notice = `Synced ${total} public repos · Up to date`;
          }

          setSyncNotice(notice);
          if (noticeTimerRef.current) {
            window.clearTimeout(noticeTimerRef.current);
          }
          noticeTimerRef.current = window.setTimeout(() => {
            if (mountedRef.current) {
              setSyncNotice(null);
            }
          }, 6000);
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
