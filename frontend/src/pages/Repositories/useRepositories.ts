import { useEffect, useState } from 'react';
import { REPOS, type Repo, type RepoStatus } from '../../data/repositories';

const STATUS_STYLE: Record<RepoStatus, [string, string, string, string]> = {
  ready: ['rgba(94,234,212,.12)', 'rgba(94,234,212,.32)', '#5eead4', 'Ready'],
  indexing: ['rgba(129,140,248,.14)', 'rgba(129,140,248,.4)', '#a5b4fc', 'Indexing'],
  new: ['rgba(255,255,255,.06)', 'rgba(255,255,255,.16)', '#c3d3da', 'Not indexed'],
  failed: ['rgba(251,146,60,.12)', 'rgba(251,146,60,.4)', '#fdba74', 'Failed'],
};
const ABBR: Record<string, string> = { Java: 'JV', TypeScript: 'TS', Python: 'PY', Kotlin: 'KT', Shell: 'SH' };
const STEPS = ['Fetching files', 'Filtering files', 'Chunking code', 'Generating embeddings', 'Storing in PGVector'];

const P = 'repositories-'; // keyframe prefix generated for this page

function look(r: Repo) {
  const step = STEPS[Math.min(4, Math.floor(r.progress / 20))];
  switch (r.status) {
    case 'ready':
      return {
        bs: 'solid', bc: 'rgba(94,234,212,.22)', bg: 'linear-gradient(160deg, rgba(20,184,200,.07), rgba(11,22,29,.85) 55%)',
        canim: `${P}glowTeal 4s ease-in-out infinite`, topLine: 'linear-gradient(90deg, transparent, #5eead4, transparent)',
        stepText: `Indexed · ${r.chunks.toLocaleString('en-US')} chunks`, pctText: '100%',
        barBg: 'linear-gradient(90deg,#14b8c8,#5eead4,#14b8c8)', barSize: '200% 100%', barAnim: `${P}sweep 3s linear infinite`,
      };
    case 'indexing':
      return {
        bs: 'solid', bc: 'rgba(129,140,248,.45)', bg: 'linear-gradient(160deg, rgba(99,102,241,.12), rgba(11,22,29,.85) 55%)',
        canim: `${P}glowIndigo 2.4s ease-in-out infinite`, topLine: 'linear-gradient(90deg, transparent, #818cf8, transparent)',
        stepText: `${step}…`, pctText: `${Math.round(r.progress)}%`,
        barBg: 'repeating-linear-gradient(135deg,#818cf8 0 7px,#6366f1 7px 14px)', barSize: '28px 28px', barAnim: `${P}stripes 1s linear infinite`,
      };
    case 'new':
      return {
        bs: 'dashed', bc: 'rgba(255,255,255,.16)', bg: 'rgba(11,22,29,.6)',
        canim: 'none', topLine: 'transparent',
        stepText: 'Not indexed yet', pctText: '0%',
        barBg: 'rgba(255,255,255,.2)', barSize: 'auto', barAnim: 'none',
      };
    case 'failed':
      return {
        bs: 'solid', bc: 'rgba(251,146,60,.5)', bg: 'linear-gradient(160deg, rgba(251,146,60,.10), rgba(11,22,29,.85) 55%)',
        canim: `${P}warnGlow 2.6s ease-in-out infinite`, topLine: 'linear-gradient(90deg, transparent, #fb923c, transparent)',
        stepText: `Stopped at: ${step}`, pctText: `${Math.round(r.progress)}%`,
        barBg: '#fb923c', barSize: 'auto', barAnim: `${P}warn 1.4s ease-in-out infinite`,
      };
  }
}

export function useRepositories() {
  const [q, setQ] = useState('');
  const [vis, setVis] = useState('All');
  const [st, setSt] = useState('All');
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [repos, setRepos] = useState<Repo[]>(REPOS);

  // Simulated indexing progress. Replace with polling / SSE from the backend.
  useEffect(() => {
    const id = setInterval(() => {
      setRepos((list) =>
        list.some((r) => r.status === 'indexing')
          ? list.map((r) => {
              if (r.status !== 'indexing') return r;
              const p = r.progress + 4;
              return p >= 100
                ? { ...r, status: 'ready', progress: 100, chunks: 300 + Math.floor(Math.random() * 600) }
                : { ...r, progress: p };
            })
          : list,
      );
    }, 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!syncing) return;
    const t = setTimeout(() => {
      setSyncing(false);
      setSynced(true);
    }, 1500);
    return () => clearTimeout(t);
  }, [syncing]);

  const startIndex = (id: number) =>
    setRepos((list) => list.map((r) => (r.id === id ? { ...r, status: 'indexing', progress: 0, chunks: 0 } : r)));

  const ql = q.trim().toLowerCase();
  const shown = repos.filter(
    (r) =>
      (vis === 'All' || r.vis === vis.toLowerCase()) &&
      (st === 'All' || r.status === st.toLowerCase()) &&
      (!ql || r.name.toLowerCase().includes(ql) || r.owner.toLowerCase().includes(ql)),
  );

  const cards = shown.map((r) => {
    const p = STATUS_STYLE[r.status];
    return {
      id: r.id,
      abbr: ABBR[r.lang] ?? r.lang.slice(0, 2).toUpperCase(),
      owner: r.owner, name: r.name, desc: r.desc, lang: r.lang, langColor: r.color, branch: r.branch,
      tileBg: r.color + '33', tileFg: r.color,
      isPublic: r.vis === 'public', isPrivate: r.vis === 'private', visLabel: r.vis === 'public' ? 'Public' : 'Private',
      pbg: p[0], pbd: p[1], pfg: p[2], statusLabel: p[3], pcolor: p[2],
      isReady: r.status === 'ready', isIndexing: r.status === 'indexing', isNew: r.status === 'new', isFailed: r.status === 'failed',
      canChat: r.status === 'ready',
      pct: String(Math.round(r.progress)),
      ...look(r),
      start: () => startIndex(r.id),
    };
  });

  const seg = (opts: string[], cur: string, set: (o: string) => void, count?: (o: string) => number) =>
    opts.map((o) => {
      const on = o === cur;
      return {
        label: o,
        count: count ? count(o) : '',
        pressed: on ? 'true' : 'false',
        bg: on ? '#f2fafc' : 'rgba(255,255,255,.03)',
        fg: on ? '#06222a' : '#b6cad3',
        bd: on ? '#f2fafc' : 'rgba(255,255,255,.14)',
        pick: () => set(o),
      };
    });

  return {
    q, cards,
    visOpts: seg(['All', 'Public', 'Private'], vis, setVis),
    stOpts: seg(['All', 'Ready', 'Indexing', 'New', 'Failed'], st, setSt, (o) =>
      o === 'All' ? repos.length : repos.filter((r) => r.status === o.toLowerCase()).length),
    empty: cards.length === 0,
    shown: cards.length,
    total: repos.length,
    readyCount: repos.filter((r) => r.status === 'ready').length,
    syncLabel: syncing ? 'Syncing…' : synced ? 'Synced just now' : 'Sync',
    syncAnim: syncing ? `animation:${P}spin .9s linear infinite` : '',
    onQuery: (e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value),
    onClear: () => { setQ(''); setVis('All'); setSt('All'); },
    onSync: () => { if (!syncing) setSyncing(true); },
  };
}
