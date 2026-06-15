import { STUDY_GOALS } from '../types/studyEntry'
import type { DashboardStats } from '../utils/studyStats'
import { ProgressBar } from './ProgressBar'

type DashboardCardsProps = {
  stats: DashboardStats
}

const formatHours = (hours: number) =>
  new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 1,
  }).format(hours)

export function DashboardCards({ stats }: DashboardCardsProps) {
  const summaryCards = [
    {
      label: 'Total Study Days',
      value: stats.totalStudyDays,
      helper: 'days logged',
    },
    {
      label: 'Current Study Streak',
      value: stats.currentStudyStreak,
      helper: 'consecutive days',
    },
    {
      label: 'Total Study Hours',
      value: formatHours(stats.totalStudyHours),
      helper: 'hours recorded',
    },
    {
      label: 'DSA Problems Solved',
      value: stats.totalDsaProblems,
      helper: `goal ${STUDY_GOALS.dsaProblems}`,
    },
  ]

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <article
            key={card.label}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-950">
              {card.value}
            </p>
            <p className="mt-1 text-sm text-slate-500">{card.helper}</p>
          </article>
        ))}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-950">
            Goal Tracking
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Progress toward the six month preparation targets.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <ProgressBar
            label="DSA Progress"
            value={stats.totalDsaProblems}
            goal={STUDY_GOALS.dsaProblems}
            percent={stats.dsaProgressPercent}
          />
          <ProgressBar
            label="System Design Progress"
            value={stats.systemDesignTopics}
            goal={STUDY_GOALS.systemDesignTopics}
            percent={stats.systemDesignProgressPercent}
          />
          <ProgressBar
            label="AI Progress"
            value={stats.aiTopics}
            goal={STUDY_GOALS.aiTopics}
            percent={stats.aiProgressPercent}
          />
          <ProgressBar
            label="Tech Revision Progress"
            value={stats.techTopics}
            goal={STUDY_GOALS.techTopics}
            percent={stats.techProgressPercent}
          />
        </div>
      </section>
    </div>
  )
}
