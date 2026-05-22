import { GitHubUser, Repo, WeeklyStats, GitHubEvent } from './types';
const BASE = 'http://localhost:4000';
async function fetchWithCreds<T>(url: string): Promise<T> {
  const res = await fetch(`${BASE}${url}`, { credentials: 'include' });
  if (!res.ok) { if (res.status === 401) throw new Error('Not authenticated'); throw new Error(`API error: ${res.statusText}`); }
  return res.json();
}
export function getAuthUrl(): string { return `${BASE}/auth/github/login`; }
export function getUser(): Promise<GitHubUser> { return fetchWithCreds<GitHubUser>('/api/user'); }
export function getRepos(): Promise<Repo[]> { return fetchWithCreds<Repo[]>('/api/repos'); }
export function getContributions(owner: string, repo: string): Promise<WeeklyStats[]> { return fetchWithCreds<WeeklyStats[]>(`/api/contributions/${owner}/${repo}`); }
export function getEvents(): Promise<GitHubEvent[]> { return fetchWithCreds<GitHubEvent[]>('/api/events'); }
