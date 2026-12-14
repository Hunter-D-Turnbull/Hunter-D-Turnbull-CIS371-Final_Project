import {
  collection,
  doc,
  getDocs,
  runTransaction,
} from 'firebase/firestore'

import { db } from '../firebase'

// Get a reference to a user's collection
function getCollectionReference(userId) {
  return collection(db, 'users', userId, 'collection')
}

// Load all cards belonging to a user
export async function loadUserCollection(userId) {
  const collectionReference = getCollectionReference(userId)
  const snapshot = await getDocs(collectionReference)

  return snapshot.docs.map(cardDocument => ({
    ...cardDocument.data(),
    id: cardDocument.id,
    quantity: cardDocument.data().quantity ?? 1,
  }))
}

// Add a copy of a card to a user's collection
// Global ownership stats only increase when a new user owns the card
export async function saveCardToCollection(userId, card) {
  const cardReference = doc(
    db,
    'users',
    userId,
    'collection',
    card.id
  )
  const statsReference = doc(db, 'cardStats', card.id)
  const ownerReference = doc(
    db,
    'cardStats',
    card.id,
    'owners',
    userId
  )
  await runTransaction(db, async transaction => {
    // Read all documents before making any writes
    const cardDocument = await transaction.get(cardReference)
    const statsDocument = await transaction.get(statsReference)
    const ownerDocument = await transaction.get(ownerReference)
    // Update the user's personal count
    if (cardDocument.exists()) {
      const currentQuantity = cardDocument.data().quantity ?? 1
      transaction.update(cardReference, {
        quantity: currentQuantity + 1,
      })
    } else {
      transaction.set(cardReference, {
        ...card,
        quantity: 1,
      })
    }
    // Only count this user once in the global statistics
    if (!ownerDocument.exists()) {
      if (statsDocument.exists()) {
        transaction.update(statsReference, {
          ownerCount: statsDocument.data().ownerCount + 1,
        })
      } else {
        transaction.set(statsReference, {
          name: card.name,
          imageUrl: card.imageUrl ?? null,
          ownerCount: 1,
        })
      }
      transaction.set(ownerReference, {
        userId,
      })
    }
  })
}

// Remove a copy of a card from a user's collection
export async function removeCardFromCollection(userId, cardId) {
  const cardReference = doc(
    db,
    'users',
    userId,
    'collection',
    cardId
  )
  const statsReference = doc(db, 'cardStats', cardId)
  const ownerReference = doc(
    db,
    'cardStats',
    cardId,
    'owners',
    userId
  )
  return await runTransaction(db, async transaction => {
    const cardDocument = await transaction.get(cardReference)
    const statsDocument = await transaction.get(statsReference)
    const ownerDocument = await transaction.get(ownerReference)
    if (!cardDocument.exists()) {
      return 0
    }
    const currentQuantity = cardDocument.data().quantity ?? 1
    // If more than one copy exists, remove only one
    if (currentQuantity > 1) {
      const newQuantity = currentQuantity - 1
      transaction.update(cardReference, {
        quantity: newQuantity,
      })
      return newQuantity
    }
    // Removing the final copy means this user no longer owns the card
    transaction.delete(cardReference)
    if (ownerDocument.exists()) {
      transaction.delete(ownerReference)
      if (statsDocument.exists()) {
        const newOwnerCount = Math.max(
          0,
          statsDocument.data().ownerCount - 1
        )
        transaction.update(statsReference, {
          ownerCount: newOwnerCount,
        })
      }
    }
    return 0
  })
}

// Synchronize existing collection cards with global ownership stats
// Safe to run repeatedly because users are only counted once per card
export async function syncUserCollectionStats(userId) {
  const userCards = await getDocs(getCollectionReference(userId))
  for (const userCard of userCards.docs) {
    const cardId = userCard.id
    const card = userCard.data()
    const cardReference = doc(
      db,
      'users',
      userId,
      'collection',
      cardId
    )
    const statsReference = doc(db, 'cardStats', cardId)
    const ownerReference = doc(
      db,
      'cardStats',
      cardId,
      'owners',
      userId
    )

    await runTransaction(db, async transaction => {
      const cardDocument = await transaction.get(cardReference)
      const statsDocument = await transaction.get(statsReference)
      const ownerDocument = await transaction.get(ownerReference)
      // Skip cards that no longer exist or are already synchronized
      if (!cardDocument.exists() || ownerDocument.exists()) {
        return
      }
      if (statsDocument.exists()) {
        transaction.update(statsReference, {
          ownerCount: statsDocument.data().ownerCount + 1,
        })
      } else {
        transaction.set(statsReference, {
          name: card.name,
          imageUrl: card.imageUrl ?? null,
          ownerCount: 1,
        })
      }
      transaction.set(ownerReference, {
        userId,
      })
    })
  }
}

// Delete all cards belonging to a user and update global ownership stats
export async function deleteUserCollectionAndStats(userId) {
  const collectionSnapshot = await getDocs(
    getCollectionReference(userId)
  )
  for (const cardDocument of collectionSnapshot.docs) {
    const cardId = cardDocument.id
    const cardReference = doc(
      db,
      'users',
      userId,
      'collection',
      cardId
    )
    const statsReference = doc(db, 'cardStats', cardId)
    const ownerReference = doc(
      db,
      'cardStats',
      cardId,
      'owners',
      userId
    )
    await runTransaction(db, async transaction => {
      const currentCard = await transaction.get(cardReference)
      const statsDocument = await transaction.get(statsReference)
      const ownerDocument = await transaction.get(ownerReference)
      // Handle cards that may already have been removed
      if (!currentCard.exists()) {
        if (ownerDocument.exists()) {
          throw new Error(
            `Ownership data for ${cardId} is inconsistent.`
          )
        }
        return
      }
      // The existing security rules require a stats document
      if (!statsDocument.exists()) {
        throw new Error(
          `Global statistics for ${cardId} are missing.`
        )
      }
      // Remove the ownership marker and update the global count
      if (ownerDocument.exists()) {
        const currentOwnerCount = statsDocument.data().ownerCount
        if (
          typeof currentOwnerCount !== 'number' ||
          currentOwnerCount < 1
        ) {
          throw new Error(
            `The global ownership count for ${cardId} is inconsistent.`
          )
        }
        transaction.delete(ownerReference)
        transaction.update(statsReference, {
          ownerCount: currentOwnerCount - 1,
        })
      }
      // Remove the card from the user's collection
      transaction.delete(cardReference)
    })
  }
}

// Load public global card ownership stats
// Basic lands are excluded from community rankings
export async function loadGlobalCardStats() {
  const statsReference = collection(db, 'cardStats')
  const snapshot = await getDocs(statsReference)
  const basicLands = [
    'plains',
    'island',
    'swamp',
    'mountain',
    'forest',
    'wastes',
    'snow-covered plains',
    'snow-covered island',
    'snow-covered swamp',
    'snow-covered mountain',
    'snow-covered forest',
    'snow-covered wastes',
  ]
  return snapshot.docs
    .map(cardDocument => ({
      ...cardDocument.data(),
      id: cardDocument.id,
    }))
    .filter(card =>
      card.ownerCount > 0 &&
      !basicLands.includes(card.name?.toLowerCase().trim())
    )
    .sort((a, b) => b.ownerCount - a.ownerCount)
}
