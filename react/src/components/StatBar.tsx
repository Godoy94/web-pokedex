import { MAX_STAT, statLabel } from '../lib/labels'

export function StatBar({ name, value }: { name: string; value: number }) {
  const label = statLabel(name)
  const color = value >= 90 ? 'bg-emerald-500' : value >= 60 ? 'bg-amber-400' : 'bg-red-400'
  return (
    <li className="grid grid-cols-[110px_40px_1fr] items-center gap-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-semibold">{value}</span>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={MAX_STAT}
        className="h-2.5 overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full rounded-full ${color}`} style={{ width: `${(value / MAX_STAT) * 100}%` }} />
      </div>
    </li>
  )
}
