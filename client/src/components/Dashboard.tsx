import { useState, useEffect } from 'react';
import { GitHubUser, Repo, WeeklyStats, GitHubEvent } from '../types';
import { getRepos, getContributions, getEvents } from '../api';
import RepoCard from './RepoCard';
import ContributionChart from './ContributionChart';
import LoadingSpinner from './LoadingSpinner';
interface Props { user: GitHubUser; onLogout: () => void; }
export default function Dashboard({ user, onLogout }: Props) {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [events, setEvents] = useState<GitHubEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);
  const [contribData, setContribData] = useState<WeeklyStats[]>([]);
  const [contribLoading, setContribLoading] = useState(false);
  useEffect(() => {
    Promise.all([getRepos(), getEvents()]).then(([reposData, eventsData]) => { setRepos(reposData); setEvents(eventsData); }).catch(console.error).finally(() => setLoading(false));
  }, []);
  const handleRepoClick = async (repo: Repo) => {
    setSelectedRepo(repo); setContribLoading(true);
    try { const [owner, name] = repo.full_name.split('/'); const data = await getContributions(owner, name); setContribData(data); }
    catch { setContribData([]); } finally { setContribLoading(false); }
  };
  if (loading) return <LoadingSpinner />;
  const totalContributions = repos.reduce((sum, r) => sum + (r.contributions || 0), 0);
  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">Contribution Dashboard</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3"><img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full" /><span className="font-medium">{user.name || user.login}</span></div>
            <button onClick={onLogout} className="text-sm text-gray-400 hover:text-white transition-colors">Logout</button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700"><p className="text-gray-400 text-sm">Repositories</p><p className="text-3xl font-bold mt-1">{repos.length}</p></div>
          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700"><p className="text-gray-400 text-sm">Total Contributions</p><p className="text-3xl font-bold mt-1 text-green-400">{totalContributions}</p></div>
          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700"><p className="text-gray-400 text-sm">Followers</p><p className="text-3xl font-bold mt-1">{user.followers}</p></div>
          <div className="bg-gray-800 rounded-xl p-5 border border-gray-700"><p className="text-gray-400 text-sm">Following</p><p className="text-3xl font-bold mt-1">{user.following}</p></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><h2 className="text-lg font-semibold mb-4">Your Repositories</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{repos.map(repo => <RepoCard key={repo.id} repo={repo} onClick={handleRepoClick} />)}</div></div>
          <div><h2 className="text-lg font-semibold mb-4">Recent Activity</h2><div className="space-y-3">{events.slice(0, 20).map(event => (<div key={event.id} className="bg-gray-800 rounded-lg p-3 border border-gray-700 text-sm"><span className="text-blue-400">{event.type.replace('Event', '')}</span><span className="text-gray-400"> on </span><span className="text-gray-200">{event.repo.name}</span><p className="text-gray-500 text-xs mt-1">{new Date(event.created_at).toLocaleDateString()}</p></div>))}</div></div>
        </div>
        {selectedRepo && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedRepo(null)}>
            <div className="bg-gray-900 rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{selectedRepo.full_name}</h2><button onClick={() => setSelectedRepo(null)} className="text-gray-400 hover:text-white text-2xl">&times;</button></div>
              {contribLoading ? <div className="flex justify-center py-12"><LoadingSpinner /></div> : contribData.length > 0 ? <ContributionChart data={contribData} repoName={selectedRepo.name} /> : <p className="text-gray-400 text-center py-8">No contribution data available for this repo.</p>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
