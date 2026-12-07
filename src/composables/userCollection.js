import { ref } from 'vue'

import {
  loadUserCollection,
  saveCardToCollection,
  removeCardFromCollection as deleteCardFromFirestore,
  syncUserCollectionStats,
} from '../services/collectionService'

export function userCollection() {
  const cards = ref([])

  // Load a user's collection
  async function loadCollection(userId) {
    try {
      cards.value = await loadUserCollection(userId)

      // Register existing cards in global statistics
      await syncUserCollectionStats(userId)
    } catch (error) {
      console.error('Error loading collection:', error)
    }
  }

  // Add a card to the collection
  async function addCardToCollection(userId, card) {
    try {
      await saveCardToCollection(userId, card)

      const existingCard = cards.value.find(
        existingCard => existingCard.id === card.id
      )

      if (existingCard) {
        existingCard.quantity = (existingCard.quantity ?? 1) + 1
      } else {
        cards.value.push({
          ...card,
          quantity: 1,
        })
      }

      return true
    } catch (error) {
      console.error('Error saving card:', error)
      return false
    }
  }

  // Increase the quantity of an existing card
  async function increaseCardQuantity(userId, card) {
    try {
      await saveCardToCollection(userId, card)

      cards.value = cards.value.map(existingCard =>
        existingCard.id === card.id
          ? {
              ...existingCard,
              quantity: (existingCard.quantity ?? 1) + 1,
            }
          : existingCard
      )

      return true
    } catch (error) {
      console.error('Error increasing card quantity:', error)
      return false
    }
  }

  // Remove a copy of a card from the collection
  async function removeCardFromCollection(userId, cardId) {
    try {
      const newQuantity = await deleteCardFromFirestore(
        userId,
        cardId
      )

      if (newQuantity === 0) {
        cards.value = cards.value.filter(
          card => card.id !== cardId
        )
      } else {
        cards.value = cards.value.map(card =>
          card.id === cardId
            ? { ...card, quantity: newQuantity }
            : card
        )
      }

      return true
    } catch (error) {
      console.error('Error removing card:', error)
      return false
    }
  }

  return {
    cards,
    loadCollection,
    addCardToCollection,
    increaseCardQuantity,
    removeCardFromCollection,
  }
}
