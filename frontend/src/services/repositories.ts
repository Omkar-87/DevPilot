import { apiRequest } from './api';

export type IndexStatus = 'PENDING' | 'INDEXING' | 'READY' | 'FAILED';

export interface RepositoryResponse {
  id: string;
  ghRepoId: number | null;
  owner: string;
  name: string;
  fullName: string;
  isPrivate: boolean;
  defaultBranch: string;
  language: string | null;
  htmlUrl: string;
  description: string | null;
  indexStatus: IndexStatus;
  indexedAt: string | null;
  chunkCount: number | null;
  filesTotal: number | null;
  filesProcessed: number | null;
  errorMessage: string | null;
  indexingFilesTotal: number | null;
  indexingFilesProcessed: number | null;
}

export interface RepositoryStatusResponse {
  repositoryId: string;
  indexStatus: IndexStatus;
  filesTotal: number | null;
  filesProcessed: number | null;
  chunkCount: number | null;
  indexedAt: string | null;
  errorMessage: string | null;
  indexingFilesTotal: number | null;
  indexingFilesProcessed: number | null;
}

export type RepositoryUiStatus = 'ready' | 'indexing' | 'new' | 'failed';

export interface RepositoryView extends Omit<RepositoryResponse, 'chunkCount' | 'filesTotal' | 'filesProcessed' | 'indexingFilesTotal' | 'indexingFilesProcessed'> {
  chunkCount: number;
  filesTotal: number;
  filesProcessed: number;
  indexingFilesTotal: number;
  indexingFilesProcessed: number;
  desc: string;
  lang: string;
  color: string;
  branch: string;
  vis: 'public' | 'private';
  status: RepositoryUiStatus;
  chunks: number;
  progress: number;
}

const LANGUAGE_COLORS: Record<string, string> = {
  Java: '#e8a05c',
  TypeScript: '#5b9cf0',
  JavaScript: '#e8c65c',
  Python: '#6bb6e8',
  Kotlin: '#c084fc',
  Shell: '#a3b8c2',
  Go: '#5cc9d5',
  Rust: '#e8936b',
};

export function toRepositoryView(repo: RepositoryResponse): RepositoryView {
  const filesTotal = repo.filesTotal ?? 0;
  const filesProcessed = repo.filesProcessed ?? 0;
  const chunkCount = repo.chunkCount ?? 0;
  const indexingFilesTotal = repo.indexingFilesTotal ?? 0;
  const indexingFilesProcessed = repo.indexingFilesProcessed ?? 0;
  const status = repo.indexStatus === 'READY' ? 'ready'
    : repo.indexStatus === 'INDEXING' ? 'indexing'
    : repo.indexStatus === 'FAILED' ? 'failed'
    : 'new';
  const progressTotal = status === 'indexing' ? indexingFilesTotal : filesTotal;
  const progressProcessed = status === 'indexing' ? indexingFilesProcessed : filesProcessed;
  const progress = progressTotal > 0
    ? Math.min(100, Math.round((progressProcessed / progressTotal) * 100))
    : status === 'ready' ? 100 : 0;

  return {
    ...repo,
    filesTotal,
    filesProcessed,
    chunkCount,
    indexingFilesTotal,
    indexingFilesProcessed,
    desc: repo.description?.trim() || 'No description provided.',
    lang: repo.language || 'Not specified',
    color: LANGUAGE_COLORS[repo.language || ''] || '#9fb4be',
    branch: repo.defaultBranch || '—',
    vis: repo.isPrivate ? 'private' : 'public',
    status,
    chunks: chunkCount,
    progress,
  };
}

export function withRepositoryStatus(
  repo: RepositoryResponse,
  status: RepositoryStatusResponse,
): RepositoryView {
  return toRepositoryView({
    ...repo,
    indexStatus: status.indexStatus,
    filesTotal: status.filesTotal,
    filesProcessed: status.filesProcessed,
    chunkCount: status.chunkCount,
    indexingFilesTotal: status.indexingFilesTotal,
    indexingFilesProcessed: status.indexingFilesProcessed,
    indexedAt: status.indexedAt,
    errorMessage: status.errorMessage,
  });
}

export function getRepositories(): Promise<RepositoryResponse[]> {
  return apiRequest<RepositoryResponse[]>('/api/repos');
}

export function syncRepositories(): Promise<RepositoryResponse[]> {
  return apiRequest<RepositoryResponse[]>('/api/repos/syncRepo', { method: 'POST' });
}

export function addPublicRepository(url: string): Promise<RepositoryResponse> {
  return apiRequest<RepositoryResponse>('/api/repos/public', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export function getRepository(id: string): Promise<RepositoryResponse> {
  return apiRequest<RepositoryResponse>(`/api/repos/${encodeURIComponent(id)}/repo`);
}

export function getRepositoryStatus(id: string): Promise<RepositoryStatusResponse> {
  return apiRequest<RepositoryStatusResponse>(`/api/repos/${encodeURIComponent(id)}/status`);
}

export function startRepositoryIndexing(id: string): Promise<RepositoryResponse> {
  return apiRequest<RepositoryResponse>(`/api/repos/${encodeURIComponent(id)}/index`, { method: 'POST' });
}
