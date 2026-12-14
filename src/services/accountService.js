import {
  reauthenticateUser,
  deleteAuthenticatedUser,
} from './authService'

import {
  deleteUserCollectionAndStats,
} from './collectionService'

import {
  deleteAllUserDecks,
} from './deckService'

// Delete a user's entire account
export async function deleteUserAccount(user, password) {
  if (!user) {
    throw new Error('No authenticated user was provided.')
  }
  await reauthenticateUser(user, password)
  await deleteUserCollectionAndStats(user.uid)
  await deleteAllUserDecks(user.uid)
  await deleteAuthenticatedUser(user)
}
