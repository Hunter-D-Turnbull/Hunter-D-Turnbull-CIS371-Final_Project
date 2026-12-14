<script setup>
import { ref, watch } from 'vue'
import DeckCard from '../components/DeckCard.vue'
import CreateDeckDialog from '../components/CreateDeckDialog.vue'
import { userDecks } from '../composables/userDecks'

const props = defineProps({
  currentUser: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'open-deck',
])

const {
  decks,
  decksLoading,
  decksError,
  loadDecks,
  createDeck,
  deleteDeck,
} = userDecks()

const createDialog = ref(false)
const creatingDeck = ref(false)

watch(
  () => props.currentUser?.uid,
  userId => {
    loadDecks(userId)
  },
  { immediate: true }
)

// Make a new deck
async function handleCreateDeck(name) {
  if (!props.currentUser) return
  creatingDeck.value = true
  const deckId = await createDeck(
    props.currentUser.uid,
    name
  )
  creatingDeck.value = false
  if (deckId) {
    createDialog.value = false
  }
}

// Delete a deck
async function handleDeleteDeck(deck) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${deck.name}"?`
  )
  if (!confirmed) return
  await deleteDeck(deck.id)
}
</script>

<template>
  <div>
    <!-- PAGE HEADER -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-4 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">
          My Decks
        </div>
        <div class="text-body-2 text-medium-emphasis mt-1">
          Make and manage your Commander decks.
        </div>
      </div>
      <!-- Only show the create button when signed in -->
      <v-btn
        v-if="currentUser"
        color="accent"
        variant="flat"
        prepend-icon="mdi-plus"
        @click="createDialog = true"
      >
        Make Deck
      </v-btn>
    </div>
    <!-- SIGNED OUT STATE -->
    <v-card
      v-if="!currentUser"
      rounded="lg"
      class="pa-8 text-center"
    >
      <v-icon
        icon="mdi-account-lock-outline"
        size="52"
        color="accent"
      />
      <div class="text-h6 font-weight-bold mt-4">
        Sign in to manage your decks
      </div>
      <div class="text-body-2 text-medium-emphasis mt-2">
        Your Commander decks will appear here when you sign in.
      </div>
    </v-card>

    <!-- LOADING STATE -->
    <div
      v-else-if="decksLoading"
      class="d-flex flex-column align-center py-12"
    >
      <v-progress-circular
        indeterminate
        color="accent"
        size="42"
      />
      <div class="text-body-2 text-medium-emphasis mt-4">
        Loading your decks...
      </div>
    </div>

    <!-- DECK LIBRARY -->
    <template v-else>
      <!-- ERROR MESSAGE -->
      <v-alert
        v-if="decksError"
        type="error"
        variant="tonal"
        class="mb-4"
      >
        {{ decksError }}
      </v-alert>

      <!-- EMPTY STATE -->
      <v-card
        v-if="decks.length === 0"
        rounded="lg"
        class="pa-8 text-center"
      >
        <v-icon
          icon="mdi-cards-outline"
          size="56"
          color="secondary"
        />
        <div class="text-h6 font-weight-bold mt-4">
          No decks yet
        </div>
        <div class="text-body-2 text-medium-emphasis mt-2">
          Start building your first Commander deck!
        </div>
      </v-card>

      <!-- SAVED DECKS -->
      <v-row v-else>
        <v-col
          v-for="deck in decks"
          :key="deck.id"
          cols="12"
          sm="6"
          lg="4"
          xl="3"
        >
          <!-- Display each deck and handle its actions -->
          <DeckCard
            :deck="deck"
            @open="emit('open-deck', $event)"
            @delete="handleDeleteDeck"
          />
        </v-col>
      </v-row>
    </template>
    <!-- CREATE DECK DIALOG -->
    <CreateDeckDialog
      v-model="createDialog"
      :loading="creatingDeck"
      @create="handleCreateDeck"
    />
  </div>
</template>