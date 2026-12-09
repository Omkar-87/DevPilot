import { useCallback, useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '../services/api';
import {
  getRepositories,
  getRepositoryStatus,
  startRepositoryIndexing,
  syncRepositories,
  toRepositoryView,
  withRepositoryStatus,
  type RepositoryView,
} from '../services/repositories';

export function useRepositoriesData() {
  const [repos, setRepos] = useState<RepositoryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRepos((await getRepositories()).map(toRepositoryView));
    } catch (reason) {
      setError(getErrorMessage(reason, 'Could not load repositories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const indexingIds = useMemo(
    () => repos.filter((repo) => repo.status === 'indexing').map((repo) => repo.id).sort(),
    [repos],
  );
  const indexingKey = indexingIds.join(',');

  useEffect(() => {
    if (!indexingKey) return;
    const ids = indexingKey.split(',');
    let active = true;
    let requestInFlight = false;
    const poll = async () => {
      if (requestInFlight) return;
      requestInFlight = true;
      try {
        const statuses = await Promise.all(ids.map((id) => getRepositoryStatus(id)));
        if (!active) return;
        const statusById = new Map(statuses.map((status) => [status.repositoryId, status]));
        setRepos((current) => current.map((repo) => {
          const status = statusById.get(repo.id);
          return status ? withRepositoryStatus(repo, status) : repo;
        }));
      } catch (reason) {
        if (active) setError(getErrorMessage(reason, 'Could not refresh indexing status.'));
      } finally {
        requestInFlight = false;
      }
    };
    const timer = window.setInterval(() => { void poll(); }, 2000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [indexingKey]);

  const sync = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    setError(null);
    try {
      setRepos((await syncRepositories()).map(toRepositoryView));
      setSynced(true);
    } catch (reason) {
      setError(getErrorMessage(reason, 'Could not synchronize repositories.'));
    } finally {
      setSyncing(false);
    }
  }, [syncing]);

  const startIndexing = useCallback(async (id: string) => {
    setError(null);
    try {
      const updated = toRepositoryView(await startRepositoryIndexing(id));
      setRepos((current) => current.map((repo) => repo.id === updated.id ? updated : repo));
    } catch (reason) {
      setError(getErrorMessage(reason, 'Could not start repository indexing.'));
    }
  }, []);

  return { repos, loading, syncing, synced, error, refresh, sync, startIndexing };
}
