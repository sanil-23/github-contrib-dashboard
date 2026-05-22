import { useEffect, useState } from 'react';
import { fetchUser, fetchContributions } from '../services/github';
import MetricCard from '../components/MetricCard';
import RepoCard from '../components/RepoCard';
import ContributionChart from '../components/ContributionChart';

interface UserData {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  public_repos: number;
  followers: number;
}

interface RepoData {
  repo: string;
  owner: string;
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  language: string | null;
}

export default function Dashboard() {
  const [user, setUser] = useState<UserData | null>(null);
  const [repos, setRepos] = useState<RepoData[]>([]);
  const [monthlyData, setMonthlyData] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('github_token');
    if (!token) {
      window.location.href = '/';
      return;
    }

    async function load() {
      try {
        const [userData, contribData] = await Promise.all([
          fetchUser(token!),
          fetchContributions(token!)
        ]);
        setUser(userData);
        setRepos(contribData.repos || []);
        setMonthlyData(contribData.monthlyData || {});
      } catch (e) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totals = repos.reduce((acc, r) => ({
    commits: acc.commits + r.commits,
    prs: acc.prs + r.prs,
    issues: acc.issues + r.issues,
    reviews: acc.reviews + r.reviews,
  }), { commits: 0, prs: 0, issues: 0, reviews: 0 });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400 text-lg">Loading your contributions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {user && (
          <div className="flex items-center gap-4 mb-8 bg-slate-800 rounded-xl p-5 border border-slate-700">
            <img src={user.avatar_url} alt="" className="w-14 h-14 rounded-full" />
            <div>
              <h1 className="text-xl font-bold text-white">{user.name || user.login}</h1>
              <p className="text-slate-400 text-sm">@{user.login} · {user.public_repos} repos · {user.followers} followers</p>
              {user.bio && <p className="text-slate-300 text-sm mt-1">{user.bio}</p>}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <MetricCard label="Total Commits" value={totals.commits} />
          <MetricCard label="Pull Requests" value={totals.prs} color="text-blue-400" />
          <MetricCard label="Issues Opened" value={totals.issues} color="text-yellow-400" />
          <MetricCard label="PRs Reviewed" value={totals.reviews} color="text-purple-400" />
        </div>

        <div className="mb-8">
          <ContributionChart data={monthlyData} />
        </div>

        <h2 className="text-white font-semibold text-lg mb-4">Repositories</h2>
        <div className="grid gap-4">
          {repos.map((r) => (
            <RepoCard key={`${r.owner}/${r.repo}`} repo={r} />
          ))}
        </div>
      </div>
    </div>
  );
}
