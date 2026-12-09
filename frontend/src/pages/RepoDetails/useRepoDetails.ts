import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { findRepo, type Repo } from '../../data/repositories';

type Phase = 'ready' | 'indexing' | 'failed' | 'new';
interface State { phase: Phase; progress: number }

const PILL: Record<Phase, [string, string, string, string]> = {
  ready: ['rgba(94,234,212,.12)', 'rgba(94,234,212,.32)', '#5eead4', 'Ready'],
  indexing: ['rgba(129,140,248,.14)', 'rgba(129,140,248,.4)', '#a5b4fc', 'Indexing'],
  failed: ['rgba(251,146,60,.12)', 'rgba(251,146,60,.4)', '#fdba74', 'Failed'],
  new: ['rgba(255,255,255,.06)', 'rgba(255,255,255,.16)', '#c3d3da', 'Not indexed'],
};

const CHECK = 'M5 12.5l4.5 4.5L19 7.5';
const STEP_DEFS = [
  { label: 'Fetch files', icon: 'M12 3v12M7 11l5 5 5-5M5 21h14' },
  { label: 'Filter files', icon: 'M3 5h18l-7 8v6l-4 2v-8L3 5z' },
  { label: 'Chunk code', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { label: 'Generate embeddings', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5' },
  { label: 'Store in PGVector', icon: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3' },
];
const TOTAL_FILES = 640;

const initial = (r: Repo): State =>
  r.status === 'ready' ? { phase: 'ready', progress: 100 }
  : r.status === 'new' ? { phase: 'new', progress: 0 }
  : { phase: r.status, progress: r.progress };

export function useRepoDetails() {
  const { id } = useParams();
  const repo = findRepo(id);
  const [{ phase, progress }, setState] = useState<State>(() => initial(repo));

  // Reset when navigating between repositories.
  useEffect(() => {
    setState(initial(repo));
  }, [repo.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Simulated progress. Replace with polling / SSE from the backend.
  useEffect(() => {
    const t = setInterval(() => {
      setState((s) => {
        if (s.phase !== 'indexing') return s;
        const p = s.progress + 1.5;
        return p >= 100 ? { phase: 'ready', progress: 100 } : { ...s, progress: p };
      });
    }, 250);
    return () => clearInterval(t);
  }, []);

  const chunkTotal = repo.chunks || 1284;
  const processed = phase === 'ready' ? TOTAL_FILES : Math.round((TOTAL_FILES * progress) / 100);
  const chunksN = phase === 'ready' ? chunkTotal : Math.round((chunkTotal * progress) / 100);
  const activeStep = phase === 'ready' ? 5 : phase === 'new' ? -1 : Math.min(4, Math.floor(progress / 20));
  const p = PILL[phase];

  const steps = STEP_DEFS.map((d, i) => {
    const done = i < activeStep;
    const active = i === activeStep;
    let bd = 'rgba(255,255,255,.14)', bg = 'rgba(255,255,255,.03)', ic = '#7f95a0', lc = '#8fa5af';
    if (done) { bd = '#14b8c8'; bg = '#14b8c8'; ic = '#03151a'; lc = '#e6f1f5'; }
    if (active && phase === 'indexing') { bd = '#818cf8'; bg = 'rgba(129,140,248,.16)'; ic = '#a5b4fc'; lc = '#e6f1f5'; }
    if (active && phase === 'failed') { bd = '#fb923c'; bg = 'rgba(251,146,60,.16)'; ic = '#fdba74'; lc = '#fdba74'; }
    return {
      label: d.label, icon: done ? CHECK : d.icon, bd, bg, ic, lc,
      pulse: active && phase !== 'ready',
      next: i < 4,
      flex: i < 4 ? '1 1 0%' : '0 0 auto',
      line: i < activeStep ? '#14b8c8' : 'rgba(255,255,255,.12)',
    };
  });

  const go = (ph: Phase, pr: number) => () => setState({ phase: ph, progress: pr });
  const phaseOpts = ([['Ready', 'ready', 100], ['Indexing', 'indexing', 6], ['Failed', 'failed', 38]] as [string, Phase, number][]).map(
    ([label, ph, pr]) => {
      const on = phase === ph;
      return {
        label, pressed: on ? 'true' : 'false', pick: go(ph, pr),
        bg: on ? 'rgba(20,184,200,.18)' : 'rgba(255,255,255,.03)', fg: on ? '#5eead4' : '#b6cad3',
        bd: on ? 'rgba(94,234,212,.5)' : 'rgba(255,255,255,.12)',
      };
    },
  );

  return {
    repo, phaseOpts, steps,
    pbg: p[0], pbd: p[1], pfg: p[2], statusLabel: p[3],
    isReady: phase === 'ready', isIndexing: phase === 'indexing', isFailed: phase === 'failed',
    busy: phase === 'indexing',
    btnOpacity: phase === 'indexing' ? '.55' : '1',
    btnLabel: phase === 'failed' ? 'Retry indexing' : phase === 'ready' ? 'Re-index' : phase === 'new' ? 'Start indexing' : 'Indexing…',
    canChat: phase === 'ready', noChat: phase !== 'ready',
    processed: String(processed),
    chunks: chunksN.toLocaleString('en-US'),
    lastIndexed: phase === 'ready' ? 'Dec 9, 2026 · 14:20' : phase === 'failed' ? 'Not completed' : 'Not yet',
    pct: String(Math.round(progress)),
    barBg:
      phase === 'failed' ? '#fb923c'
      : phase === 'ready' ? 'linear-gradient(90deg,#14b8c8,#5eead4)'
      : phase === 'new' ? 'rgba(255,255,255,.2)'
      : 'repeating-linear-gradient(135deg,#818cf8 0 7px,#6366f1 7px 14px)',
    barAnim: phase === 'indexing' ? 'repodetails-stripes 1s linear infinite' : 'none',
    barText: phase === 'failed' ? '#fdba74' : phase === 'ready' ? '#5eead4' : phase === 'new' ? '#c3d3da' : '#a5b4fc',
    onIndex: () => { if (phase !== 'indexing') setState({ phase: 'indexing', progress: 0 }); },
  };
}
