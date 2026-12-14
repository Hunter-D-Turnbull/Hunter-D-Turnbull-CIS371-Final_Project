<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  deck: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits([
  'back',
])

const totalCards = computed(() => {
  const regularCards = (props.deck.cards || []).reduce(
    (total, card) => total + (card.quantity || 1),
    0
  )

  return regularCards + (props.deck.commander ? 1 : 0)
})

const previewCard = ref(
  props.deck.commander || props.deck.cards?.[0] || null
)

// Organize cards by their type
function getCardCategory(card) {
  const type = (card.type || '').toLowerCase()

  if (type.includes('creature')) return 'Creatures'
  if (type.includes('planeswalker')) return 'Planeswalkers'
  if (type.includes('instant')) return 'Instants'
  if (type.includes('sorcery')) return 'Sorceries'
  if (type.includes('artifact')) return 'Artifacts'
  if (type.includes('enchantment')) return 'Enchantments'
  if (type.includes('battle')) return 'Battles'
  if (type.includes('land')) return 'Lands'

  return 'Other'
}

const groupedCards = computed(() => {
  const groups = {}
  const categories = [
    'Creatures',
    'Planeswalkers',
    'Instants',
    'Sorceries',
    'Artifacts',
    'Enchantments',
    'Battles',
    'Lands',
    'Other',
  ]
  // Create an empty group for each card category
  categories.forEach(category => {
    groups[category] = []
  })
  // Add each card to its matching category
  ;(props.deck.cards || []).forEach(card => {
    const category = getCardCategory(card)
    groups[category].push(card)
  })
  const populatedGroups = {}
  // Only keep categories that contain cards
  categories.forEach(category => {
    if (groups[category].length > 0) {
      populatedGroups[category] = groups[category]
    }
  })

  return populatedGroups
})

function selectPreview(card) {
  previewCard.value = card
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
          aria-label="Back to public decks"
          @click="emit('back')"
        />
        <div>
          <div class="text-h5 font-weight-bold">
            {{ deck.name }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            Public Commander Deck
          </div>
        </div>
      </div>
      <v-chip
        color="accent"
        variant="tonal"
        size="large"
      >
        {{ totalCards }}/100 Cards
      </v-chip>
    </div>

    <!-- DECK CONTENT -->
    <v-row>
      <!-- CARD PREVIEW -->
      <v-col cols="12" md="5" lg="4">
        <v-card rounded="lg" class="pa-4">
          <div class="d-flex justify-center">
            <v-img
              v-if="previewCard?.imageUrl"
              :src="previewCard.imageUrl"
              :alt="previewCard.name"
              max-width="360"
              aspect-ratio="0.72"
              contain
              class="rounded-lg"
            />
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
                Select a card to preview.
              </div>
            </div>
          </div>

          <!-- Show the name and type of the selected preview card -->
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

      <!-- DECKLIST -->
      <v-col cols="12" md="7" lg="8">
        <!-- COMMANDER -->
        <v-card rounded="lg" class="pa-4 mb-4">
          <div class="text-h6 font-weight-bold mb-3">
            Commander
          </div>

          <!-- Preview the commander when it is selected -->
          <div
            v-if="deck.commander"
            class="d-flex align-center ga-3 py-2 rounded-lg deck-list-row"
            @mouseenter="selectPreview(deck.commander)"
            @click="selectPreview(deck.commander)"
          >
            <span class="text-body-2 font-weight-bold">
              1x
            </span>
            <span class="text-body-2">
              {{ deck.commander.name }}
            </span>
          </div>
          <div
            v-else
            class="text-body-2 text-medium-emphasis"
          >
            No commander selected.
          </div>
        </v-card>

        <!-- REGULAR DECK CARDS -->
        <v-card rounded="lg" class="pa-4">
          <div class="d-flex align-center justify-space-between mb-4">
            <div class="text-h6 font-weight-bold">
              Deck List
            </div>
            <div class="text-body-2 text-medium-emphasis">
              {{ deck.cards?.length || 0 }} unique cards
            </div>
          </div>
          <div
            v-if="totalCards === 0"
            class="text-center text-medium-emphasis py-8"
          >
            <v-icon
              icon="mdi-cards-outline"
              size="48"
            />
            <div class="mt-3">
              This deck is empty.
            </div>
          </div>

          <!-- Display cards grouped by their type -->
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

            <!-- Preview a card when its row is hovered or clicked -->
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
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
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