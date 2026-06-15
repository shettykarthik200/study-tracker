import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AnalyticsInterval, StudyAnalyticsData } from '../utils/analytics'

type DsaProgressChartProps = {
  data: StudyAnalyticsData[]
  interval: AnalyticsInterval
}

const intervalLabel = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
} satisfies Record<AnalyticsInterval, string>

export function DsaProgressChart({ data, interval }: DsaProgressChartProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-950">
          {intervalLabel[interval]} DSA Problems
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Problems solved grouped by {interval}.
        </p>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: -20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="dsaProblems"
              name="Problems"
              stroke="#0f172a"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
