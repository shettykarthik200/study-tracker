import type { AnalyticsInterval } from '../utils/analytics'
import {
  topicGroupLabels,
  type TopicGroupKey,
  type TopicSummaryPeriod,
} from '../utils/topicSummary'

type TopicSummaryProps = {
  interval: AnalyticsInterval
  summaries: TopicSummaryPeriod[]
}

const groupKeys = Object.keys(topicGroupLabels) as TopicGroupKey[]

const intervalLabel = {
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
} satisfies Record<AnalyticsInterval, string>

export function TopicSummary({ interval, summaries }: TopicSummaryProps) {
  if (summaries.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-slate-300 bg-white p-6">
        <p className="text-sm text-slate-600">
          No topics found for the selected date range.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      {summaries.map((summary) => (
        <article
          key={summary.periodStart}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
              {intervalLabel[interval]} topics
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-950">
              {summary.label}
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {groupKeys.map((key) => (
              <div key={key} className="rounded-md border border-slate-100 p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-800">
                    {topicGroupLabels[key]}
                  </p>
                  <span className="text-xs text-slate-500">
                    {summary.topics[key].length}
                  </span>
                </div>

                {summary.topics[key].length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {summary.topics[key].map((topic) => (
                      <span
                        key={topic}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">No topics</p>
                )}
              </div>
            ))}
          </div>
        </article>
      ))}
    </section>
  )
}
