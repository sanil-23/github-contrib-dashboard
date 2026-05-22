interface RepoData {
  repo: string;
  owner: string;
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  language: string | null;
}

export default function RepoCard({ repo }: { repo: RepoData }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-white font-semibold">{repo.repo}</h3>
        {repo.language && (
          <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{repo.language}</span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-3 text-sm">
        <div><span className="text-emerald-400 font-bold">{repo.commits}</span> <span className="text-slate-400">commits</span></div>
        <div><span className="text-blue-400 font-bold">{repo.prs}</span> <span className="text-slate-400">PRs</span></div>
        <div><span className="text-yellow-400 font-bold">{repo.issues}</span> <span className="text-slate-400">issues</span></div>
        <div><span className="text-purple-400 font-bold">{repo.reviews}</span> <span className="text-slate-400">reviews</span></div>
      </div>
    </div>
  );
}
