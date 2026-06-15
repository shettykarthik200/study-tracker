import { useState } from 'react'
import { Navbar } from '../components/Navbar'
import { DashboardCards } from '../components/DashboardCards'
import { DsaProgressChart } from '../components/DsaProgressChart'
import { StudyEntryForm } from '../components/StudyEntryForm'
import { WeeklyHoursChart } from '../components/WeeklyHoursChart'
import { useStudyEntries } from '../hooks/useStudyEntries'
import { getStudyAnalyticsData } from '../utils/analytics'
import type { AnalyticsInterval } from '../utils/analytics'
import { calculateDashboardStats } from '../utils/studyStats'

const analyticsIntervals = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
] satisfies { label: string; value: AnalyticsInterval }[]

export function DashboardPage() {
  const [analyticsInterval, setAnalyticsInterval] =
    useState<AnalyticsInterval>('weekly')
  const { entries, error, loading } = useStudyEntries()
  const stats = calculateDashboardStats(entries)
  const analyticsData = getStudyAnalyticsData(entries, analyticsInterval)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-700">
            Daily interview preparation
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">
            Dashboard
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Track consistency, total effort, and goal progress across DSA,
            system design, AI, and tech revision.
          </p>
        </div>

        {loading ? (
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-600">Loading study progress...</p>
          </section>
        ) : null}

        {error ? (
          <section className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error.message}
          </section>
        ) : null}

        {!loading && !error ? (
          <>
            <DashboardCards stats={stats} />

            <div className="mt-6">
              <StudyEntryForm />
            </div>

            <section className="mt-6">
              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">
                    Analytics
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Trends from your saved study entries.
                  </p>
                </div>

                <div
                  className="inline-flex rounded-md border border-slate-300 bg-white p-1"
                  aria-label="Analytics interval"
                >
                  {analyticsIntervals.map((interval) => {
                    const isSelected = analyticsInterval === interval.value

                    return (
                      <button
                        key={interval.value}
                        type="button"
                        onClick={() => setAnalyticsInterval(interval.value)}
                        className={`h-9 rounded px-3 text-sm font-medium transition ${
                          isSelected
                            ? 'bg-slate-950 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {interval.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {analyticsData.length > 0 ? (
                <div className="grid gap-6 xl:grid-cols-2">
                  <WeeklyHoursChart
                    data={analyticsData}
                    interval={analyticsInterval}
                  />
                  <DsaProgressChart
                    data={analyticsData}
                    interval={analyticsInterval}
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6">
                  <p className="text-sm text-slate-600">
                    Add at least one study entry to see analytics.
                  </p>
                </div>
              )}
            </section>

            {entries.length === 0 ? (
              <section className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-6">
                <h3 className="text-base font-semibold text-slate-950">
                  No study entries yet
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Add the daily progress form next to start filling this
                  dashboard with your preparation data.
                </p>
              </section>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  )
}
