import { useEffect, useState } from 'react';

export type Theme = 'Dark' | 'Light' | 'System';

const ICONS: Record<Theme, string> = {
  Dark: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  Light: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  System: 'M3 5h18v11H3zM8 21h8M12 16v5',
};

function storedTheme(): Theme {
  try {
    const value = localStorage.getItem('devpilot.theme');
    return value === 'Light' || value === 'System' || value === 'Dark' ? value : 'Dark';
  } catch {
    return 'Dark';
  }
}

function storedLineNumbers(): boolean {
  try {
    return localStorage.getItem('devpilot.showLineNumbers') !== 'false';
  } catch {
    return true;
  }
}

export function useSettings() {
  const [theme, setTheme] = useState<Theme>(storedTheme);
  const [lines, setLines] = useState(storedLineNumbers);

  useEffect(() => {
    try {
      localStorage.setItem('devpilot.theme', theme);
      localStorage.setItem('devpilot.showLineNumbers', String(lines));
    } catch {
      // Preferences remain available for the current page when storage is blocked.
    }
  }, [theme, lines]);

  const themes = (['Dark', 'Light', 'System'] as Theme[]).map((value) => {
    const on = value === theme;
    return {
      label: value,
      icon: ICONS[value],
      pressed: on ? 'true' : 'false',
      bg: on ? 'rgba(20,184,200,.18)' : 'rgba(255,255,255,.03)',
      fg: on ? '#5eead4' : '#b6cad3',
      bd: on ? 'rgba(94,234,212,.5)' : 'rgba(255,255,255,.12)',
      pick: () => setTheme(value),
    };
  });

  return {
    themes,
    linesOn: lines,
    swBg: lines ? '#14b8c8' : 'rgba(255,255,255,.12)',
    swBd: lines ? '#14b8c8' : 'rgba(255,255,255,.2)',
    swLeft: lines ? '22px' : '2px',
    toggleLines: () => setLines((value) => !value),
  };
}
