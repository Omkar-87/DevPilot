import { AUTHENTICATION_REQUIRED_EVENT, ApiError, csrfTokenFromCookie } from './api';

export interface ChatSource {
  filePath: string;
  startLine: number;
  endLine: number;
  language: string;
  url: string;
}

export async function streamRepositoryAnswer(
  repositoryId: string,
  question: string,
  onToken: (token: string) => void,
  onSources: (sources: ChatSource[]) => void,
  signal?: AbortSignal,
): Promise<void> {
  const headers = new Headers({
    Accept: 'text/event-stream',
    'Content-Type': 'application/json',
  });
  const csrfToken = csrfTokenFromCookie();
  if (csrfToken) headers.set('X-XSRF-TOKEN', csrfToken);

  let response: Response;
  try {
    response = await fetch('/api/chat/ask/stream', {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({ repositoryId, question }),
      signal,
    });
  } catch (reason) {
    if (signal?.aborted) return;
    throw reason;
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(AUTHENTICATION_REQUIRED_EVENT));
    }
    throw new ApiError(body || `Chat request failed (${response.status}).`, response.status, body);
  }
  if (!response.body) throw new ApiError('The server did not open a chat stream.', 502, null);

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let eventName = 'message';
  let dataLines: string[] = [];
  const dataFieldValue = (line: string) => {
    const value = line.slice(5);
    // SSE permits one framing space after the colon; preserve all answer whitespace after it.
    return value.startsWith(' ') ? value.slice(1) : value;
  };
  const dispatch = () => {
    // Multiple data fields in one event represent one value separated by literal newlines.
    const data = dataLines.join('\n');
    if (!data) {
      eventName = 'message';
      dataLines = [];
      return;
    }
    if (eventName === 'token') {
      try {
        const payload: unknown = JSON.parse(data);
        if (payload && typeof payload === 'object' && !Array.isArray(payload) &&
            typeof (payload as { text?: unknown }).text === 'string') {
          onToken((payload as { text: string }).text);
        } else {
          // Older servers send the token itself as plain text instead of a JSON object.
          onToken(data);
        }
      } catch {
        // Keep raw text streams working during deployments where frontend/backend versions differ.
        onToken(data);
      }
    } else if (eventName === 'message') onToken(data);
    else if (eventName === 'sources') {
      try { onSources(JSON.parse(data) as ChatSource[]); }
      catch { throw new ApiError('The server returned invalid citation data.', 502, data); }
    } else if (eventName === 'error') {
      throw new ApiError(data, 500, data);
    }
    eventName = 'message';
    dataLines = [];
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line) dispatch();
        else if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(dataFieldValue(line));
      }
      if (done) break;
    }
    if (buffer) {
      if (buffer.startsWith('event:')) eventName = buffer.slice(6).trim();
      else if (buffer.startsWith('data:')) dataLines.push(dataFieldValue(buffer));
    }
    dispatch();
  } finally {
    reader.releaseLock();
  }
}
