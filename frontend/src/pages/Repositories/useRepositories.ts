import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRepositoriesData } from '../../hooks/useRepositoriesData';
import type { RepositoryView, RepositoryUiStatus } from '../../services/repositories';

const STATUS_STYLE: Record<RepositoryUiStatus, [string, string, string, string]> = {
  ready: ['rgba(94,234,212,.12)', 'rgba(94,234,212,.32)', '#5eead4', 'Ready'],
  indexing: ['rgba(129,140,248,.14)', 'rgba(129,140,248,.4)', '#a5b4fc', 'Indexing'],
  new: ['rgba(255,255,255,.06)', 'rgba(255,255,255,.16)', '#c3d3da', 'Pending'],
  failed: ['rgba(251,146,60,.12)', 'rgba(251,146,60,.4)', '#fdba74', 'Failed'],
};

const ABBR: Record<string, string> = { Java: 'JV', TypeScript: 'TS', JavaScript: 'JS', Python: 'PY', Kotlin: 'KT', Shell: 'SH' };
const P = 'repositories-';

function look(repo: RepositoryView) {
  switch (repo.status) {
    case 'ready':
      return {
        bs: 'solid', bc: 'rgba(94,234,212,.22)', bg: 'linear-gradient(160deg, rgba(20,184,200,.07), rgba(11,22,29,.85) 55%)',
        canim: `${P}glowTeal 4s ease-in-out infinite`, topLine: 'linear-gradient(90deg, transparent, #5eead4, transparent)',
        stepText: `Indexed · ${repo.chunkCount.toLocaleString('en-US')} chunks`, pctText: '100%',
        barBg: 'linear-gradient(90deg,#14b8c8,#5eead4,#14b8c8)', barSize: '200% 100%', barAnim: `${P}sweep 3s linear infinite`,
      };
    case 'indexing':
      return {
        bs: 'solid', bc: 'rgba(129,140,248,.45)', bg: 'linear-gradient(160deg, rgba(99,102,241,.12), rgba(11,22,29,.85) 55%)',
        canim: `${P}glowIndigo 2.4s ease-in-out infinite`, topLine: 'linear-gradient(90deg, transparent, #818cf8, transparent)',
        stepText: `${repo.indexingFilesProcessed.toLocaleString('en-US')} of ${repo.indexingFilesTotal.toLocaleString('en-US')} files processed`, pctText: `${repo.progress}%`,
        barBg: 'repeating-linear-gradient(135deg,#818cf8 0 7px,#6366f1 7px 14px)', barSize: '28px 28px', barAnim: `${P}stripes 1s linear infinite`,
      };
    case 'new':
      return {
        bs: 'dashed', bc: 'rgba(255,255,255,.16)', bg: 'rgba(11,22,29,.6)',
        canim: 'none', topLine: 'transparent', stepText: 'Not indexed yet', pctText: '0%',
        barBg: 'rgba(255,255,255,.2)', barSize: 'auto', barAnim: 'none',
      };
    case 'failed':
      return {
        bs: 'solid', bc: 'rgba(251,146,60,.5)', bg: 'linear-gradient(160deg, rgba(251,146,60,.10), rgba(11,22,29,.85) 55%)',
        canim: `${P}warnGlow 2.6s ease-in-out infinite`, topLine: 'linear-gradient(90deg, transparent, #fb923c, transparent)',
        stepText: repo.errorMessage || 'Indexing failed', pctText: `${repo.progress}%`,
        barBg: '#fb923c', barSize: 'auto', barAnim: `${P}warn 1.4s ease-in-out infinite`,
      };
  }
}

export function useRepositories() {
  const { repos, loading, syncing, addingPublic, synced, error, sync, startIndexing, addPublic } = useRepositoriesData();
  const [q, setQ] = useState('');
  const [publicUrl, setPublicUrl] = useState('');
  const [vis, setVis] = useState('All');
  const [st, setSt] = useState('All');

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    const statusFilter = st === 'Pending' ? 'new' : st.toLowerCase();
    return repos.filter((repo) =>
      (vis === 'All' || repo.vis === vis.toLowerCase()) &&
      (st === 'All' || repo.status === statusFilter) &&
      (!query || repo.name.toLowerCase().includes(query) || repo.owner.toLowerCase().includes(query)),
    );
  }, [q, repos, st, vis]);

  const cards = shown.map((repo) => {
    const statusStyle = STATUS_STYLE[repo.status];
    return {
      id: repo.id, abbr: ABBR[repo.lang] ?? repo.lang.slice(0, 2).toUpperCase(),
      owner: repo.owner, name: repo.name, desc: repo.desc, lang: repo.lang, langColor: repo.color,
      branch: repo.branch, href: repo.htmlUrl, tileBg: `${repo.color}33`, tileFg: repo.color,
      isPublic: repo.vis === 'public', isPrivate: repo.vis === 'private', visLabel: repo.vis === 'public' ? 'Public' : 'Private',
      pbg: statusStyle[0], pbd: statusStyle[1], pfg: statusStyle[2], statusLabel: statusStyle[3], pcolor: statusStyle[2],
      isReady: repo.status === 'ready', isIndexing: repo.status === 'indexing', isNew: repo.status === 'new', isFailed: repo.status === 'failed',
      canChat: repo.status === 'ready', pct: String(repo.progress), ...look(repo),
      start: () => { void startIndexing(repo.id); },
    };
  });

  const onAddPublic = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void addPublic(publicUrl).then((added) => {
      if (added) setPublicUrl('');
    });
  };

  const segmentOptions = (options: string[], current: string, setCurrent: (value: string) => void, count?: (value: string) => number) =>
    options.map((label) => {
      const selected = label === current;
      return {
        label, count: count ? count(label) : '', pressed: selected ? 'true' : 'false',
        bg: selected ? '#f2fafc' : 'rgba(255,255,255,.03)', fg: selected ? '#06222a' : '#b6cad3',
        bd: selected ? '#f2fafc' : 'rgba(255,255,255,.14)', pick: () => setCurrent(label),
      };
    });

  return {
    q, cards, loading, error, syncing, addingPublic, publicUrl,
    visOpts: segmentOptions(['All', 'Public', 'Private'], vis, setVis),
    stOpts: segmentOptions(['All', 'Ready', 'Indexing', 'Pending', 'Failed'], st, setSt, (label) =>
      label === 'All' ? repos.length : repos.filter((repo) => repo.status === (label === 'Pending' ? 'new' : label.toLowerCase())).length),
    empty: cards.length === 0, noRepositories: repos.length === 0, shown: cards.length, total: repos.length,
    readyCount: repos.filter((repo) => repo.status === 'ready').length,
    syncLabel: syncing ? 'Syncing…' : synced ? 'Synced' : 'Sync',
    syncAnim: syncing ? `animation:${P}spin .9s linear infinite` : '',
    onQuery: (event: ChangeEvent<HTMLInputElement>) => setQ(event.target.value),
    onPublicUrl: (event: ChangeEvent<HTMLInputElement>) => setPublicUrl(event.target.value),
    onAddPublic,
    canAddPublic: !!publicUrl.trim() && !addingPublic,
    addPublicLabel: addingPublic ? 'Adding and indexing…' : 'Add and index',
    onClear: () => { setQ(''); setVis('All'); setSt('All'); },
    onSync: () => { void sync(); },
  };
}
