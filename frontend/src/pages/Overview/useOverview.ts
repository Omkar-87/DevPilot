import { useMemo } from 'react';
import { useRepositoriesData } from '../../hooks/useRepositoriesData';

export function useOverview() {
  const data = useRepositoriesData();
  const counts = useMemo(() => ({
    total: data.repos.length,
    ready: data.repos.filter((repo) => repo.status === 'ready').length,
    indexing: data.repos.filter((repo) => repo.status === 'indexing').length,
    pending: data.repos.filter((repo) => repo.status === 'new').length,
    failed: data.repos.filter((repo) => repo.status === 'failed').length,
  }), [data.repos]);

  return { ...data, counts };
}
