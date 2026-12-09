import { useState } from 'react';

export type Theme = 'Dark' | 'Light' | 'System';

const ICONS: Record<Theme, string> = {
  Dark: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  Light: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  System: 'M3 5h18v11H3zM8 21h8M12 16v5',
};

export function useSettings() {
  const [theme, setTheme] = useState<Theme>('Dark');
  const [lines, setLines] = useState(true);

  const themes = (['Dark', 'Light', 'System'] as Theme[]).map((t) => {
    const on = t === theme;
    return {
      label: t,
      icon: ICONS[t],
      pressed: on ? 'true' : 'false',
      bg: on ? 'rgba(20,184,200,.18)' : 'rgba(255,255,255,.03)',
      fg: on ? '#5eead4' : '#b6cad3',
      bd: on ? 'rgba(94,234,212,.5)' : 'rgba(255,255,255,.12)',
      pick: () => setTheme(t),
    };
  });

  return {
    themes,
    linesOn: lines ? 'true' : 'false',
    swBg: lines ? '#14b8c8' : 'rgba(255,255,255,.12)',
    swBd: lines ? '#14b8c8' : 'rgba(255,255,255,.2)',
    swLeft: lines ? '22px' : '2px',
    toggleLines: () => setLines((l) => !l),
  };
}
