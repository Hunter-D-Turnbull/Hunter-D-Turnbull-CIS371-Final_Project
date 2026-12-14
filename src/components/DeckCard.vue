<script setup>
import { computed } from 'vue'

const props = defineProps({
  deck: {
    type: Object,
    required: true,
  },
  publicView: {
    type: Boolean,
    default: false,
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

const commanderImage = computed(() => {
  return props.deck.commander?.imageUrl || null
})
</script>

<template>
  <v-card
    rounded="lg"
    class="deck-card pa-4"
    height="100%"
  >
    <!-- Show the deck name and visibility status -->
    <div
      class="d-flex align-center mb-3"
      :class="publicView ? 'justify-center' : 'justify-space-between'"
    >
      <div class="text-h6 font-weight-bold text-center">
        {{ deck.name }}
      </div>

      <v-chip
        v-if="!publicView"
        size="small"
        :color="deck.isPublic ? 'success' : 'default'"
        variant="tonal"
      >
        {{ deck.isPublic ? 'Public' : 'Private' }}
      </v-chip>
    </div>

    <!-- Display the commander's artwork -->
    <div class="commander-art mb-3">
      <v-img
        v-if="commanderImage"
        :src="commanderImage"
        :alt="deck.commander?.name || 'Commander artwork'"
        cover
        height="190"
        position="center 20%"
        class="rounded-lg commander-image"
      />
      <!-- Show a placeholder if the commander doesn't have an image-->
      <div
        v-else
        class="d-flex align-center justify-center rounded-lg bg-surface-variant"
        style="height: 220px;"
      >
        <div class="text-center text-medium-emphasis">
          <v-icon
            icon="mdi-image-off-outline"
            size="48"
            class="mb-2"
          />
          <div class="text-body-2">
            No Commander Artwork
          </div>
        </div>
      </div>
    </div>

    <!-- Display the commander's name -->
    <div class="text-body-2 text-medium-emphasis mb-4">
      Commander:
      {{ deck.commander?.name || 'Not selected' }}
    </div>

    <!-- Show the current deck size -->
    <div class="d-flex align-center justify-space-between mb-4">
      <span class="text-body-2 text-medium-emphasis">
        Cards
      </span>

      <span class="text-body-2 font-weight-bold">
        {{ cardCount }}/100
      </span>
    </div>

    <!-- Display a progress bar for the deck's card count -->
    <v-progress-linear
      :model-value="Math.min(cardCount, 100)"
      max="100"
      color="accent"
      rounded
      height="6"
      class="mb-4"
    />
    <v-divider class="mb-3" />

    <!-- Show the appropriate buttons based on the deck view -->
    <div
      class="d-flex align-center"
      :class="publicView ? 'justify-center' : 'justify-space-between'"
    >
      <v-btn
        color="accent"
        variant="flat"
        :prepend-icon="publicView ? 'mdi-eye' : 'mdi-pencil'"
        @click="emit('open', deck)"
      >
        {{ publicView ? 'View Deck' : 'Open Deck' }}
      </v-btn>
      <v-btn
        v-if="!publicView"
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

<style scoped>
/* Keep the commander artwork inside its container and the correct size*/
.commander-art {
  overflow: hidden;
  border-radius: 2px;
}
.commander-image {
  transform: scale(1.3);
  transform-origin: center 20%;
}
</style>
