import type { Timestamp } from 'firebase/firestore'

export type StudyEntry = {
  id: string
  date: string
  dsaProblems: number
  dsaTopics: string[]
  systemDesignTopics: string[]
  aiTopics: string[]
  techTopics: string[]
  totalHours: number
  notes: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type StudyEntryInput = {
  date: string
  dsaProblems: number
  dsaTopics: string[]
  systemDesignTopics: string[]
  aiTopics: string[]
  techTopics: string[]
  totalHours: number
  notes: string
}

export type StudyEntryUpdateInput = Partial<StudyEntryInput>

export type StudyEntryDocument = StudyEntryInput & {
  createdAt: Timestamp
  updatedAt: Timestamp
}

export const STUDY_GOALS = {
  dsaProblems: 150,
  systemDesignTopics: 25,
  aiTopics: 20,
  techTopics: 20,
} as const
