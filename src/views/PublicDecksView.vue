<script setup>
import { ref, onMounted } from 'vue'

import DeckCard from '../components/DeckCard.vue'
import { loadPublicDecks } from '../services/deckService'

const emit = defineEmits([
  'open-deck',
])

const publicDecks = ref([])
const loading = ref(false)
const error = ref('')

// Load public decks
async function loadDecks() {
  loading.value = true
  error.value = ''
  try {
    publicDecks.value = await loadPublicDecks()
  } catch (err) {
    console.error('Error loading public decks:', err)
    error.value = 'Unable to load public decks. Please try again.'
  } finally {
    loading.value = false
  }
}
// Load the decks when the page first opens
onMounted(loadDecks)
</script>

<template>
  <div>
    <!-- PAGE HEADER -->
    <div class="mb-6">
      <div class="text-h4 font-weight-bold">
        Public Decks
      </div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        Explore Commander decks shared by the ManaVault community.
      </div>
    </div>

    <!-- LOADING STATE -->
    <div
      v-if="loading"
      class="d-flex flex-column align-center py-12"
    >
      <v-progress-circular
        indeterminate
        color="accent"
        size="42"
      />
      <div class="text-body-2 text-medium-emphasis mt-4">
        Loading public decks...
      </div>
    </div>

    <!-- ERROR STATE -->
    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      class="mb-4"
    >
      {{ error }}
      <template #append>
        <v-btn
          variant="text"
          @click="loadDecks"
        >
          Retry
        </v-btn>
      </template>
    </v-alert>

    <!-- EMPTY STATE -->
    <v-card
      v-else-if="publicDecks.length === 0"
      rounded="lg"
      class="pa-8 text-center"
    >
      <v-icon
        icon="mdi-earth"
        size="56"
        color="accent"
      />
      <div class="text-h6 font-weight-bold mt-4">
        No public decks yet
      </div>
      <div class="text-body-2 text-medium-emphasis mt-2">
        Be the first to share a Commander deck with the community!
      </div>
    </v-card>

    <!-- PUBLIC DECKS -->
    <template v-else>
      <div class="d-flex align-center justify-space-between mb-4">
        <div class="text-body-2 text-medium-emphasis">
          {{ publicDecks.length }} publicly shared
          {{ publicDecks.length === 1 ? 'deck' : 'decks' }}
        </div>
        <v-btn
          variant="text"
          prepend-icon="mdi-refresh"
          @click="loadDecks"
        >
          Refresh
        </v-btn>
      </div>

      <!-- Display each public deck and allow users to open it -->
      <v-row>
        <v-col
          v-for="deck in publicDecks"
          :key="deck.id"
          cols="12"
          sm="6"
          lg="4"
          xl="3"
        >
          <DeckCard
            :deck="deck"
            :public-view="true"
            @open="emit('open-deck', $event)"
          />
        </v-col>
      </v-row>
    </template>
  </div>
</template>