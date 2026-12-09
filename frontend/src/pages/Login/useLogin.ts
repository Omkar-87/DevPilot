import { useMemo, useState } from 'react';

const COLORS = ['#5eead4', '#a5b4fc', '#14b8c8', '#f9a8d4'];

export function useLogin() {
  const [err, setErr] = useState(false);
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
  return {
    dots,
    err,
    btnLabel: err ? 'Try again with GitHub' : 'Continue with GitHub',
    errLabel: err ? 'Hide error state' : 'Preview error state',
    toggleErr: () => setErr((e) => !e),
  };
}
