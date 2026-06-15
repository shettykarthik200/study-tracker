type ProgressBarProps = {
  label: string
  value: number
  goal: number
  percent: number
}

export function ProgressBar({ label, value, goal, percent }: ProgressBarProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-slate-800">{label}</span>
        <span className="shrink-0 text-slate-500">
          {value} / {goal}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-cyan-600 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">{percent}% complete</p>
    </div>
  )
}
