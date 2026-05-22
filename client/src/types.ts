export interface GitHubUser {
  login: string; avatar_url: string; name: string;
  public_repos: number; followers: number; following: number;
}
export interface Repo {
  id: number; name: string; full_name: string; description: string | null;
  html_url: string; stargazers_count: number; forks_count: number;
  language: string | null; contributions?: number;
}
export interface WeeklyStats {
  additions: number; deletions: number; commits: number; week: number;
}
export interface GitHubEvent {
  id: string; type: string; repo: { name: string };
  created_at: string; payload: any;
}
