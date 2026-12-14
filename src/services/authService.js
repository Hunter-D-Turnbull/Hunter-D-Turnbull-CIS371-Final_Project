import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
  updatePassword,
} from 'firebase/auth'

import { auth } from '../firebase'

// Create a new user account using their email and password
export function registerUser(email, password) {
  return createUserWithEmailAndPassword(auth, email, password)
}

// Sign in an existing user
export function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password)
}

// Sign out the logged-in user
export function logoutUser() {
  return signOut(auth)
}

// Listen for changes to the user's login status
export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback)
}

// Verify the user's password before allowing account changes
export async function reauthenticateUser(user, password) {
  // Make sure the account has an email address before continuing
  if (!user?.email) {
    throw new Error('This account does not have a valid email address.')
  }
  // Create a credential using the user's current email and password
  const credential = EmailAuthProvider.credential(
    user.email,
    password
  )
  // Use Firebase to verify the user's credentials
  return reauthenticateWithCredential(user, credential)
}

// Change the user's password after verifying their current password
export async function changeUserPassword(
  user,
  currentPassword,
  newPassword
) {
  await reauthenticateUser(user, currentPassword)
  return updatePassword(user, newPassword)
}

// Delete the user's account
export function deleteAuthenticatedUser(user) {
  return deleteUser(user)
}
