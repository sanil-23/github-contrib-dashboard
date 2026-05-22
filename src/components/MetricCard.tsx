interface Props {
  label: string;
  value: number;
  color?: string;
}

export default function MetricCard({ label, value, color = 'text-emerald-400' }: Props) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value.toLocaleString()}</p>
    </div>
  );
}
