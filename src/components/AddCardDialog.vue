<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  cardSearch: {
    type: String,
    default: '',
  },
  searchResults: {
    type: Array,
    default: () => [],
  },
  searching: {
    type: Boolean,
    default: false,
  },
  searchError: {
    type: String,
    default: '',
  },
})

const emit = defineEmits([
  'update:modelValue',
  'update:cardSearch',
  'search',
  'add-card',
])

function closeDialog() {
  emit('update:modelValue', false)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
    max-width="1000"
  >
    <v-card rounded="xl" class="pa-4">
      <v-card-title class="d-flex align-center justify-space-between">
        <div>
          <div class="text-h5 font-weight-bold">
            Add Cards
          </div>
          <div class="text-caption text-medium-emphasis">
            Search the Scryfall card database
          </div>
        </div>
        <v-btn
          icon="mdi-close"
          variant="text"
          @click="closeDialog"
        />
      </v-card-title>
      <v-card-text>
        <!-- Search for cards using their name -->
        <v-form @submit.prevent="emit('search')">
          <v-text-field
            :model-value="cardSearch"
            @update:model-value="emit('update:cardSearch', $event)"
            label="Search for a Magic card"
            placeholder="Try Sol Ring or Nissa, Resurgent Animist"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            clearable
            autofocus
          >
            <template #append-inner>
              <v-btn
                color="accent"
                variant="flat"
                :loading="searching"
                @click="emit('search')"
              >
                Search
              </v-btn>
            </template>
          </v-text-field>
        </v-form>
        <!-- Display an error if the search fails -->
        <v-alert
          v-if="searchError"
          type="error"
          variant="tonal"
          class="mb-4"
        >
          {{ searchError }}
        </v-alert>
        <!-- Show a loading indicator while searching Scryfall -->
        <div v-if="searching" class="text-center pa-8">
          <v-progress-circular
            indeterminate
            color="secondary"
            size="45"
          />
          <div class="mt-3 text-medium-emphasis">
            Searching Scryfall...
          </div>
        </div>
        <!-- Display the cards returned by the search -->
        <v-row v-else-if="searchResults.length > 0">
          <v-col
            v-for="card in searchResults"
            :key="card.id"
            cols="12"
            sm="6"
            md="4"
            lg="3"
          >
            <v-card class="search-card" rounded="lg">
              <v-img
                v-if="card.imageUrl"
                :src="card.imageUrl"
                :alt="card.name"
                aspect-ratio="0.72"
                cover
              />
              <!-- Show a placeholder if the card has no image -->
              <div v-else class="pa-8 text-center">
                <v-icon icon="mdi-cards" size="50" />
                <div class="mt-2">{{ card.name }}</div>
              </div>

              <v-card-text>
                <div class="font-weight-bold mb-1">
                  {{ card.name }}
                </div>

                <div class="text-caption text-medium-emphasis">
                  {{ card.type }}
                </div>

                <div class="text-caption text-medium-emphasis mt-1">
                  {{ card.setName }}
                </div>

                <!-- Add the selected card to the user's collection -->
                <v-btn
                  block
                  color="accent"
                  variant="flat"
                  class="mt-3"
                  @click="emit('add-card', card)"
                >
                  <v-icon start icon="mdi-plus" />
                  Add to Collection
                </v-btn>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Show a message when no search has been made yet -->
        <div
          v-else-if="!searchError && !searching"
          class="text-center text-medium-emphasis pa-8"
        >
          <v-icon
            icon="mdi-cards-outline"
            size="48"
            color="secondary"
          />
          <div class="mt-3">
            Search for a card to get started.
          </div>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
