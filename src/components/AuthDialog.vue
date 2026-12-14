<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  isRegistering: {
    type: Boolean,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  authError: {
    type: String,
    default: '',
  },
  authLoading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'update:email',
  'update:password',
  'submit',
  'toggle-mode',
])
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="450"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="xl" class="pa-5">
      <v-card-title class="text-h5 font-weight-bold text-center">
        {{ isRegistering ? 'Create Your Account' : 'Welcome Back' }}
      </v-card-title>
      <v-card-subtitle class="text-center mb-4">
        {{ isRegistering
          ? 'Join ManaVault and start building your collection.'
          : 'Sign in to access your ManaVault collection.' }}
      </v-card-subtitle>
      <v-card-text>
        <!-- Form for entering account information -->
        <v-form @submit.prevent="emit('submit')">
          <v-text-field
            :model-value="email"
            label="Email Address"
            type="email"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            autocomplete="email"
            class="mb-2"
            @update:model-value="emit('update:email', $event)"
          />
          <v-text-field
            :model-value="password"
            label="Password"
            type="password"
            prepend-inner-icon="mdi-lock-outline"
            variant="outlined"
            :autocomplete="isRegistering ? 'new-password' : 'current-password'"
            @update:model-value="emit('update:password', $event)"
            @keyup.enter="emit('submit')"
          />
          <!-- Display an error if authentication fails -->
          <v-alert
            v-if="authError"
            type="error"
            variant="tonal"
            class="mt-3"
          >
            {{ authError }}
          </v-alert>
          <v-btn
            block
            color="accent"
            variant="flat"
            size="large"
            class="mt-5"
            type="submit"
            :loading="authLoading"
          >
            {{ isRegistering ? 'Create Account' : 'Sign In' }}
          </v-btn>
        </v-form>
        <!-- Allow users to switch between registering and signing in -->
        <div class="text-center mt-5">
          <span class="text-medium-emphasis">
            {{ isRegistering
              ? 'Already have an account?'
              : "Don't have an account?" }}
          </span>
          <v-btn
            variant="text"
            color="secondary"
            @click="emit('toggle-mode')"
          >
            {{ isRegistering ? 'Sign In' : 'Register' }}
          </v-btn>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="text"
          @click="emit('update:modelValue', false)"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
