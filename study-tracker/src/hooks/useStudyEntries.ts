import { useEffect, useState } from 'react'
import type { FirestoreError } from 'firebase/firestore'
import { subscribeToStudyEntries } from '../services/studyEntryService'
import type { StudyEntry } from '../types/studyEntry'
import { useAuth } from './useAuth'

type UseStudyEntriesResult = {
  entries: StudyEntry[]
  loading: boolean
  error: FirestoreError | null
}

type StudyEntriesState = {
  uid: string | null
  entries: StudyEntry[]
  loading: boolean
  error: FirestoreError | null
}

export function useStudyEntries(): UseStudyEntriesResult {
  const { user, loading: authLoading } = useAuth()
  const [state, setState] = useState<StudyEntriesState>({
    uid: null,
    entries: [],
    loading: true,
    error: null,
  })

  useEffect(() => {
    if (authLoading || !user) {
      return
    }

    const unsubscribe = subscribeToStudyEntries(
      user.uid,
      (studyEntries) => {
        setState({
          uid: user.uid,
          entries: studyEntries,
          loading: false,
          error: null,
        })
      },
      (subscriptionError) => {
        console.log("subscription error", subscriptionError)
        setState({
          uid: user.uid,
          entries: [],
          loading: false,
          error: subscriptionError,
        })
      },
    )

    return unsubscribe
  }, [authLoading, user])

  if (authLoading) {
    return { entries: [], loading: true, error: null }
  }

  if (!user) {
    return { entries: [], loading: false, error: null }
  }

  if (state.uid !== user.uid) {
    return { entries: [], loading: true, error: null }
  }

  return {
    entries: state.entries,
    loading: state.loading,
    error: state.error,
  }
}
