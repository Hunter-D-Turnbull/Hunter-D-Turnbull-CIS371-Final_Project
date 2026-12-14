<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'create',
])

const deckName = ref('')
const error = ref('')

watch(
  () => props.modelValue,
  isOpen => {
    if (isOpen) {
      deckName.value = ''
      error.value = ''
    }
  }
)

function closeDialog() {
  emit('update:modelValue', false)
}

// Check the name before creating the deck
function createDeck() {
  const name = deckName.value.trim()
  // Make sure the user entered a name
  if (!name) {
    error.value = 'Please enter a deck name.'
    return
  }
  emit('create', name)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="450"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg" class="pa-4">
      <v-card-title class="text-h5 font-weight-bold">
        Create New Deck
      </v-card-title>
      <v-card-text>
        <div class="text-medium-emphasis mb-4">
          Give your new Commander deck a name.
        </div>
        <!-- Field for entering the new deck's name -->
        <v-text-field
          v-model="deckName"
          label="Deck Name"
          placeholder="Enter deck name"
          variant="outlined"
          color="accent"
          autofocus
          :error-messages="error"
          @keyup.enter="createDeck"
        />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="text"
          :disabled="loading"
          @click="closeDialog"
        >
          Cancel
        </v-btn>
        <v-btn
          color="accent"
          variant="flat"
          :loading="loading"
          @click="createDeck"
        >
          Create Deck
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
