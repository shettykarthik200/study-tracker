import type { StudyEntry } from '../types/studyEntry'
import { toDateLabel } from '../utils/date'

type StudyHistoryProps = {
  entries: StudyEntry[]
}

const TopicList = ({ topics }: { topics: string[] }) => {
  if (topics.length === 0) {
    return <span className="text-slate-400">None</span>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {topics.map((topic) => (
        <span
          key={topic}
          className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
        >
          {topic}
        </span>
      ))}
    </div>
  )
}

export function StudyHistory({ entries }: StudyHistoryProps) {
  if (entries.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-slate-300 bg-white p-6">
        <p className="text-sm text-slate-600">
          No entries found for the selected date range.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      {entries.map((entry) => (
        <article
          key={entry.id}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                {toDateLabel(entry.date)}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {entry.totalHours} hours studied
              </p>
            </div>
            <div className="rounded-md bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-800">
              {entry.dsaProblems} DSA problems
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">DSA</p>
              <TopicList topics={entry.dsaTopics} />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">
                System Design
              </p>
              <TopicList topics={entry.systemDesignTopics} />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">AI</p>
              <TopicList topics={entry.aiTopics} />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Tech Revision
              </p>
              <TopicList topics={entry.techTopics} />
            </div>
          </div>

          {entry.notes ? (
            <div className="mt-4 rounded-md bg-slate-50 p-3">
              <p className="text-sm leading-6 text-slate-700">{entry.notes}</p>
            </div>
          ) : null}
        </article>
      ))}
    </section>
  )
}
