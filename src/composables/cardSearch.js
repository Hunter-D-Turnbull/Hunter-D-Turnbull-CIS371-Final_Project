
import { ref } from 'vue'

import { searchScryfallCards } from '../services/scryfallService'

export function cardSearch() {
  const cardSearch = ref('')
  const searchResults = ref([])
  const searching = ref(false)
  const searchError = ref('')

  // Search Scryfall for cards matching name
  async function searchScryfall() {
    if (!cardSearch.value.trim()) {
      searchError.value = 'Please enter a card name.'
      return
    }
    searching.value = true
    searchError.value = ''
    searchResults.value = []
    try {
      // Get the matching cards from the Scryfall
      searchResults.value = await searchScryfallCards(cardSearch.value)
    } catch (error) {
      searchError.value = error.message
    } finally {
      searching.value = false
    }
  }

  return {
    cardSearch,
    searchResults,
    searching,
    searchError,
    searchScryfall,
  }
}
