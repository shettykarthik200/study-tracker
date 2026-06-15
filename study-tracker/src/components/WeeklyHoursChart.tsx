import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AnalyticsInterval, StudyAnalyticsData } from '../utils/analytics'

type WeeklyHoursChartProps = {
  data: StudyAnalyticsData[]
  interval: AnalyticsInterval
}

const intervalLabel = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
} satisfies Record<AnalyticsInterval, string>

export function WeeklyHoursChart({ data, interval }: WeeklyHoursChartProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-950">
          {intervalLabel[interval]} Study Hours
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Total hours grouped by {interval}.
        </p>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar dataKey="totalHours" name="Hours" fill="#0891b2" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
