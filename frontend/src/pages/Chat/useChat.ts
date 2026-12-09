import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { answerFor, CITATIONS } from '../../data/citations';
import { findRepo } from '../../data/repositories';

interface Msg {
  id: number;
  role: 'user' | 'ai';
  text: string;
  cites?: string[];
}

const FIRST_Q = 'How does authentication work in this service?';
const SUGGESTIONS = [
  'How does authentication work?',
  'Explain the overall architecture',
  'List the REST endpoints',
  'Why would a request return 401?',
];

export function useChat() {
  const { id } = useParams();
  const repo = findRepo(id);

  const nextId = useRef(2);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    const a = answerFor(FIRST_Q);
    return [
      { id: 1, role: 'user', text: FIRST_Q },
      { id: 2, role: 'ai', text: a.text, cites: a.cites },
    ];
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState<string | null>('jwt');

  useEffect(() => () => clearTimeout(timer.current), []);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text || typing) return;
    setMsgs((m) => [...m, { id: ++nextId.current, role: 'user', text }]);
    setInput('');
    setTyping(true);
    // Simulated latency. Replace with the streaming chat endpoint.
    timer.current = setTimeout(() => {
      const a = answerFor(text);
      setMsgs((m) => [...m, { id: ++nextId.current, role: 'ai', text: a.text, cites: a.cites }]);
      setTyping(false);
      if (a.cites.length) setActive(a.cites[0]);
    }, 1100);
  };

  const pick = (k: string) => () => setActive(k);
  const lastAi = [...msgs].reverse().find((m) => m.role === 'ai');

  const msgsRev = [...msgs].reverse().map((m) => {
    const cites = (m.cites ?? []).map((k) => {
      const on = k === active;
      return {
        label: `${CITATIONS[k].file}:${CITATIONS[k].start}`,
        pick: pick(k),
        pressed: on ? 'true' : 'false',
        bg: on ? 'rgba(20,184,200,.20)' : 'rgba(255,255,255,.04)',
        fg: on ? '#5eead4' : '#c5d6dd',
        bd: on ? 'rgba(94,234,212,.55)' : 'rgba(255,255,255,.14)',
      };
    });
    return {
      isUser: m.role === 'user',
      isAi: m.role === 'ai',
      text: m.text,
      cites,
      hasCites: cites.length > 0,
      noCites: m.role === 'ai' && cites.length === 0,
    };
  });

  const a = active ? CITATIONS[active] : null;
  const others = (lastAi?.cites ?? [])
    .filter((k) => k !== active)
    .map((k) => ({ label: `${CITATIONS[k].file}:${CITATIONS[k].start}`, pick: pick(k) }));
  const cantSend = typing || input.trim() === '';

  return {
    repo,
    msgsRev, typing, input,
    empty: msgs.length === 0 && !typing,
    suggestions: SUGGESTIONS.map((q) => ({ label: q, pick: () => ask(q) })),
    hasActive: !!a,
    noActive: !a,
    aPath: a?.path ?? '',
    aRange: a ? `${a.start}–${a.start + a.lines.length - 1}` : '',
    aLines: a ? a.lines.map((code, i) => ({ n: String(a.start + i), code: code === '' ? ' ' : code })) : [],
    others,
    hasOthers: others.length > 0,
    cantSend,
    sendOpacity: cantSend ? '.5' : '1',
    onInput: (e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value),
    onSubmit: (e: React.FormEvent) => { e.preventDefault(); ask(input); },
    clear: () => {
      clearTimeout(timer.current);
      setMsgs([]);
      setTyping(false);
      setActive(null);
      setInput('');
    },
  };
}
