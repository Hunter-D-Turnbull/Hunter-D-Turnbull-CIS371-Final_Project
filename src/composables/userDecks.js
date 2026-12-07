import { ref } from 'vue'

import {
  loadUserDecks,
  createUserDeck as saveUserDeck,
  updateUserDeck as saveDeckChanges,
  deleteUserDeck as removeUserDeck,
} from '../services/deckService'

export function userDecks() {
  const decks = ref([])
  const decksLoading = ref(false)
  const decksError = ref('')

  // Load a user's decks
  async function loadDecks(userId) {
    if (!userId) {
      decks.value = []
      return
    }

    decksLoading.value = true
    decksError.value = ''

    try {
      decks.value = await loadUserDecks(userId)
    } catch (error) {
      console.error('Error loading decks:', error)
      decksError.value = 'Unable to load your decks.'
    } finally {
      decksLoading.value = false
    }
  }

  // Make a new deck
  async function createDeck(userId, name) {
    if (!userId || !name.trim()) {
      decksError.value = 'Please enter a deck name.'
      return null
    }

    decksError.value = ''

    try {
      const deckId = await saveUserDeck(userId, name)

      await loadDecks(userId)

      return deckId
    } catch (error) {
      console.error('Error creating deck:', error)
      decksError.value = 'Unable to create your deck.'
      return null
    }
  }

  // Update a deck
  async function updateDeck(deckId, updates) {
    decksError.value = ''

    try {
      await saveDeckChanges(deckId, updates)

      decks.value = decks.value.map(deck =>
        deck.id === deckId
          ? { ...deck, ...updates }
          : deck
      )

      return true
    } catch (error) {
      console.error('Error updating deck:', error)
      decksError.value = 'Unable to update your deck.'
      return false
    }
  }

  // Delete a deck
  async function deleteDeck(deckId) {
    decksError.value = ''

    try {
      await removeUserDeck(deckId)

      decks.value = decks.value.filter(
        deck => deck.id !== deckId
      )

      return true
    } catch (error) {
      console.error('Error deleting deck:', error)
      decksError.value = 'Unable to delete your deck.'
      return false
    }
  }

  return {
    decks,
    decksLoading,
    decksError,
    loadDecks,
    createDeck,
    updateDeck,
    deleteDeck,
  }
}
