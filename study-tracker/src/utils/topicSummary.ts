import type { AnalyticsInterval } from './analytics'
import type { StudyEntry } from '../types/studyEntry'
import { toShortDateLabel } from './date'

export type TopicGroupKey =
  | 'dsaTopics'
  | 'systemDesignTopics'
  | 'aiTopics'
  | 'techTopics'

export type TopicSummaryPeriod = {
  periodStart: string
  label: string
  topics: Record<TopicGroupKey, string[]>
}

export type DateRangeFilter = {
  startDate: string
  endDate: string
}

export const topicGroupLabels = {
  dsaTopics: 'DSA',
  systemDesignTopics: 'System Design',
  aiTopics: 'AI',
  techTopics: 'Tech Revision',
} satisfies Record<TopicGroupKey, string>

const topicGroupKeys = Object.keys(topicGroupLabels) as TopicGroupKey[]

const toDateKey = (date: Date) => date.toISOString().slice(0, 10)

const getWeekStart = (dateKey: string) => {
  const date = new Date(`${dateKey}T00:00:00`)
  const day = date.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + mondayOffset)
  return toDateKey(date)
}

const getMonthStart = (dateKey: string) => `${dateKey.slice(0, 7)}-01`

const getPeriodStart = (dateKey: string, interval: AnalyticsInterval) => {
  if (interval === 'daily') {
    return dateKey
  }

  if (interval === 'monthly') {
    return getMonthStart(dateKey)
  }

  return getWeekStart(dateKey)
}

const getPeriodLabel = (periodStart: string, interval: AnalyticsInterval) => {
  if (interval === 'daily') {
    return toShortDateLabel(periodStart)
  }

  if (interval === 'monthly') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${periodStart}T00:00:00`))
  }

  return `Week of ${toShortDateLabel(periodStart)}`
}

const emptyTopicGroups = (): Record<TopicGroupKey, string[]> => ({
  dsaTopics: [],
  systemDesignTopics: [],
  aiTopics: [],
  techTopics: [],
})

const uniqueTopics = (topics: string[]) => [...new Set(topics)]

export const filterEntriesByDateRange = (
  entries: StudyEntry[],
  range: DateRangeFilter,
) =>
  entries.filter((entry) => {
    const afterStart = range.startDate ? entry.date >= range.startDate : true
    const beforeEnd = range.endDate ? entry.date <= range.endDate : true
    return afterStart && beforeEnd
  })

export const isValidDateRange = (range: DateRangeFilter) =>
  !range.startDate ||
  !range.endDate ||
  range.startDate <= range.endDate

export const getTopicSummary = (
  entries: StudyEntry[],
  interval: AnalyticsInterval,
): TopicSummaryPeriod[] => {
  const periodMap = new Map<string, TopicSummaryPeriod>()

  entries.forEach((entry) => {
    const periodStart = getPeriodStart(entry.date, interval)
    const currentPeriod = periodMap.get(periodStart) ?? {
      periodStart,
      label: getPeriodLabel(periodStart, interval),
      topics: emptyTopicGroups(),
    }

    topicGroupKeys.forEach((key) => {
      currentPeriod.topics[key].push(
        ...entry[key].map((topic) => topic.trim()).filter(Boolean),
      )
    })

    periodMap.set(periodStart, currentPeriod)
  })

  return [...periodMap.values()]
    .map((period) => ({
      ...period,
      topics: {
        dsaTopics: uniqueTopics(period.topics.dsaTopics),
        systemDesignTopics: uniqueTopics(period.topics.systemDesignTopics),
        aiTopics: uniqueTopics(period.topics.aiTopics),
        techTopics: uniqueTopics(period.topics.techTopics),
      },
    }))
    .sort((first, second) => second.periodStart.localeCompare(first.periodStart))
}
