import { apiRequest } from './api';

export interface UserResponse {
  id: string;
  githubId: number;
  gitHubusername: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export function getCurrentUser(): Promise<UserResponse> {
  return apiRequest<UserResponse>('/api/auth/me');
}

export function logout(): Promise<void> {
  return apiRequest<void>('/api/auth/logout', { method: 'POST' });
}

export function startGitHubLogin(): void {
  window.location.assign('/oauth2/authorization/github');
}
