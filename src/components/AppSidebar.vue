<script setup>
import { computed } from 'vue'

const props = defineProps({
  drawer: {
    type: Boolean,
    required: true,
  },
  navigation: {
    type: Array,
    required: true,
  },
  activePage: {
    type: String,
    required: true,
  },
  currentUser: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'update:drawer',
  'navigate',
])

const visibleNavigation = computed(() => {
  if (props.currentUser) {
    return props.navigation
  }
  return props.navigation.filter(item =>
    ['dashboard', 'global', 'public'].includes(item.value)
  )
})
</script>

<template>
  <v-navigation-drawer
    :model-value="drawer"
    @update:model-value="emit('update:drawer', $event)"
    width="250"
    color="#211B2A"
  >
    <!-- Display the ManaVault logo and app name -->
    <div class="pa-5">
      <div class="d-flex align-center ga-3">
        <img
          src="/ColorWheel.png"
          alt="ManaVault logo"
          class="brand-logo"
        />
        <div>
          <div class="text-h6 font-weight-bold">ManaVault</div>
          <div class="text-caption text-medium-emphasis">
            MTG Collection Manager
          </div>
        </div>
      </div>
    </div>

    <v-divider class="mb-3" />
    <!-- Display the navigation options available to the user -->
    <v-list nav class="px-3" bg-color="transparent">
      <v-list-item
        v-for="item in visibleNavigation"
        :key="item.value"
        :title="item.title"
        :prepend-icon="item.icon"
        :active="activePage === item.value"
        color="secondary"
        rounded="lg"
        class="mb-1"
        @click="emit('navigate', item.value)"
      />
    </v-list>
    <!-- Show the account information at the bottom of the sidebar -->
    <template #append>
      <v-divider />
      <div class="pa-4">
        <div class="d-flex align-center ga-3">
          <v-avatar color="#30263D" size="38">
            <v-icon icon="mdi-account" />
          </v-avatar>
          <div class="flex-grow-1 overflow-hidden">
            <div class="text-body-2 font-weight-bold">
              {{ currentUser?.email?.split('@')[0] || 'Guest Player' }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ currentUser ? 'Signed in' : 'Not signed in' }}
            </div>
          </div>
        </div>
      </div>
    </template>
  </v-navigation-drawer>
</template>
