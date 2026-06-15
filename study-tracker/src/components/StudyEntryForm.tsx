import { useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { addStudyEntry } from '../services/studyEntryService'
import type { StudyEntryInput } from '../types/studyEntry'
import { getTodayDateKey } from '../utils/date'
import { useAuth } from '../hooks/useAuth'

type StudyEntryFormState = {
  date: string
  dsaProblems: string
  dsaTopics: string
  systemDesignTopics: string
  aiTopics: string
  techTopics: string
  totalHours: string
  notes: string
}

const initialFormState = (): StudyEntryFormState => ({
  date: getTodayDateKey(),
  dsaProblems: '0',
  dsaTopics: '',
  systemDesignTopics: '',
  aiTopics: '',
  techTopics: '',
  totalHours: '0',
  notes: '',
})

const parseTopics = (value: string) =>
  value
    .split(/[\n,]/)
    .map((topic) => topic.trim())
    .filter(Boolean)

const toNumber = (value: string) => Number(value || 0)
const SAVE_RELEASE_MS = 2_500

const delay = (milliseconds: number) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds)
  })

const getSubmitErrorMessage = (error: unknown) => {
  if (error instanceof FirebaseError) {
    if (error.code === 'permission-denied') {
      return 'Unable to save entry. Firestore rules denied this write for the signed-in user.'
    }

    if (error.code === 'unavailable') {
      return 'Unable to save entry. Firestore is currently unavailable. Check your connection and try again.'
    }

    return `Unable to save entry. Firebase error: ${error.code}.`
  }

  return error instanceof Error ? error.message : 'Unable to add study entry.'
}

export function StudyEntryForm() {
  const { user } = useAuth()
  const [formState, setFormState] =
    useState<StudyEntryFormState>(initialFormState)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = (
    field: keyof StudyEntryFormState,
    value: string,
  ) => {
    if (isSubmitting) {
      return
    }

    setFormState((currentState) => ({
      ...currentState,
      [field]: value,
    }))
  }

  const buildEntry = (): StudyEntryInput | null => {
    const dsaProblems = toNumber(formState.dsaProblems)
    const totalHours = toNumber(formState.totalHours)

    if (!formState.date) {
      setError('Date is required.')
      return null
    }

    if (formState.date > getTodayDateKey()) {
      setError('Future dates are not allowed.')
      return null
    }

    if (Number.isNaN(dsaProblems) || dsaProblems < 0) {
      setError('DSA problems must be 0 or greater.')
      return null
    }

    if (Number.isNaN(totalHours) || totalHours < 0) {
      setError('Total hours must be 0 or greater.')
      return null
    }

    return {
      date: formState.date,
      dsaProblems,
      dsaTopics: parseTopics(formState.dsaTopics),
      systemDesignTopics: parseTopics(formState.systemDesignTopics),
      aiTopics: parseTopics(formState.aiTopics),
      techTopics: parseTopics(formState.techTopics),
      totalHours,
      notes: formState.notes.trim(),
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (!user) {
      setError('You must be signed in to add an entry.')
      return
    }

    const entry = buildEntry()

    if (!entry) {
      return
    }

    setIsSubmitting(true)

    const savePromise = addStudyEntry(user.uid, entry)

    try {
      const saveStatus = await Promise.race([
        savePromise.then(() => 'saved' as const),
        delay(SAVE_RELEASE_MS).then(() => 'queued' as const),
      ])

      setFormState(initialFormState())
      setSuccess(
        saveStatus === 'saved'
          ? 'Study entry added.'
          : 'Entry submitted. It may take a moment to appear in the dashboard.',
      )

      if (saveStatus === 'queued') {
        void savePromise.catch((lateError) => {
          setSuccess(null)
          setError(getSubmitErrorMessage(lateError))
        })
      }
    } catch (submitError) {
      setError(getSubmitErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-950">
          Daily Progress Entry
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Add one entry per study day. Use commas or new lines for multiple
          topics.
        </p>
      </div>

      {error ? (
        <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      ) : null}

      <form
        className="grid gap-5"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
      >
        <fieldset
          disabled={isSubmitting}
          className="grid gap-5 disabled:cursor-not-allowed disabled:opacity-70"
        >
        <div className="grid gap-5 md:grid-cols-3">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Date
            <input
              type="date"
              required
              max={getTodayDateKey()}
              value={formState.date}
              onChange={(event) => updateField('date', event.target.value)}
              className="h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            DSA Problems Solved
            <input
              type="number"
              min="0"
              step="1"
              value={formState.dsaProblems}
              onChange={(event) =>
                updateField('dsaProblems', event.target.value)
              }
              className="h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Total Hours Studied
            <input
              type="number"
              min="0"
              step="0.25"
              value={formState.totalHours}
              onChange={(event) =>
                updateField('totalHours', event.target.value)
              }
              className="h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            DSA Topics
            <textarea
              rows={3}
              value={formState.dsaTopics}
              onChange={(event) =>
                updateField('dsaTopics', event.target.value)
              }
              className="resize-y rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            System Design Topics
            <textarea
              rows={3}
              value={formState.systemDesignTopics}
              onChange={(event) =>
                updateField('systemDesignTopics', event.target.value)
              }
              className="resize-y rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            AI Topics
            <textarea
              rows={3}
              value={formState.aiTopics}
              onChange={(event) => updateField('aiTopics', event.target.value)}
              className="resize-y rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Tech Topics
            <textarea
              rows={3}
              value={formState.techTopics}
              onChange={(event) =>
                updateField('techTopics', event.target.value)
              }
              className="resize-y rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
        </div>

        <label className="grid gap-2 text-sm font-medium text-slate-700">
          Notes
          <textarea
            rows={4}
            value={formState.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            className="resize-y rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 items-center rounded-md bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Add Entry'}
          </button>
        </div>
        </fieldset>
      </form>
    </section>
  )
}
