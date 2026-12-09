import { useEffect, useMemo, useState } from 'react';

const LABELS = ['Redirecting to GitHub', 'Authorizing DevPilot', 'Creating your session'];
const COLORS = ['#5eead4', '#a5b4fc', '#14b8c8', '#f9a8d4'];

/** Walks through the OAuth hand-off steps. Replace the timer with the real callback result. */
export function useAuthCallback() {
  const [done, setDone] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setDone((d) => (d < 3 ? d + 1 : d)), 1300);
    return () => clearInterval(id);
  }, []);

  const dots = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        x: String(4 + ((i * 47) % 92)),
        s: String(2 + (i % 3)),
        c: COLORS[i % 4],
        t: String(11 + ((i * 5) % 9)),
        dl: String(-((i * 3) % 16)),
      })),
    [],
  );

  const finished = done >= 3;
  const steps = LABELS.map((label, i) => {
    const isDone = i < done;
    const active = i === done;
    return {
      label,
      done: isDone,
      active,
      pending: !isDone && !active,
      fg: isDone || active ? '#e6f1f5' : '#8fa5af',
      bg: active ? 'rgba(129,140,248,.10)' : isDone ? 'rgba(20,184,200,.07)' : 'rgba(255,255,255,.02)',
      bd: active ? 'rgba(129,140,248,.4)' : isDone ? 'rgba(94,234,212,.22)' : 'rgba(255,255,255,.08)',
    };
  });

  return {
    dots,
    steps,
    finished,
    working: !finished,
    title: finished ? 'You are signed in' : 'Connecting to GitHub',
    subtitle: finished ? 'Signed in as @alex-dev' : 'Hang tight, this only takes a moment',
    pct: String(finished ? 100 : Math.round(((done + 0.5) / 3.5) * 100)),
    barBg: finished
      ? 'linear-gradient(90deg,#14b8c8,#5eead4)'
      : 'repeating-linear-gradient(135deg,#818cf8 0 7px,#6366f1 7px 14px)',
    barAnim: finished ? 'none' : 'authcallback-stripes 1s linear infinite',
    restart: () => setDone(0),
  };
}
