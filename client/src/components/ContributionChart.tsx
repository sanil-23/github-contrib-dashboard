import { WeeklyStats } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
interface Props { data: WeeklyStats[]; repoName: string; }
export default function ContributionChart({ data, repoName }: Props) {
  const chartData = data.map(w => ({
    week: new Date(w.week * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    additions: w.additions, deletions: w.deletions, commits: w.commits,
  }));
  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-xl font-semibold mb-4">{repoName} — Weekly Contributions</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="week" stroke="#9CA3AF" fontSize={12} />
          <YAxis stroke="#9CA3AF" fontSize={12} />
          <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} labelStyle={{ color: '#F9FAFB' }} />
          <Legend />
          <Bar dataKey="additions" fill="#22C55E" name="Additions" radius={[4,4,0,0]} />
          <Bar dataKey="deletions" fill="#EF4444" name="Deletions" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
