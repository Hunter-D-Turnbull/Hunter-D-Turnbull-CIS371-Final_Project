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
  'settings',
])
</script>

<template>
  <v-app-bar color="#211B2A" elevation="0">
    <!-- Button for opening and closing the sidebar -->
    <v-app-bar-nav-icon
      @click="emit('toggle-drawer')"
    />
    <!-- Display the title of the current page -->
    <v-toolbar-title class="font-weight-bold">
      {{ activePageTitle }}
    </v-toolbar-title>
    <v-spacer />
    <!-- Show account options when a user is signed in -->
    <template v-if="currentUser">
      <v-btn
        icon
        variant="text"
        class="mr-2"
        aria-label="Account Settings"
        @click="emit('settings')"
      >
        <v-icon icon="mdi-cog" />
      </v-btn>
      <v-btn
        color="accent"
        variant="tonal"
        class="mr-3"
        prepend-icon="mdi-logout"
        @click="emit('sign-out')"
      >
        Sign Out
      </v-btn>
    </template>
    <!-- Show the sign-in button when no user is logged in -->
    <v-btn
      v-else
      color="accent"
      variant="tonal"
      class="mr-3"
      prepend-icon="mdi-login"
      @click="emit('sign-in')"
    >
      Sign In
    </v-btn>
  </v-app-bar>
</template>
