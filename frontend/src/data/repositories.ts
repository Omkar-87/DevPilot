export type RepoStatus = 'ready' | 'indexing' | 'new' | 'failed';
export type Visibility = 'public' | 'private';

export interface Repo {
  id: number;
  owner: string;
  name: string;
  desc: string;
  lang: string;
  color: string;
  branch: string;
  vis: Visibility;
  status: RepoStatus;
  chunks: number;
  /** 0-100, only meaningful while indexing or after a failure */
  progress: number;
}

/** Sample data. Replace with the Spring Boot API (GET /api/repositories) when wiring the backend. */
export const REPOS: Repo[] = [
  { id: 1, owner: 'acme', name: 'payments-api', desc: 'Payment processing service with REST API', lang: 'Java', color: '#e8a05c', branch: 'main', vis: 'private', status: 'ready', chunks: 1284, progress: 100 },
  { id: 2, owner: 'acme', name: 'web-dashboard', desc: 'Admin dashboard built with React', lang: 'TypeScript', color: '#5b9cf0', branch: 'main', vis: 'public', status: 'ready', chunks: 942, progress: 100 },
  { id: 3, owner: 'alex-dev', name: 'ml-pipeline', desc: 'Training and feature pipelines', lang: 'Python', color: '#6bb6e8', branch: 'develop', vis: 'private', status: 'indexing', chunks: 0, progress: 42 },
  { id: 4, owner: 'acme', name: 'auth-service', desc: 'Token issuing and session management', lang: 'Java', color: '#e8a05c', branch: 'main', vis: 'private', status: 'ready', chunks: 611, progress: 100 },
  { id: 5, owner: 'alex-dev', name: 'mobile-app', desc: 'Cross-platform mobile client', lang: 'Kotlin', color: '#c084fc', branch: 'main', vis: 'public', status: 'new', chunks: 0, progress: 0 },
  { id: 6, owner: 'acme', name: 'infra-scripts', desc: 'Deployment and provisioning scripts', lang: 'Shell', color: '#a3b8c2', branch: 'main', vis: 'private', status: 'failed', chunks: 0, progress: 63 },
  { id: 7, owner: 'acme', name: 'design-system', desc: 'Shared UI components and tokens', lang: 'TypeScript', color: '#5b9cf0', branch: 'main', vis: 'public', status: 'ready', chunks: 377, progress: 100 },
];

export const findRepo = (id: string | undefined): Repo =>
  REPOS.find((r) => String(r.id) === id) ?? REPOS[0];
