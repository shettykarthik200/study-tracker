import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import type {
  FirestoreError,
  QueryDocumentSnapshot,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from '../firebase'
import type {
  StudyEntry,
  StudyEntryDocument,
  StudyEntryInput,
  StudyEntryUpdateInput,
} from '../types/studyEntry'

const getEntriesCollection = (uid: string) =>
  collection(db, 'users', uid, 'entries')

const getEntryDocument = (uid: string, entryId: string) =>
  doc(db, 'users', uid, 'entries', entryId)

const mapStudyEntry = (
  snapshot: QueryDocumentSnapshot<StudyEntryDocument>,
): StudyEntry => ({
  id: snapshot.id,
  ...snapshot.data(),
})

export const addStudyEntry = async (
  uid: string,
  entry: StudyEntryInput,
): Promise<string> => {
  const now = serverTimestamp() as Timestamp
  const document = await addDoc(getEntriesCollection(uid), {
    ...entry,
    createdAt: now,
    updatedAt: now,
  })

  return document.id
}

export const updateStudyEntry = async (
  uid: string,
  entryId: string,
  entry: StudyEntryUpdateInput,
): Promise<void> => {
  await updateDoc(getEntryDocument(uid, entryId), {
    ...entry,
    updatedAt: serverTimestamp(),
  })
}

export const deleteStudyEntry = async (
  uid: string,
  entryId: string,
): Promise<void> => {
  await deleteDoc(getEntryDocument(uid, entryId))
}

export const getStudyEntries = async (uid: string): Promise<StudyEntry[]> => {
  const entriesQuery = query(getEntriesCollection(uid), orderBy('date', 'desc'))
  const snapshot = await getDocs(entriesQuery)

  return snapshot.docs.map((document) =>
    mapStudyEntry(document as QueryDocumentSnapshot<StudyEntryDocument>),
  )
}

export const subscribeToStudyEntries = (
  uid: string,
  onEntriesChange: (entries: StudyEntry[]) => void,
  onError?: (error: FirestoreError) => void,
): Unsubscribe => {
  const entriesQuery = query(getEntriesCollection(uid), orderBy('date', 'desc'))

  return onSnapshot(
    entriesQuery,
    (snapshot) => {
      onEntriesChange(
        snapshot.docs.map((document) =>
          mapStudyEntry(document as QueryDocumentSnapshot<StudyEntryDocument>),
        ),
      )
    },
    onError,
  )
}
