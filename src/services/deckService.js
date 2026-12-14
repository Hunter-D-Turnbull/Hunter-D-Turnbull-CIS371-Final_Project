import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'

import { db } from '../firebase'

const decksCollection = collection(db, 'decks')

// Load all the decks belonging to a user
export async function loadUserDecks(userId) {
  const decksQuery = query(
    decksCollection,
    where('ownerId', '==', userId)
  )

  const snapshot = await getDocs(decksQuery)

  const decks = snapshot.docs.map(document => ({
    id: document.id,
    ...document.data(),
  }))

  return decks.sort((a, b) => {
    const dateA = a.createdAt?.toMillis?.() ?? 0
    const dateB = b.createdAt?.toMillis?.() ?? 0

    return dateB - dateA
  })
}

// Make a new deck
export async function createUserDeck(userId, name) {
  const deckData = {
    name: name.trim(),
    ownerId: userId,
    commander: null,
    cards: [],
    isPublic: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const deckReference = await addDoc(
    decksCollection,
    deckData
  )

  return deckReference.id
}

// Update an already existing deck
export async function updateUserDeck(deckId, updates) {
  const deckReference = doc(db, 'decks', deckId)

  await updateDoc(deckReference, {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

// Delete a deck
export async function deleteUserDeck(deckId) {
  const deckReference = doc(db, 'decks', deckId)

  await deleteDoc(deckReference)
}

// Delete every deck belonging to a user
export async function deleteAllUserDecks(userId) {
  const userDecksQuery = query(
    decksCollection,
    where('ownerId', '==', userId)
  )

  const snapshot = await getDocs(userDecksQuery)
  const batchSize = 400

  for (let i = 0; i < snapshot.docs.length; i += batchSize) {
    const batch = writeBatch(db)
    const deckBatch = snapshot.docs.slice(i, i + batchSize)

    deckBatch.forEach(deckDocument => {
      batch.delete(deckDocument.ref)
    })

    await batch.commit()
  }
}

// Load all public decks
export async function loadPublicDecks() {
  const publicDecksQuery = query(
    decksCollection,
    where('isPublic', '==', true)
  )

  const snapshot = await getDocs(publicDecksQuery)

  const decks = snapshot.docs.map(document => ({
    id: document.id,
    ...document.data(),
  }))

  return decks.sort((a, b) => {
    const dateA = a.createdAt?.toMillis?.() ?? 0
    const dateB = b.createdAt?.toMillis?.() ?? 0

    return dateB - dateA
  })
}
