<script setup>
import { computed } from 'vue'

const props = defineProps({
  deck: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits([
  'open',
  'delete',
])

const cardCount = computed(() => {
  const regularCards = (props.deck.cards || []).reduce(
    (total, card) => total + (card.quantity || 1),
    0
  )

  return regularCards + (props.deck.commander ? 1 : 0)
})
</script>

<template>
  <v-card
    rounded="lg"
    class="deck-card pa-4"
    height="100%"
  >
    <div class="d-flex align-center justify-space-between mb-4">
      <v-icon
        icon="mdi-cards"
        size="32"
        color="accent"
      />

      <v-chip
        size="small"
        :color="deck.isPublic ? 'success' : 'default'"
        variant="tonal"
      >
        {{ deck.isPublic ? 'Public' : 'Private' }}
      </v-chip>
    </div>

    <div class="text-h6 font-weight-bold mb-1">
      {{ deck.name }}
    </div>

    <div class="text-body-2 text-medium-emphasis mb-4">
      Commander:
      {{ deck.commander?.name || 'Not selected' }}
    </div>

    <div class="d-flex align-center justify-space-between mb-4">
      <span class="text-body-2 text-medium-emphasis">
        Cards
      </span>

      <span class="text-body-2 font-weight-bold">
        {{ cardCount }}/100
      </span>
    </div>

    <v-progress-linear
      :model-value="Math.min(cardCount, 100)"
      max="100"
      color="accent"
      rounded
      height="6"
      class="mb-4"
    />

    <v-divider class="mb-3" />

    <div class="d-flex align-center justify-space-between">
      <v-btn
        color="accent"
        variant="flat"
        prepend-icon="mdi-pencil"
        @click="emit('open', deck)"
      >
        Open Deck
      </v-btn>

      <v-btn
        icon="mdi-delete-outline"
        color="error"
        variant="text"
        size="small"
        aria-label="Delete deck"
        @click="emit('delete', deck)"
      />
    </div>
  </v-card>
</template>
