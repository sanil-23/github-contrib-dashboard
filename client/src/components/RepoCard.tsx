import { Repo } from '../types';
interface Props { repo: Repo; onClick: (repo: Repo) => void; }
export default function RepoCard({ repo, onClick }: Props) {
  return (
    <div onClick={() => onClick(repo)} className="bg-gray-800 rounded-xl p-5 cursor-pointer hover:bg-gray-750 hover:ring-1 hover:ring-blue-500 transition-all border border-gray-700">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-lg truncate">{repo.name}</h3>
        <div className="flex items-center gap-1 text-yellow-400 text-sm shrink-0"><span>★</span><span>{repo.stargazers_count}</span></div>
      </div>
      <p className="text-gray-400 text-sm mb-4 line-clamp-2">{repo.description || 'No description'}</p>
      <div className="flex items-center gap-4 text-sm text-gray-500">
        {repo.language && <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-400 inline-block"></span>{repo.language}</span>}
        <span className="flex items-center gap-1">⑂ {repo.forks_count}</span>
        {repo.contributions !== undefined && <span className="text-green-400">{repo.contributions} commits</span>}
      </div>
    </div>
  );
}
