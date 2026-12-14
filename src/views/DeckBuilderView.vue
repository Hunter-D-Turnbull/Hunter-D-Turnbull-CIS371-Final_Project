<script setup>
import { ref, computed } from 'vue'
import { deckBuilder } from '../composables/deckBuilder'
import { userDecks } from '../composables/userDecks'
import { searchScryfallCards } from '../services/scryfallService'

const props = defineProps({
  deck: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits([
  'back',
])

const deckName = ref(props.deck.name)
const isPublic = ref(props.deck.isPublic || false)

const {
  commander,
  cards,
  previewCard,
  totalCards,
  groupedCards,
  setCommander,
  addCard,
  increaseQuantity,
  decreaseQuantity,
  removeCard,
  selectPreview,
  getDeckData,
  validateDeck,
} = deckBuilder(props.deck)

const { updateDeck } = userDecks()
const saving = ref(false)
const saveMessage = ref('')
const search = ref('')
const searchResults = ref([])
const searching = ref(false)
const searchError = ref('')
const hasCommander = computed(() => !!commander.value)

async function handleSearch() {
  if (!search.value.trim()) {
    searchResults.value = []
    searchError.value = ''
    return
  }
  searching.value = true
  searchError.value = ''
  searchResults.value = []
  try {
    searchResults.value = await searchScryfallCards(
      search.value.trim()
    )
  } catch (error) {
    console.error('Scryfall search error:', error)
    searchError.value = error.message || 'Unable to search for cards.'
  } finally {
    searching.value = false
  }
}

// Add a card to the deck
// Make sure the deck does not exceed the 100-card limit
function handleAddCard(card) {
  if (totalCards.value >= 100) {
    searchError.value = 'Your deck already has 100 cards.'
    return
  }
  const result = addCard(card)
  if (!result.success) {
    searchError.value = result.reason
    return
  }
  searchError.value = ''
}

// Select a commander
function handleSetCommander(card) {
  if (commander.value?.id === card.id) {
    return
  }

  // Check whether this card is a legendary creature
  const cardType = (
    card.type ||
    card.type_line ||
    ''
  ).toLowerCase()

  if (
    !cardType.includes('legendary') ||
    !cardType.includes('creature')
  ) {
    searchError.value = 'Only legendary creatures can be selected as commanders.'
    return
  }

  // Check whether this card is already in the deck
  const existingCard = cards.value.find(existing =>
    (
      card.oracleId &&
      existing.oracleId &&
      existing.oracleId === card.oracleId
    ) ||
    existing.id === card.id ||
    existing.name?.toLowerCase() === card.name?.toLowerCase()
  )
  // Temporarily remove it if necessary
  if (existingCard) {
    removeCard(existingCard.id)
  }
  // Attempt to select the new commander
  const result = setCommander(card)
  if (!result.success) {
    if (existingCard) {
      cards.value.push(existingCard)
    }
    searchError.value = result.reason
    return
  }
  searchError.value = ''
}

// Increase card quantity
// Check the deck limit before adding another copy
function handleIncreaseQuantity(card) {
  if (totalCards.value >= 100) {
    searchError.value = 'Your deck already has 100 cards.'
    return
  }
  const result = increaseQuantity(card.id)
  if (!result.success) {
    searchError.value = result.reason
    return
  }
  searchError.value = ''
}

// Decrease card quantity
function handleDecreaseQuantity(card) {
  decreaseQuantity(card.id)
  searchError.value = ''
}

// Save deck changes
// Validate the deck before updating it in Firestore
async function handleSaveDeck() {
  if (!deckName.value.trim()) {
    saveMessage.value = 'Please enter a deck name.'
    return
  }

  if (!commander.value) {
    saveMessage.value = 'Please select a commander before saving.'
    return
  }
  // Validate the entire deck
  const validation = validateDeck()

  if (!validation.success) {
    saveMessage.value = validation.reason
    return
  }
  saving.value = true
  saveMessage.value = ''

  try {
    const deckData = getDeckData()
    const success = await updateDeck(props.deck.id, {
      name: deckName.value.trim(),
      commander: deckData.commander,
      cards: deckData.cards,
      isPublic: isPublic.value,
    })
    saveMessage.value = success
      ? 'Deck saved successfully!'
      : 'Unable to save your deck. Please try again.'
  } catch (error) {
    console.error('Error saving deck:', error)
    saveMessage.value = 'Unable to save your deck. Please try again.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <!-- TOP BAR -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-6">
      <div class="d-flex align-center ga-3">
        <v-btn
          icon="mdi-arrow-left"
          variant="text"
          @click="emit('back')"
        />
        <div>
          <div class="text-h5 font-weight-bold">
            Deck Editor
          </div>
          <div class="text-body-2 text-medium-emphasis">
            Build your Commander deck.
          </div>
        </div>
      </div>

      <!-- Display the deck size and save button -->
      <div class="d-flex align-center ga-3">
        <v-chip
          :color="totalCards === 100 ? 'success' : 'accent'"
          variant="tonal"
          size="large"
        >
          {{ totalCards }}/100 Cards
        </v-chip>
        <v-btn
          color="accent"
          prepend-icon="mdi-content-save"
          :loading="saving"
          @click="handleSaveDeck"
        >
          Save Deck
        </v-btn>
      </div>
    </div>

    <!-- DECK SETTINGS -->
    <v-card rounded="lg" class="pa-4 mb-6">
      <v-row align="center">
        <v-col cols="12" md="8">
          <v-text-field
            v-model="deckName"
            label="Deck Name"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-switch
            v-model="isPublic"
            label="Public Deck"
            color="accent"
            hide-details
            inset
          />
        </v-col>
      </v-row>

      <!-- Display messages when saving the deck -->
      <v-alert
        v-if="saveMessage"
        :type="saveMessage.includes('successfully') ? 'success' : 'error'"
        variant="tonal"
        density="comfortable"
        class="mt-3"
      >
        {{ saveMessage }}
      </v-alert>
    </v-card>

    <!-- EDITOR CONTENT -->
    <v-row>
      <!-- CARD PREVIEW -->
      <v-col cols="12" md="5" lg="4">
        <v-card rounded="lg" class="pa-4">
          <div class="d-flex justify-center">
            <!-- Show the selected card image -->
            <v-img
              v-if="previewCard?.imageUrl"
              :src="previewCard.imageUrl"
              :alt="previewCard.name"
              max-width="360"
              aspect-ratio="0.72"
              contain
              class="rounded-lg"
            />

            <!-- Show a placeholder when no card is selected -->
            <div
              v-else
              class="d-flex flex-column align-center justify-center text-medium-emphasis"
              style="height: 420px;"
            >
              <v-icon
                icon="mdi-cards-outline"
                size="72"
              />
              <div class="mt-3">
                Preview a card.
              </div>
            </div>
          </div>

          <!-- Display the selected card's name and type -->
          <div
            v-if="previewCard"
            class="text-center mt-3"
          >
            <div class="font-weight-bold">
              {{ previewCard.name }}
            </div>
            <div class="text-body-2 text-medium-emphasis">
              {{ previewCard.type }}
            </div>
          </div>
        </v-card>
      </v-col>

      <!-- DECK LIST AND SEARCH -->
      <v-col cols="12" md="7" lg="8">
        <!-- COMMANDER -->
        <v-card rounded="lg" class="pa-4 mb-4">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="text-h6 font-weight-bold">
              Commander
            </div>
            <!-- Show whether or not a commander has been selected -->
            <v-chip
              size="small"
              :color="hasCommander ? 'success' : 'default'"
              variant="tonal"
            >
              {{ hasCommander ? 'Selected' : 'Not selected' }}
            </v-chip>
          </div>

          <!-- Display the selected commander -->
          <div
            v-if="commander"
            class="d-flex align-center justify-space-between ga-3"
            @mouseenter="selectPreview(commander)"
          >
            <div>
              <div class="font-weight-bold">
                {{ commander.name }}
              </div>
              <div class="text-body-2 text-medium-emphasis">
                {{ commander.type }}
              </div>
            </div>
            <!-- Remove the current commander -->
            <v-btn
              icon="mdi-close"
              color="error"
              variant="text"
              size="small"
              aria-label="Remove commander"
              @click="commander = null; selectPreview(null)"
            />
          </div>
          <!-- Prompt the user to select a commander -->
          <div
            v-else
            class="text-body-2 text-medium-emphasis"
          >
            Select your commander.
          </div>
        </v-card>

        <!-- SEARCH -->
        <v-card rounded="lg" class="pa-4 mb-4">
          <div class="text-h6 font-weight-bold mb-3">
            Add Cards
          </div>
          <!-- Search for cards using Scryfall -->
          <div class="d-flex ga-2">
            <v-text-field
              v-model="search"
              label="Search Magic cards"
              placeholder="Try Sol Ring or Lightning Bolt"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              @keyup.enter="handleSearch"
            />
            <v-btn
              color="accent"
              variant="flat"
              :loading="searching"
              height="48"
              @click="handleSearch"
            >
              Search
            </v-btn>
          </div>
          <!-- Display search errors -->
          <v-alert
            v-if="searchError"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            {{ searchError }}
          </v-alert>
          <!-- Display cards returned by the search -->
          <div
            v-if="searchResults.length"
            class="mt-4"
          >
            <div class="text-body-2 text-medium-emphasis mb-2">
              Search Results
            </div>
            <v-list
              bg-color="transparent"
              class="pa-0"
            >
              <v-list-item
                v-for="card in searchResults"
                :key="card.id"
                class="mb-2 rounded-lg"
                @mouseenter="selectPreview(card)"
              >
                <template #title>
                  <div class="font-weight-medium">
                    {{ card.name }}
                  </div>
                </template>
                <template #subtitle>
                  {{ card.type }}
                </template>

                <!-- Buttons for selecting a commander or adding a card -->
                <template #append>
                  <div class="d-flex ga-1">
                    <v-btn
                      icon="mdi-crown"
                      size="small"
                      variant="text"
                      color="accent"
                      aria-label="Set as commander"
                      title="Set as commander"
                      @click.stop="handleSetCommander(card)"
                    />
                    <v-btn
                      icon="mdi-plus"
                      size="small"
                      variant="text"
                      color="success"
                      aria-label="Add card"
                      title="Add card"
                      @click.stop="handleAddCard(card)"
                    />
                  </div>
                </template>
              </v-list-item>
            </v-list>
          </div>
        </v-card>

        <!-- DECK LIST -->
        <v-card rounded="lg" class="pa-4">
          <div class="d-flex align-center justify-space-between mb-4">
            <div class="text-h6 font-weight-bold">
              Deck List
            </div>
            <div class="text-body-2 text-medium-emphasis">
              {{ cards.length }} unique cards
            </div>
          </div>
          <!-- Show a message when the deck has no cards -->
          <div
            v-if="totalCards === 0"
            class="text-center text-medium-emphasis py-8"
          >
            <v-icon
              icon="mdi-cards-outline"
              size="48"
            />
            <div class="mt-3">
              Deck is empty. Search for cards to get started!
            </div>
          </div>
          <!-- Display the deck grouped by card type -->
          <div
            v-for="(groupCards, groupName) in groupedCards"
            :key="groupName"
            class="mb-4"
          >
            <div class="text-subtitle-2 font-weight-bold text-accent mb-2">
              {{ groupName }}
              <span class="text-medium-emphasis">
                ({{ groupCards.length }})
              </span>
            </div>
            <v-divider class="mb-2" />
            <!-- Show each card with its quantity and buttons -->
            <div
              v-for="card in groupCards"
              :key="card.id"
              class="d-flex align-center justify-space-between py-2 rounded-lg deck-list-row"
              @mouseenter="selectPreview(card)"
              @click="selectPreview(card)"
            >
              <div class="d-flex align-center ga-2">
                <span class="text-body-2 font-weight-bold">
                  {{ card.quantity || 1 }}x
                </span>
                <span class="text-body-2">
                  {{ card.name }}
                </span>
              </div>

              <!-- Hide quantity controls for the commander -->
              <div
                v-if="groupName !== 'Commander'"
                class="d-flex align-center ga-1"
              >
                <v-btn
                  icon="mdi-minus"
                  size="x-small"
                  variant="text"
                  aria-label="Decrease quantity"
                  @click.stop="handleDecreaseQuantity(card)"
                />
                <v-btn
                  icon="mdi-plus"
                  size="x-small"
                  variant="text"
                  aria-label="Increase quantity"
                  :disabled="totalCards >= 100"
                  @click.stop="handleIncreaseQuantity(card)"
                />
                <v-btn
                  icon="mdi-delete-outline"
                  size="x-small"
                  color="error"
                  variant="text"
                  aria-label="Remove card"
                  @click.stop="removeCard(card.id)"
                />
              </div>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
/* Style the deck list rows and add a hover effect */
.deck-list-row {
  padding-left: 8px;
  padding-right: 4px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.deck-list-row:hover {
  background-color: rgba(255, 255, 255, 0.05);
}
</style>