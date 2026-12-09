import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';

const STEP_DEFS = [
  { label: 'Connect', icon: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9' },
  { label: 'Index', icon: 'M12 3 3 8l9 5 9-5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5' },
  { label: 'Embed', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5' },
  { label: 'Chat', icon: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z' },
];
const CAPTIONS = [
  'Sign in once. Public and private repos.',
  'Your files become searchable chunks.',
  'Chunks turn into vectors.',
  'Ask. Get answers with file citations.',
];
const GLYPHS = ['{ }', '</>', '=>', '01', 'fn()', 'git', '#', '[ ]', '::', '&&', '0x', '//', 'SELECT', 'async'];
const CENTERS: [number, number, string][] = [[46, 40, '#5eead4'], [142, 34, '#a5b4fc'], [120, 90, '#5eead4']];
const WHEEL = [
  { k: 5, title: 'Code indexing', num: '01', icon: 'M12 3 3 8l9 5 9-5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5' },
  { k: 1, title: 'Ask your code', num: 'v2.0', ready: true, icon: 'M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14' },
  { k: 2, title: 'Cited answers', num: '02', icon: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5M9 13h6M9 17h6' },
  { k: 3, title: 'Live streaming', num: '03', icon: 'M13 2 4 14h7l-1 8 9-12h-7l1-8z' },
  { k: 4, title: 'Semantic search', num: '04', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3' },
  { k: 6, title: 'GitHub sign-in', num: '05', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6' },
  { k: 7, title: 'Public + private', num: '06', icon: 'M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3z' },
];

/** Decorative data is generated once with a seeded PRNG so every render (and reload) looks the same. */
function buildDecor() {
  let s = 7;
  const r = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  const dots = Array.from({ length: 44 }, () => {
    const dur = 10 + r() * 14;
    const sz = 2 + r() * 2.6;
    return {
      css: `left:${(r() * 100).toFixed(1)}%; top:${Math.round(200 + r() * 1750)}px; width:${sz.toFixed(1)}px; height:${sz.toFixed(1)}px; animation-duration:${dur.toFixed(1)}s; animation-delay:-${(r() * dur).toFixed(1)}s`,
    };
  });

  const toks = GLYPHS.map((g) => {
    const dur = 16 + r() * 14;
    return {
      g,
      css: `left:${(4 + r() * 92).toFixed(1)}%; top:${Math.round(120 + r() * 1850)}px; animation-duration:${dur.toFixed(1)}s; animation-delay:-${(r() * dur).toFixed(1)}s`,
    };
  });

  const embedDots: { x: string; y: string; c: string; d: string }[] = [];
  CENTERS.forEach((c, k) => {
    for (let j = 0; j < 5; j++) {
      const a = r() * Math.PI * 2;
      const rad = 6 + r() * 24;
      embedDots.push({
        x: (c[0] + Math.cos(a) * rad).toFixed(1),
        y: (c[1] + Math.sin(a) * rad).toFixed(1),
        c: c[2],
        d: (k * 0.5 + j * 0.18).toFixed(2),
      });
    }
  });

  const cards = Array.from({ length: 14 }, (_, i) => {
    const b = WHEEL[i % 7];
    return {
      deg: ((i * 360) / 14).toFixed(3),
      title: b.title, num: b.num, icon: b.icon, ready: !!b.ready,
      k1: b.k === 1, k2: b.k === 2, k3: b.k === 3, k4: b.k === 4, k5: b.k === 5, k6: b.k === 6, k7: b.k === 7,
      dup: i >= 7 ? 'true' : 'false',
      bd: b.ready ? '1px solid #14b8c8' : '1px solid rgba(255,255,255,.10)',
      sh: b.ready ? '0 0 50px rgba(20,184,200,.35), inset 0 0 30px rgba(20,184,200,.08)' : '0 20px 50px -20px rgba(0,0,0,.8)',
      tile: b.ready ? '#14b8c8' : 'rgba(20,184,200,.14)',
      ic: b.ready ? '#03151a' : '#5eead4',
    };
  });

  return { dots, toks, embedDots, cards };
}

export function useLanding() {
  const [active, setActive] = useState(0);
  const hold = useRef(false);
  const decor = useMemo(buildDecor, []);

  // Auto-advance the pipeline demo unless the user prefers reduced motion or is hovering it.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      if (!hold.current) setActive((a) => (a + 1) % 4);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const steps = STEP_DEFS.map((d, i) => {
    const on = i === active;
    return {
      label: d.label, icon: d.icon,
      flex: i < 3 ? '1 1 0%' : '0 0 auto',
      next: i < 3,
      pressed: on ? 'true' : 'false',
      bg: on ? '#14b8c8' : 'rgba(11,22,29,.88)',
      ic: on ? '#03151a' : '#5eead4',
      bd: on ? '#14b8c8' : 'rgba(94,234,212,.40)',
      sh: on ? '0 0 40px rgba(20,184,200,.55)' : 'none',
      lc: on ? '#f2fafc' : '#9fb4be',
      line: i < active ? 'rgba(94,234,212,.55)' : 'rgba(255,255,255,.10)',
      pd: (-i * 0.7).toFixed(1),
      enter: () => setActive(i),
    };
  });

  return {
    ...decor,
    steps,
    show0: active === 0, show1: active === 1, show2: active === 2, show3: active === 3,
    caption: CAPTIONS[active],
    hold: () => { hold.current = true; },
    release: () => { hold.current = false; },
    // Pointer effects write CSS variables straight to the DOM so they never trigger a re-render.
    onMove: (e: MouseEvent<HTMLElement>) => {
      const el = e.currentTarget;
      const rc = el.getBoundingClientRect();
      const k = rc.width ? el.offsetWidth / rc.width : 1;
      el.style.setProperty('--mx', ((e.clientX - rc.left) * k).toFixed(0) + 'px');
      el.style.setProperty('--my', ((e.clientY - rc.top) * k).toFixed(0) + 'px');
    },
    onStageMove: (e: MouseEvent<HTMLElement>) => {
      const el = e.currentTarget;
      const rc = el.getBoundingClientRect();
      const nx = (e.clientX - rc.left) / rc.width - 0.5;
      const ny = (e.clientY - rc.top) / rc.height - 0.5;
      el.style.setProperty('--ty', (nx * 10).toFixed(2) + 'deg');
      el.style.setProperty('--tx', (-ny * 8).toFixed(2) + 'deg');
    },
    onStageLeave: (e: MouseEvent<HTMLElement>) => {
      e.currentTarget.style.setProperty('--ty', '0deg');
      e.currentTarget.style.setProperty('--tx', '0deg');
    },
  };
}
