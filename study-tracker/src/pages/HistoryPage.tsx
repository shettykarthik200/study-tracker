import { useMemo, useState } from 'react'
import { Navbar } from '../components/Navbar'
import { StudyHistory } from '../components/StudyHistory'
import { TopicSummary } from '../components/TopicSummary'
import { useStudyEntries } from '../hooks/useStudyEntries'
import type { AnalyticsInterval } from '../utils/analytics'
import { getTodayDateKey } from '../utils/date'
import {
  filterEntriesByDateRange,
  getTopicSummary,
  isValidDateRange,
  type DateRangeFilter,
} from '../utils/topicSummary'

const summaryIntervals = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
] satisfies { label: string; value: AnalyticsInterval }[]

export function HistoryPage() {
  const { entries, error, loading } = useStudyEntries()
  const [range, setRange] = useState<DateRangeFilter>({
    startDate: '',
    endDate: getTodayDateKey(),
  })
  const [summaryInterval, setSummaryInterval] =
    useState<AnalyticsInterval>('daily')

  const filteredEntries = useMemo(
    () => filterEntriesByDateRange(entries, range),
    [entries, range],
  )
  const topicSummaries = useMemo(
    () => getTopicSummary(filteredEntries, summaryInterval),
    [filteredEntries, summaryInterval],
  )
  const dateRangeError =
    isValidDateRange(range) ? '' : 'Start date must be on or before end date.'

  const updateRange = (field: keyof DateRangeFilter, value: string) => {
    if (value && value > getTodayDateKey()) {
      return
    }

    setRange((currentRange) => ({
      ...currentRange,
      [field]: value,
    }))
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-700">
            Study history
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">
            Daily Entries and Topic Summary
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Review what you studied each day and combine topics across a custom
            date range.
          </p>
        </div>

        <section className="mb-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Start Date
              <input
                type="date"
                max={getTodayDateKey()}
                value={range.startDate}
                onChange={(event) =>
                  updateRange('startDate', event.target.value)
                }
                className="h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium text-slate-700">
              End Date
              <input
                type="date"
                max={getTodayDateKey()}
                value={range.endDate}
                onChange={(event) => updateRange('endDate', event.target.value)}
                className="h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                setRange({ startDate: '', endDate: getTodayDateKey() })
              }
              className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>

          {dateRangeError ? (
            <p className="mt-3 text-sm text-rose-600">{dateRangeError}</p>
          ) : null}
        </section>

        {loading ? (
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-600">Loading study history...</p>
          </section>
        ) : null}

        {error ? (
          <section className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error.message}
          </section>
        ) : null}

        {!loading && !error ? (
          <div className="grid gap-8">
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-slate-950">
                  Entries by Day
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredEntries.length} entries in this date range.
                </p>
              </div>
              <StudyHistory entries={filteredEntries} />
            </section>

            <section>
              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">
                    Combined Topics
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Consolidated topics for DSA, System Design, AI, and Tech
                    Revision across the selected date range.
                  </p>
                </div>

                <div
                  className="inline-flex rounded-md border border-slate-300 bg-white p-1"
                  aria-label="Topic summary interval"
                >
                  {summaryIntervals.map((interval) => {
                    const isSelected = summaryInterval === interval.value

                    return (
                      <button
                        key={interval.value}
                        type="button"
                        onClick={() => setSummaryInterval(interval.value)}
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

              <TopicSummary
                interval={summaryInterval}
                summaries={topicSummaries}
              />
            </section>
          </div>
        ) : null}
      </main>
    </div>
  )
}
