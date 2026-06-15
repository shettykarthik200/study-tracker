import {
  GoogleAuthProvider,
  browserLocalPersistence,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { auth } from '../firebase'

const googleProvider = new GoogleAuthProvider()

export const signInWithGoogle = async () => {
  await setPersistence(auth, browserLocalPersistence)
  await signInWithPopup(auth, googleProvider)
}

export const logoutUser = async () => {
  await signOut(auth)
}
