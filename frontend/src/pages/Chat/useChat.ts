import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getErrorMessage } from '../../services/api';
import { streamRepositoryAnswer, type ChatSource } from '../../services/chat';
import { getRepository, toRepositoryView, type RepositoryView } from '../../services/repositories';

interface Msg {
  id: number;
  role: 'user' | 'ai';
  text: string;
  sources: ChatSource[];
}

const SUGGESTIONS = [
  'How does authentication work?',
  'Explain the overall architecture',
  'List the REST endpoints',
  'Why would a request return 401?',
];

function emptyRepository(id = ''): RepositoryView {
  return {
    id, ghRepoId: null, owner: '', name: 'repository', fullName: '', isPrivate: false,
    defaultBranch: '', language: null, htmlUrl: '', description: null, indexStatus: 'PENDING',
    indexedAt: null, chunkCount: 0, filesTotal: 0, filesProcessed: 0, errorMessage: null,
    indexingFilesTotal: 0, indexingFilesProcessed: 0, desc: '', lang: 'Not specified',
    color: '#9fb4be', branch: '—', vis: 'private', status: 'new', chunks: 0, progress: 0,
  };
}

function citationLabel(source: ChatSource): string {
  return `${source.filePath}:${source.startLine}`;
}

export function useChat() {
  const { id } = useParams();
  const repositoryId = id || '';
  const [repo, setRepo] = useState<RepositoryView>(() => emptyRepository(repositoryId));
  const [repoError, setRepoError] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const nextId = useRef(0);
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setRepo(emptyRepository(repositoryId));
    setRepoError('');
    if (!repositoryId) {
      setRepoError('Repository ID is missing.');
      return () => controller.abort();
    }
    getRepository(repositoryId)
      .then((response) => {
        if (!controller.signal.aborted) setRepo(toRepositoryView(response));
      })
      .catch((reason) => {
        if (!controller.signal.aborted) setRepoError(getErrorMessage(reason, 'Could not load this repository.'));
      });
    return () => controller.abort();
  }, [repositoryId]);

  useEffect(() => () => abortController.current?.abort(), []);

  const ask = useCallback(async (question: string) => {
    const text = question.trim();
    if (!text || typing || !repositoryId) return;
    setInput('');
    setError('');
    setTyping(true);
    const userId = ++nextId.current;
    setMessages((current) => [...current, { id: userId, role: 'user', text, sources: [] }]);
    const assistantId = ++nextId.current;
    setMessages((current) => [...current, { id: assistantId, role: 'ai', text: '', sources: [] }]);
    const controller = new AbortController();
    abortController.current = controller;

    try {
      await streamRepositoryAnswer(
        repositoryId,
        text,
        (token) => setMessages((current) => current.map((message) => message.id === assistantId
          ? { ...message, text: message.text + token }
          : message)),
        (sources) => {
          setMessages((current) => current.map((message) => message.id === assistantId
            ? { ...message, sources }
            : message));
          if (sources.length) setActiveKey(`${assistantId}:0`);
        },
        controller.signal,
      );
    } catch (reason) {
      if (!controller.signal.aborted) setError(getErrorMessage(reason, 'Could not get an answer from the repository.'));
    } finally {
      if (abortController.current === controller) {
        abortController.current = null;
        setTyping(false);
      }
    }
  }, [repositoryId, typing]);

  const pick = (key: string) => () => setActiveKey(key);
  const lastAi = [...messages].reverse().find((message) => message.role === 'ai');
  const messagesView = useMemo(() => [...messages].reverse().map((message) => {
    const cites = message.sources.map((source, index) => {
      const key = `${message.id}:${index}`;
      const selected = key === activeKey;
      return {
        label: citationLabel(source),
        pick: pick(key),
        pressed: selected ? 'true' : 'false',
        bg: selected ? 'rgba(20,184,200,.20)' : 'rgba(255,255,255,.04)',
        fg: selected ? '#5eead4' : '#c5d6dd',
        bd: selected ? 'rgba(94,234,212,.55)' : 'rgba(255,255,255,.14)',
      };
    });
    return { isUser: message.role === 'user', isAi: message.role === 'ai', text: message.text, cites, hasCites: cites.length > 0, noCites: message.role === 'ai' && cites.length === 0 };
  }), [messages, activeKey]);

  const allSources = messages.flatMap((message) => message.sources.map((source, index) => ({
    key: `${message.id}:${index}`, source,
  })));
  const active = allSources.find((item) => item.key === activeKey)?.source || null;
  const others = (lastAi?.sources || [])
    .map((source, index) => ({ key: `${lastAi?.id}:${index}`, source }))
    .filter((item) => item.key !== activeKey)
    .map((item) => ({ label: citationLabel(item.source), pick: pick(item.key) }));
  const cantSend = typing || input.trim() === '' || !repositoryId;

  return {
    repo,
    repoError,
    error,
    msgsRev: messagesView,
    typing,
    input,
    empty: messages.length === 0 && !typing,
    suggestions: SUGGESTIONS.map((label) => ({ label, pick: () => void ask(label) })),
    hasActive: !!active,
    noActive: !active,
    aPath: active?.filePath ?? '',
    aRange: active ? `${active.startLine}–${active.endLine}` : '',
    aLanguage: active?.language ?? '',
    aUrl: active?.url ?? '',
    others,
    hasOthers: others.length > 0,
    cantSend,
    sendOpacity: cantSend ? '.5' : '1',
    onInput: (event: React.ChangeEvent<HTMLInputElement>) => setInput(event.target.value),
    onSubmit: (event: React.FormEvent) => { event.preventDefault(); void ask(input); },
    clear: () => {
      abortController.current?.abort();
      abortController.current = null;
      setMessages([]);
      setTyping(false);
      setError('');
      setActiveKey(null);
      setInput('');
    },
  };
}
