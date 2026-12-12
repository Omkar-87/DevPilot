import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getErrorMessage } from '../services/api';
import {
  getRepositories,
  getRepositoryStatus,
  addPublicRepository as addPublicRepositoryRequest,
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
  const [addingPublic, setAddingPublic] = useState(false);
  const [synced, setSynced] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const repositoryRequestId = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++repositoryRequestId.current;
    setLoading(true);
    setError(null);
    try {
      const response = await getRepositories();
      if (requestId === repositoryRequestId.current) setRepos(response.map(toRepositoryView));
    } catch (reason) {
      if (requestId === repositoryRequestId.current) setError(getErrorMessage(reason, 'Could not load repositories.'));
    } finally {
      if (requestId === repositoryRequestId.current) setLoading(false);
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
        const results = await Promise.allSettled(ids.map((id) => getRepositoryStatus(id)));
        if (!active) return;
        const statuses = results.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []);
        const statusById = new Map(statuses.map((status) => [status.repositoryId, status]));
        setRepos((current) => current.map((repo) => {
          const status = statusById.get(repo.id);
          return status ? withRepositoryStatus(repo, status) : repo;
        }));
        const failed = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
        if (failed) setError(getErrorMessage(failed.reason, 'Could not refresh indexing status.'));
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
    const requestId = ++repositoryRequestId.current;
    setSyncing(true);
    setError(null);
    setSynced(false);
    try {
      const response = await syncRepositories();
      if (requestId === repositoryRequestId.current) {
        setRepos(response.map(toRepositoryView));
        setSynced(true);
      }
    } catch (reason) {
      if (requestId === repositoryRequestId.current) setError(getErrorMessage(reason, 'Could not synchronize repositories.'));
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
      try {
        const status = await getRepositoryStatus(id);
        if (status.indexStatus === 'INDEXING') {
          setRepos((current) => current.map((repo) => repo.id === id
            ? withRepositoryStatus(repo, status)
            : repo));
          return;
        }
      } catch {
        // Keep the original start error when status cannot be recovered.
      }
      setError(getErrorMessage(reason, 'Could not start repository indexing.'));
    }
  }, []);

  const addPublic = useCallback(async (url: string) => {
    if (addingPublic) return false;
    setAddingPublic(true);
    setError(null);
    try {
      const added = toRepositoryView(await addPublicRepositoryRequest(url));
      setRepos((current) => {
        const next = [...current.filter((repo) => repo.id !== added.id), added];
        return next.sort((left, right) => left.fullName.localeCompare(right.fullName));
      });
      return true;
    } catch (reason) {
      setError(getErrorMessage(reason, 'Could not add this public repository.'));
      return false;
    } finally {
      setAddingPublic(false);
    }
  }, [addingPublic]);

  return { repos, loading, syncing, addingPublic, synced, error, refresh, sync, startIndexing, addPublic };
}
