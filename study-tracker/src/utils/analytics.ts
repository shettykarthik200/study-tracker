import type { StudyEntry } from '../types/studyEntry'

export type AnalyticsInterval = 'daily' | 'weekly' | 'monthly'

export type StudyAnalyticsData = {
  periodStart: string
  label: string
  totalHours: number
  dsaProblems: number
}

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

const formatDailyLabel = (dateKey: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${dateKey}T00:00:00`))

const formatWeekLabel = (weekStart: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${weekStart}T00:00:00`))

const formatMonthLabel = (monthStart: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${monthStart}T00:00:00`))

const formatPeriodLabel = (
  periodStart: string,
  interval: AnalyticsInterval,
) => {
  if (interval === 'daily') {
    return formatDailyLabel(periodStart)
  }

  if (interval === 'monthly') {
    return formatMonthLabel(periodStart)
  }

  return formatWeekLabel(periodStart)
}

export const getStudyAnalyticsData = (
  entries: StudyEntry[],
  interval: AnalyticsInterval,
): StudyAnalyticsData[] => {
  const periodMap = new Map<string, StudyAnalyticsData>()

  entries.forEach((entry) => {
    const periodStart = getPeriodStart(entry.date, interval)
    const currentPeriod = periodMap.get(periodStart) ?? {
      periodStart,
      label: formatPeriodLabel(periodStart, interval),
      totalHours: 0,
      dsaProblems: 0,
    }

    periodMap.set(periodStart, {
      ...currentPeriod,
      totalHours: currentPeriod.totalHours + entry.totalHours,
      dsaProblems: currentPeriod.dsaProblems + entry.dsaProblems,
    })
  })

  return [...periodMap.values()].sort((first, second) =>
    first.periodStart.localeCompare(second.periodStart),
  )
}
