<script setup>
defineProps({
  cards: {
    type: Array,
    required: true,
  },
  filteredCards: {
    type: Array,
    required: true,
  },
  totalCards: {
    type: Number,
    required: true,
  },
  search: {
    type: String,
    default: '',
  },
})

const emit = defineEmits([
  'update:search',
  'add-card',
  'remove-card',
  'increase-card',
])
</script>

<template>
  <!-- Collection page heading -->
  <div class="mb-6">
    <div class="text-h4 font-weight-bold mb-2">
      My Collection
    </div>
    <div class="text-body-1 text-medium-emphasis">
      Manage and browse the cards you own.
    </div>
  </div>
  <!-- Main collection card -->
  <v-card rounded="lg" class="pa-5 mb-6">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <div class="text-h6 font-weight-bold">
          Your Cards
        </div>
        <div class="text-caption text-medium-emphasis">
          {{ totalCards }} total cards · {{ cards.length }} unique cards
        </div>
      </div>
      <!-- Button to open the add-card dialog -->
      <v-btn
        color="accent"
        variant="flat"
        @click="emit('add-card')"
      >
        <v-icon start icon="mdi-plus" />
        Add Card
      </v-btn>
    </div>
    <!-- Search field for filtering the collection -->
    <v-text-field
      :model-value="search"
      @update:model-value="emit('update:search', $event)"
      label="Search your cards"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="comfortable"
      hide-details
      clearable
      class="mb-5"
    />
    <!-- Display the cards that match the search -->
    <v-row justify="center" align="start">
      <v-col
        v-for="card in filteredCards"
        :key="card.id || card.name"
        cols="12"
        sm="6"
        md="4"
        lg="3"
        xl="2"
      >
        <v-card class="card-item" rounded="lg">
          <v-img
            v-if="card.imageUrl"
            :src="card.imageUrl"
            :alt="card.name"
            aspect-ratio="0.72"
            cover
          />
          <v-card-text>
            <div class="font-weight-bold">
              {{ card.name }}
            </div>
            <div class="d-flex justify-space-between align-center mt-3">
              <span class="text-caption text-medium-emphasis">
                {{ card.set }}
              </span>
            </div>
            <!-- Buttons for changing how many copies are owned -->
            <div class="d-flex align-center justify-center ga-3 mt-3">
              <v-btn
                icon="mdi-minus"
                size="small"
                variant="outlined"
                color="error"
                :disabled="card.quantity <= 0"
                aria-label="Remove one copy"
                @click="emit('remove-card', card.id)"
              />
              <span class="font-weight-bold text-body-1">
                {{ card.quantity ?? 1 }} owned
              </span>
              <v-btn
                icon="mdi-plus"
                size="small"
                variant="outlined"
                color="accent"
                aria-label="Add one copy"
                @click="emit('increase-card', card)"
              />
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <!-- Message shown when no cards match the search or the collection is empty -->
      <v-col v-if="filteredCards.length === 0" cols="12">
        <div class="text-center text-medium-emphasis pa-8">
          <v-icon
            icon="mdi-cards-outline"
            size="48"
            color="secondary"
          />
          <div class="text-h6 mt-3">
            {{ search ? 'No matching cards found' : 'Your collection is empty' }}
          </div>
          <div class="text-body-2 mt-1">
            {{ search
              ? 'Try searching for a different card.'
              : 'Add your first card to get started!' }}
          </div>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>