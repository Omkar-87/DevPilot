import type { CSSProperties } from 'react';

/**
 * Turns a CSS declaration string ("display:flex; gap:8px") into a React style object.
 * Used only for values that change at runtime (status colours, progress, etc.).
 * Static styles live in the page's .css file.
 */
const cache = new Map<string, CSSProperties>();

const toKey = (prop: string) => {
  if (prop.startsWith('--')) return prop;
  if (prop.startsWith('-webkit-')) prop = 'webkit-' + prop.slice(8);
  return prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()).replace(/^webkit/, 'Webkit');
};

function splitDeclarations(css: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of css) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map((d) => d.trim()).filter(Boolean);
}

export function sx(css: string): CSSProperties {
  const hit = cache.get(css);
  if (hit) return hit;
  const style: Record<string, string> = {};
  for (const decl of splitDeclarations(css)) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!prop || !value) continue;
    // Split the `background` shorthand so changing it never resets backgroundSize/animation tiles.
    if (prop === 'background') {
      style[/gradient\(|url\(/.test(value) ? 'backgroundImage' : 'backgroundColor'] = value;
    } else {
      style[toKey(prop)] = value;
    }
  }
  cache.set(css, style as CSSProperties);
  return style as CSSProperties;
}
