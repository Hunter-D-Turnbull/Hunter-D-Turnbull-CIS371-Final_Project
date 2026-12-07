<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  globalCardStats: {
    type: Array,
    default: () => [],
  },
})

const search = ref('')
const sortBy = ref('most-owned')

const sortOptions = [
  { title: 'Most Owned', value: 'most-owned' },
  { title: 'Least Owned', value: 'least-owned' },
  { title: 'Alphabetical', value: 'alphabetical' },
]

const filteredCards = computed(() => {
  const cards = props.globalCardStats.filter(card =>
    card.name.toLowerCase().includes(search.value.toLowerCase())
  )

  if (sortBy.value === 'most-owned') {
    return cards.sort((a, b) => b.ownerCount - a.ownerCount)
  }

  if (sortBy.value === 'least-owned') {
    return cards.sort((a, b) => a.ownerCount - b.ownerCount)
  }

  return cards.sort((a, b) => a.name.localeCompare(b.name))
})
</script>

<template>
  <div>
    <!-- PAGE HEADER -->
    <div class="mb-6">
      <div class="text-h4 font-weight-bold">
        Global Collection
      </div>

      <div class="text-body-2 text-medium-emphasis mt-1">
        Explore the cards owned by the ManaVault community.
      </div>
    </div>

    <!-- SEARCH AND SORT -->
    <v-card rounded="lg" class="pa-4 mb-6">
      <v-row align="center">
        <v-col cols="12" md="8">
          <v-text-field
            v-model="search"
            label="Search cards"
            placeholder="Search by card name..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-select
            v-model="sortBy"
            :items="sortOptions"
            label="Sort by"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- CARD COUNT -->
    <div class="text-body-2 text-medium-emphasis mb-4">
      {{ filteredCards.length }} unique
      {{ filteredCards.length === 1 ? 'card' : 'cards' }}
      found
    </div>

    <!-- GLOBAL CARD GRID -->
    <v-row v-if="filteredCards.length > 0">
      <v-col
        v-for="(card, index) in filteredCards"
        :key="card.id"
        cols="6"
        sm="4"
        md="3"
        lg="2"
        xl="2"
      >
        <v-card rounded="lg" class="h-100">
          <v-img
            v-if="card.imageUrl"
            :src="card.imageUrl"
            :alt="card.name"
            aspect-ratio="0.72"
            contain
          />

          <v-card-text class="pa-3">
            <div class="font-weight-bold">
              {{ card.name }}
            </div>

            <div class="text-caption text-medium-emphasis mt-2">
              {{ card.ownerCount }}
              {{ card.ownerCount === 1 ? 'owner' : 'owners' }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- EMPTY STATE -->
    <v-card
      v-else
      rounded="lg"
      class="pa-8 text-center"
    >
      <v-icon
        icon="mdi-cards-outline"
        size="48"
        color="secondary"
      />

      <div class="text-h6 mt-3">
        No cards found
      </div>

      <div class="text-body-2 text-medium-emphasis mt-1">
        Try another search or add cards to your collection.
      </div>
    </v-card>
  </div>
</template>
