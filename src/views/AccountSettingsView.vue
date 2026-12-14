<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  currentUser: {
    type: Object,
    default: null,
  },
  deleting: {
    type: Boolean,
    default: false,
  },
  deleteError: {
    type: String,
    default: '',
  },
  changingPassword: {
    type: Boolean,
    default: false,
  },
  passwordError: {
    type: String,
    default: '',
  },
  passwordSuccess: {
    type: String,
    default: '',
  },
})

const emit = defineEmits([
  'delete-account',
  'change-password',
])

const deleteDialog = ref(false)
const password = ref('')
const showPassword = ref(false)
const passwordDialog = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const localPasswordError = ref('')

watch(
  () => props.passwordSuccess,
  success => {
    if (success) {
      closePasswordDialog()
    }
  }
)

// Open the account deletion dialog and clear the password field
function openDeleteDialog() {
  password.value = ''
  deleteDialog.value = true
}

// Close the deletion dialog unless an account deletion is in progress
function closeDeleteDialog() {
  if (props.deleting) return
  deleteDialog.value = false
  password.value = ''
}

// Send the account deletion request after the user enters their password
function confirmDelete() {
  if (!password.value.trim() || props.deleting) return
  emit('delete-account', password.value)
}

// Open the password dialog and reset its fields
function openPasswordDialog() {
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  localPasswordError.value = ''
  passwordDialog.value = true
}

// Close the password dialog and clear its fields
function closePasswordDialog() {
  if (props.changingPassword) return
  passwordDialog.value = false
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  localPasswordError.value = ''
}

// Check the password fields before sending the password change request
function submitPasswordChange() {
  localPasswordError.value = ''
  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    localPasswordError.value = 'Please complete all password fields.'
    return
  }
  if (newPassword.value.length < 6) {
    localPasswordError.value = 'Your new password must be at least 6 characters.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    localPasswordError.value = 'Your new passwords do not match.'
    return
  }
  if (currentPassword.value === newPassword.value) {
    localPasswordError.value = 'Your new password must be different from your current password.'
    return
  }
  emit('change-password', {
    currentPassword: currentPassword.value,
    newPassword: newPassword.value,
  })
}
</script>

<template>
  <div>
    <!-- Page heading -->
    <div class="mb-6">
      <div class="text-h4 font-weight-bold">
        Account Settings
      </div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        Manage your ManaVault account.
      </div>
    </div>

    <!-- Display the current account info -->
    <v-card rounded="lg" class="pa-5 mb-6">
      <div class="text-h6 font-weight-bold mb-4">
        Account Information
      </div>
      <div class="d-flex align-center ga-3">
        <v-avatar color="#30263D" size="48">
          <v-icon icon="mdi-account" size="28" />
        </v-avatar>
        <div>
          <div class="text-body-2 text-medium-emphasis">
            Email Address
          </div>
          <div class="text-body-1 font-weight-medium">
            {{ currentUser?.email || 'No email available' }}
          </div>
        </div>
      </div>
    </v-card>

    <!-- Allow the user to change their password -->
    <v-card rounded="lg" class="pa-5 mb-6">
      <div class="d-flex align-center ga-3 mb-3">
        <v-icon
          icon="mdi-lock-reset"
          color="accent"
          size="28"
        />
        <div class="text-h6 font-weight-bold">
          Change Password
        </div>
      </div>
      <div class="text-body-2 text-medium-emphasis mb-4">
        Update your account password. You will need to verify your current password before choosing a new one.
      </div>

      <!-- Display a message when the password is changed -->
      <v-alert
        v-if="passwordSuccess"
        type="success"
        variant="tonal"
        class="mb-4"
      >
        {{ passwordSuccess }}
      </v-alert>

      <v-btn
        color="accent"
        variant="tonal"
        prepend-icon="mdi-lock-reset"
        @click="openPasswordDialog"
      >
        Change Password
      </v-btn>
    </v-card>

    <!-- Allow the user to delete their account -->
    <v-card
      rounded="lg"
      class="pa-5"
      border
    >
      <div class="d-flex align-center ga-3 mb-3">
        <v-icon
          icon="mdi-alert-circle-outline"
          color="error"
          size="28"
        />
        <div class="text-h6 font-weight-bold text-error">
          Delete Account
        </div>
      </div>
      <div class="text-body-2 text-medium-emphasis mb-4">
        Permanently delete your ManaVault account and its associated data. This action cannot be undone.
      </div>

      <!-- List the information that will be deleted -->
      <v-list
        density="compact"
        bg-color="transparent"
        class="mb-4"
      >
        <v-list-item
          prepend-icon="mdi-cards"
          title="Your personal card collection"
        />
        <v-list-item
          prepend-icon="mdi-sword-cross"
          title="All decks you have created"
        />
        <v-list-item
          prepend-icon="mdi-account"
          title="Your ManaVault login"
        />
      </v-list>
      <v-btn
        color="error"
        variant="flat"
        prepend-icon="mdi-delete"
        @click="openDeleteDialog"
      >
        Delete Account
      </v-btn>
    </v-card>
    <!-- Dialog for changing the password -->
    <v-dialog
      v-model="passwordDialog"
      max-width="500"
      persistent
    >
      <v-card rounded="lg" class="pa-2">
        <v-card-title class="text-h5 font-weight-bold">
          Change Password
        </v-card-title>
        <v-card-text>
          <v-text-field
            v-model="currentPassword"
            label="Current Password"
            :type="showCurrentPassword ? 'text' : 'password'"
            :append-inner-icon="
              showCurrentPassword ? 'mdi-eye-off' : 'mdi-eye'
            "
            autocomplete="current-password"
            variant="outlined"
            :disabled="changingPassword"
            @click:append-inner="showCurrentPassword = !showCurrentPassword"
          />
          <v-text-field
            v-model="newPassword"
            label="New Password"
            :type="showNewPassword ? 'text' : 'password'"
            :append-inner-icon="
              showNewPassword ? 'mdi-eye-off' : 'mdi-eye'
            "
            autocomplete="new-password"
            variant="outlined"
            :disabled="changingPassword"
            @click:append-inner="showNewPassword = !showNewPassword"
          />
          <div class="text-caption text-medium-emphasis mt-n3 mb-4 ml-1">
            Must be at least 6 characters.
          </div>
          <v-text-field
            v-model="confirmPassword"
            label="Confirm New Password"
            :type="showConfirmPassword ? 'text' : 'password'"
            :append-inner-icon="
              showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'
            "
            autocomplete="new-password"
            variant="outlined"
            :disabled="changingPassword"
            @click:append-inner="showConfirmPassword = !showConfirmPassword"
            @keydown.enter="submitPasswordChange"
          />
          <!-- Display any password validation or Firebase errors -->
          <v-alert
            v-if="localPasswordError"
            type="error"
            variant="tonal"
            class="mt-2"
          >
            {{ localPasswordError }}
          </v-alert>
          <v-alert
            v-if="passwordError"
            type="error"
            variant="tonal"
            class="mt-2"
          >
            {{ passwordError }}
          </v-alert>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn
            variant="text"
            :disabled="changingPassword"
            @click="closePasswordDialog"
          >
            Cancel
          </v-btn>
          <v-btn
            color="secondary"
            variant="flat"
            :loading="changingPassword"
            @click="submitPasswordChange"
          >
            Update Password
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <!-- Dialog for confirming account deletion -->
    <v-dialog
      v-model="deleteDialog"
      max-width="500"
      persistent
    >
      <v-card rounded="lg" class="pa-2">
        <v-card-title class="text-h5 font-weight-bold text-error">
          Confirm Account Deletion
        </v-card-title>
        <v-card-text>
          <v-alert
            type="warning"
            variant="tonal"
            class="mb-4"
          >
            This action is permanent. Your collection, decks, and account will be deleted.
          </v-alert>
          <div class="text-body-2 mb-4">
            Enter your account password to confirm that you want to permanently delete your ManaVault account.
          </div>
          <v-text-field
            v-model="password"
            label="Account Password"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="
              showPassword ? 'mdi-eye-off' : 'mdi-eye'
            "
            autocomplete="current-password"
            variant="outlined"
            :disabled="deleting"
            @click:append-inner="showPassword = !showPassword"
            @keydown.enter="confirmDelete"
          />

          <!-- Display an error if account deletion fails -->
          <v-alert
            v-if="deleteError"
            type="error"
            variant="tonal"
            class="mt-2"
          >
            {{ deleteError }}
          </v-alert>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn
            variant="text"
            :disabled="deleting"
            @click="closeDeleteDialog"
          >
            Cancel
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            :loading="deleting"
            :disabled="!password.trim()"
            @click="confirmDelete"
          >
            Permanently Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
