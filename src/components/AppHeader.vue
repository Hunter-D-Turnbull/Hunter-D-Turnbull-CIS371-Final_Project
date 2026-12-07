<script setup>
defineProps({
  activePageTitle: {
    type: String,
    default: '',
  },
  currentUser: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'toggle-drawer',
  'sign-in',
  'sign-out',
])
</script>

<template>
  <v-app-bar color="#211B2A" elevation="0">
    <v-app-bar-nav-icon @click="emit('toggle-drawer')" />

    <v-toolbar-title class="font-weight-bold">
      {{ activePageTitle }}
    </v-toolbar-title>

    <v-spacer />

    <v-btn
      v-if="!currentUser"
      color="accent"
      variant="flat"
      class="mr-3"
      @click="emit('sign-in')"
    >
      <v-icon start icon="mdi-login" />
      Sign In
    </v-btn>

    <v-btn
      v-else
      color="accent"
      variant="tonal"
      class="mr-3"
      @click="emit('sign-out')"
    >
      <v-icon start icon="mdi-logout" />
      Sign Out
    </v-btn>
  </v-app-bar>
</template>
