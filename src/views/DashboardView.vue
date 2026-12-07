<script setup>
defineProps({
  totalCards: {
    type: Number,
    required: true,
  },
  uniqueCards: {
    type: Number,
    required: true,
  },
  globalCardStats: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['open-global'])
</script>

<template>
  <div class="mb-6">
    <div class="text-h4 font-weight-bold mb-2">
      Welcome to ManaVault
    </div>
    <div class="text-body-1 text-medium-emphasis">
      Your Magic: The Gathering collection, all in one place.
    </div>
  </div>

  <v-row class="mb-4">
    <v-col cols="12" sm="6" md="4">
      <v-card class="stat-card pa-5" rounded="lg">
        <div class="d-flex justify-space-between">
          <div>
            <div class="text-medium-emphasis text-body-2">
              Total Cards
            </div>
            <div class="text-h3 font-weight-bold mt-2">
              {{ totalCards }}
            </div>
          </div>
          <v-icon icon="mdi-cards" size="38" color="accent" />
        </div>
      </v-card>
    </v-col>

    <v-col cols="12" sm="6" md="4">
      <v-card class="stat-card pa-5" rounded="lg">
        <div class="d-flex justify-space-between">
          <div>
            <div class="text-medium-emphasis text-body-2">
              Unique Cards
            </div>
            <div class="text-h3 font-weight-bold mt-2">
              {{ uniqueCards }}
            </div>
          </div>
          <v-icon icon="mdi-layers" size="38" color="secondary" />
        </div>
      </v-card>
    </v-col>

    <v-col cols="12" sm="6" md="4">
      <v-card class="stat-card pa-5" rounded="lg">
        <div class="d-flex justify-space-between">
          <div>
            <div class="text-medium-emphasis text-body-2">
              My Decks
            </div>
            <div class="text-h3 font-weight-bold mt-2">0</div>
          </div>
          <v-icon icon="mdi-sword-cross" size="38" color="secondary" />
        </div>
      </v-card>
    </v-col>
  </v-row>

  <!-- MOST OWNED CARDS -->
  <v-card rounded="lg" class="pa-5 mb-6">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <div class="text-h6 font-weight-bold">
          Most Owned Cards
        </div>
        <div class="text-caption text-medium-emphasis">
          The most popular cards across the community
        </div>
      </div>

      <v-btn
        color="accent"
        variant="tonal"
        @click="emit('open-global')"
      >
        <v-icon start icon="mdi-earth" />
        Global Collection
      </v-btn>
    </div>

    <v-divider class="mb-4" />

    <v-row v-if="globalCardStats.length > 0">
      <v-col
        v-for="(card, index) in globalCardStats.slice(0, 12)"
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
            <div class="text-caption text-medium-emphasis mb-1">
              #{{ index + 1 }} Most Owned
            </div>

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

    <div v-else class="text-center text-medium-emphasis pa-8">
      <v-icon
        icon="mdi-chart-box-outline"
        size="48"
        color="secondary"
      />
      <div class="text-h6 mt-3">
        No community statistics yet
      </div>
      <div class="text-body-2 mt-1">
        Add cards to your collection to start building
        ManaVault's global statistics.
      </div>
    </div>
  </v-card>
</template>
