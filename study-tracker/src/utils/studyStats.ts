import { STUDY_GOALS } from '../types/studyEntry'
import type { StudyEntry } from '../types/studyEntry'

export type DashboardStats = {
  totalStudyDays: number
  currentStudyStreak: number
  totalStudyHours: number
  totalDsaProblems: number
  dsaProgressPercent: number
  systemDesignTopics: number
  systemDesignProgressPercent: number
  aiTopics: number
  aiProgressPercent: number
  techTopics: number
  techProgressPercent: number
}

const toDateKey = (date: Date) => date.toISOString().slice(0, 10)

const addDays = (date: Date, days: number) => {
  const nextDate = new Date(date)
  nextDate.setDate(nextDate.getDate() + days)
  return nextDate
}

const toUniqueTopicCount = (
  entries: StudyEntry[],
  key: 'systemDesignTopics' | 'aiTopics' | 'techTopics',
) => {
  const topics = entries.flatMap((entry) => entry[key])
  return new Set(topics.map((topic) => topic.trim().toLowerCase())).size
}

const toProgressPercent = (value: number, goal: number) =>
  Math.min(Math.round((value / goal) * 100), 100)

export const calculateCurrentStreak = (entries: StudyEntry[]) => {
  if (entries.length === 0) {
    return 0
  }

  const entryDates = new Set(entries.map((entry) => entry.date))
  const todayKey = toDateKey(new Date())
  const sortedDates = [...entryDates].sort((first, second) =>
    second.localeCompare(first),
  )
  const startKey = entryDates.has(todayKey) ? todayKey : sortedDates[0]
  let cursor = new Date(`${startKey}T00:00:00`)
  let streak = 0

  while (entryDates.has(toDateKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }

  return streak
}

export const calculateDashboardStats = (
  entries: StudyEntry[],
): DashboardStats => {
  const totalStudyDays = new Set(entries.map((entry) => entry.date)).size
  const totalStudyHours = entries.reduce(
    (total, entry) => total + entry.totalHours,
    0,
  )
  const totalDsaProblems = entries.reduce(
    (total, entry) => total + entry.dsaProblems,
    0,
  )
  const systemDesignTopics = toUniqueTopicCount(entries, 'systemDesignTopics')
  const aiTopics = toUniqueTopicCount(entries, 'aiTopics')
  const techTopics = toUniqueTopicCount(entries, 'techTopics')

  return {
    totalStudyDays,
    currentStudyStreak: calculateCurrentStreak(entries),
    totalStudyHours,
    totalDsaProblems,
    dsaProgressPercent: toProgressPercent(
      totalDsaProblems,
      STUDY_GOALS.dsaProblems,
    ),
    systemDesignTopics,
    systemDesignProgressPercent: toProgressPercent(
      systemDesignTopics,
      STUDY_GOALS.systemDesignTopics,
    ),
    aiTopics,
    aiProgressPercent: toProgressPercent(aiTopics, STUDY_GOALS.aiTopics),
    techTopics,
    techProgressPercent: toProgressPercent(
      techTopics,
      STUDY_GOALS.techTopics,
    ),
  }
}
