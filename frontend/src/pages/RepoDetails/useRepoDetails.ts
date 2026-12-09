import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getErrorMessage } from '../../services/api';
import { getRepository, getRepositoryStatus, startRepositoryIndexing, toRepositoryView, withRepositoryStatus, type RepositoryView } from '../../services/repositories';

type Step = { label: string; icon: string; bd: string; bg: string; ic: string; lc: string; pulse: boolean; next: boolean; flex: string; line: string };

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export function useRepoDetails() {
  const { id } = useParams();
  const [repo, setRepo] = useState<RepositoryView | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (repositoryId: string, active: () => boolean) => {
    try {
      const details = await getRepository(repositoryId);
      if (!active()) return;
      setRepo(toRepositoryView(details));
      try {
        const status = await getRepositoryStatus(repositoryId);
        if (!active()) return;
        setRepo((current) => current ? withRepositoryStatus(current, status) : current);
        setError(null);
      } catch (reason) {
        if (active()) setError(getErrorMessage(reason, 'Could not load repository status.'));
      }
    } catch (reason) {
      if (active()) setError(getErrorMessage(reason, 'Could not load repository details.'));
    } finally {
      if (active()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!id) {
      setError('Repository ID is missing.');
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    setRepo(null);
    setError(null);
    void load(id, () => active);
    return () => { active = false; };
  }, [id, load]);

  useEffect(() => {
    if (!id || repo?.status !== 'indexing') return;
    let active = true;
    let requestInFlight = false;
    const poll = async () => {
      if (requestInFlight) return;
      requestInFlight = true;
      try {
        const status = await getRepositoryStatus(id);
        if (!active) return;
        setRepo((current) => current ? withRepositoryStatus(current, status) : current);
        setError(null);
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
  }, [id, repo?.status]);

  const onIndex = useCallback(async () => {
    if (!repo || repo.status === 'indexing' || starting) return;
    setStarting(true);
    setError(null);
    try {
      setRepo(toRepositoryView(await startRepositoryIndexing(repo.id)));
    } catch (reason) {
      try {
        const status = await getRepositoryStatus(repo.id);
        if (status.indexStatus === 'INDEXING') {
          setRepo((current) => current ? withRepositoryStatus(current, status) : current);
          return;
        }
      } catch {
        // Keep the original start error when the current status is unavailable.
      }
      setError(getErrorMessage(reason, 'Could not start repository indexing.'));
    } finally {
      setStarting(false);
    }
  }, [repo, starting]);

  const phase = repo?.status || 'new';
  const palette = phase === 'ready'
    ? ['rgba(94,234,212,.12)', 'rgba(94,234,212,.32)', '#5eead4', 'Ready']
    : phase === 'indexing'
      ? ['rgba(129,140,248,.14)', 'rgba(129,140,248,.4)', '#a5b4fc', 'Indexing']
      : phase === 'failed'
        ? ['rgba(251,146,60,.12)', 'rgba(251,146,60,.4)', '#fdba74', 'Failed']
      : ['rgba(255,255,255,.06)', 'rgba(255,255,255,.16)', '#c3d3da', 'Pending'];
  const progress = repo?.progress || 0;
  const steps: Step[] = repo ? [{
    label: phase === 'ready' ? 'Indexing complete'
      : phase === 'indexing' ? `${repo.indexingFilesProcessed.toLocaleString()} of ${repo.indexingFilesTotal.toLocaleString()} files processed`
      : phase === 'failed' ? 'Indexing failed' : 'Waiting to be indexed',
    icon: 'M12 3v12M7 11l5 5 5-5M5 21h14',
    bd: phase === 'ready' ? '#14b8c8' : phase === 'failed' ? '#fb923c' : phase === 'indexing' ? '#818cf8' : 'rgba(255,255,255,.14)',
    bg: phase === 'ready' ? '#14b8c8' : phase === 'failed' ? 'rgba(251,146,60,.16)' : phase === 'indexing' ? 'rgba(129,140,248,.16)' : 'rgba(255,255,255,.03)',
    ic: phase === 'ready' ? '#03151a' : phase === 'failed' ? '#fdba74' : phase === 'indexing' ? '#a5b4fc' : '#7f95a0',
    lc: phase === 'ready' ? '#e6f1f5' : phase === 'failed' ? '#fdba74' : '#9fb4be',
    pulse: phase === 'indexing', next: false, flex: '1 1 0%', line: 'rgba(255,255,255,.12)',
  }] : [];

  return {
    repo, loading, error,
    pbg: palette[0], pbd: palette[1], pfg: palette[2], statusLabel: palette[3],
    isReady: phase === 'ready', isIndexing: phase === 'indexing', isFailed: phase === 'failed', isNew: phase === 'new',
    busy: phase === 'indexing' || starting,
    btnOpacity: phase === 'indexing' || starting ? '.55' : '1',
    btnLabel: starting ? 'Starting…' : phase === 'failed' ? 'Retry indexing' : phase === 'ready' ? 'Re-index' : phase === 'new' ? 'Start indexing' : 'Indexing…',
    canChat: phase === 'ready', noChat: phase !== 'ready',
    processed: repo?.filesProcessed ?? 0, totalFiles: repo?.filesTotal ?? 0,
    chunks: (repo?.chunkCount ?? 0).toLocaleString('en-US'),
    lastIndexed: formatDate(repo?.indexedAt ?? null),
    pct: String(progress),
    barBg: phase === 'failed' ? '#fb923c'
      : phase === 'ready' ? 'linear-gradient(90deg,#14b8c8,#5eead4)'
      : phase === 'new' ? 'rgba(255,255,255,.2)'
      : 'repeating-linear-gradient(135deg,#818cf8 0 7px,#6366f1 7px 14px)',
    barAnim: phase === 'indexing' ? 'repodetails-stripes 1s linear infinite' : 'none',
    barText: phase === 'failed' ? '#fdba74' : phase === 'ready' ? '#5eead4' : phase === 'new' ? '#c3d3da' : '#a5b4fc',
    steps, onIndex,
  };
}

