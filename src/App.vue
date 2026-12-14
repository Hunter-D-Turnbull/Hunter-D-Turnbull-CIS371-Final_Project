<script setup>
import { ref, computed, onMounted } from 'vue'

import './styles/main.css'

import DashboardView from './views/DashboardView.vue'
import CollectionView from './views/CollectionView.vue'
import AddCardDialog from './components/AddCardDialog.vue'
import AppSidebar from './components/AppSidebar.vue'
import AppHeader from './components/AppHeader.vue'
import AuthDialog from './components/AuthDialog.vue'
import DecksView from './views/DecksView.vue'
import DeckBuilderView from './views/DeckBuilderView.vue'
import PublicDecksView from './views/PublicDecksView.vue'
import PublicDeckView from './views/PublicDeckView.vue'
import GlobalCollectionView from './views/GlobalCollectionView.vue'
import AccountSettingsView from './views/AccountSettingsView.vue'

import { cardSearch as createCardSearch } from './composables/cardSearch'
import { userAuth } from './composables/userAuth'
import { userCollection } from './composables/userCollection'
import { globalStats } from './composables/globalStats'
import { changeUserPassword } from './services/authService'
import { deleteUserAccount } from './services/accountService'

onMounted(() => {
  refreshGlobalCardStats()
  startAuthListener(async user => {
    if (user) {
      await loadCollection(user.uid)
      await refreshGlobalCardStats()
    } else {
      cards.value = []
      activePage.value = 'dashboard'
      selectedDeck.value = null
      selectedPublicDeck.value = null
    }
  })
})

const drawer = ref(true)
const search = ref('')
const activePage = ref('dashboard')
const selectedDeck = ref(null)
const selectedPublicDeck = ref(null)
const addCardDialog = ref(false)
const changingPassword = ref(false)
const passwordError = ref('')
const passwordSuccess = ref('')
const deletingAccount = ref(false)
const accountDeleteError = ref('')

const {
  cardSearch,
  searchResults,
  searching,
  searchError,
  searchScryfall,
} = createCardSearch()

const {
  authDialog,
  isRegistering,
  email,
  password,
  authError,
  authLoading,
  currentUser,
  openAuthDialog,
  handleAuthentication,
  handleSignOut,
  startAuthListener,
} = userAuth()

const {
  cards,
  loadCollection,
  addCardToCollection: saveCard,
  increaseCardQuantity: increaseQuantity,
  removeCardFromCollection: removeCard,
} = userCollection()

const {
  globalCardStats,
  refreshGlobalCardStats,
} = globalStats()

const navigation = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard', value: 'dashboard' },
  { title: 'My Collection', icon: 'mdi-cards', value: 'collection' },
  { title: 'Global Collection', icon: 'mdi-earth', value: 'global' },
  { title: 'Deck Builder', icon: 'mdi-sword-cross', value: 'decks' },
  { title: 'Public Decks', icon: 'mdi-account-group', value: 'public' },
]

const filteredCards = computed(() =>
  cards.value.filter(card =>
    card.name.toLowerCase().includes(search.value.toLowerCase())
  )
)

const totalCards = computed(() =>
  cards.value.reduce(
    (total, card) => total + (card.quantity ?? 1),
    0
  )
)

// Add a card to the user's collection and update global stats
async function addCardToCollection(card) {
  if (!currentUser.value) return
  const success = await saveCard(currentUser.value.uid, card)
  if (success) {
    addCardDialog.value = false
    await refreshGlobalCardStats()
  }
}

// Increase a card's quantity and refresh global stats
async function increaseCardQuantity(card) {
  if (!currentUser.value) return
  const success = await increaseQuantity(currentUser.value.uid, card)
  if (success) {
    await refreshGlobalCardStats()
  }
}

async function removeCardFromCollectionLocal(cardId) {
  if (!currentUser.value) return
  const success = await removeCard(currentUser.value.uid, cardId)
  if (success) {
    await refreshGlobalCardStats()
  }
}

// Delete the user's account and handle any errors
async function handleDeleteAccount(confirmationPassword) {
  if (!currentUser.value || deletingAccount.value) return
  deletingAccount.value = true
  accountDeleteError.value = ''
  try {
    await deleteUserAccount(
      currentUser.value,
      confirmationPassword
    )
    activePage.value = 'dashboard'
    selectedDeck.value = null
    selectedPublicDeck.value = null
    await refreshGlobalCardStats()
  } catch (error) {
    console.error('Error deleting account:', error)
    // Show a message based on the account deletion error
    switch (error.code) {
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        accountDeleteError.value =
          'The password you entered is incorrect.'
        break
      case 'auth/too-many-requests':
        accountDeleteError.value =
          'Too many attempts. Please wait a little while and try again.'
        break
      case 'permission-denied':
        accountDeleteError.value =
          'ManaVault could not delete some of your data. Your account has not been deleted. Please try again.'
        break
      default:
        accountDeleteError.value =
          error.message ||
          'Something went wrong while deleting your account.'
    }
  } finally {
    deletingAccount.value = false
  }
}

// Change the user's password and handle any errors
async function handlePasswordChange(passwordData) {
  if (!currentUser.value || changingPassword.value) return
  changingPassword.value = true
  passwordError.value = ''
  passwordSuccess.value = ''
  try {
    await changeUserPassword(
      currentUser.value,
      passwordData.currentPassword,
      passwordData.newPassword
    )
    passwordSuccess.value = 'Your password has been successfully updated.'
  } catch (error) {
    console.error('Error changing password:', error)
    // Show a message based on the password change error
    switch (error.code) {
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        passwordError.value = 'Your current password is incorrect.'
        break
      case 'auth/weak-password':
        passwordError.value = 'Your new password must be at least 6 characters.'
        break
      case 'auth/requires-recent-login':
        passwordError.value = 'Please sign out and sign back in before changing your password.'
        break
      case 'auth/too-many-requests':
        passwordError.value = 'Too many attempts. Please wait a little while and try again.'
        break
      default:
        passwordError.value =
          error.message || 'Something went wrong while changing your password.'
    }
  } finally {
    changingPassword.value = false
  }
}

function openDeck(deck) {
  selectedDeck.value = deck
  activePage.value = 'deckEditor'
}

function openPublicDeck(deck) {
  selectedPublicDeck.value = deck
  activePage.value = 'publicDeckViewer'
}

// Handle navigation and clear selections when changing sections
function handleNavigation(page) {
  activePage.value = page
  if (page === 'decks') {
    selectedDeck.value = null
  }
  if (page === 'public') {
    selectedPublicDeck.value = null
  }
  if (page === 'settings') {
    accountDeleteError.value = ''
  }
}
</script>

<template>
  <v-app theme="manaVaultDark">
    <!-- MAIN NAVIGATION -->
    <AppSidebar
      :drawer="drawer"
      :navigation="navigation"
      :active-page="activePage"
      :current-user="currentUser"
      @update:drawer="drawer = $event"
      @navigate="handleNavigation"
      @sign-in="openAuthDialog(false)"
      @sign-out="handleSignOut"
    />
    <!-- TOP HEADER -->
    <AppHeader
      :active-page-title="
        activePage === 'deckEditor'
          ? 'Deck Editor'
          : activePage === 'publicDeckViewer'
            ? selectedPublicDeck?.name || 'Public Deck'
            : navigation.find(item => item.value === activePage)?.title"
      :current-user="currentUser"
      @toggle-drawer="drawer = !drawer"
      @sign-in="openAuthDialog(false)"
      @sign-out="handleSignOut"
      @settings="handleNavigation('settings')"
    />
    <v-main>
      <v-container fluid class="pa-6 dashboard-container">
        <!-- DASHBOARD PAGE -->
        <DashboardView
          v-if="activePage === 'dashboard'"
          :total-cards="totalCards"
          :unique-cards="cards.length"
          :global-card-stats="globalCardStats"
          @open-global="activePage = 'global'"
        />
        <!-- MY COLLECTION PAGE -->
        <CollectionView
          v-else-if="activePage === 'collection'"
          :cards="cards"
          :filtered-cards="filteredCards"
          :total-cards="totalCards"
          :search="search"
          @update:search="search = $event"
          @add-card="addCardDialog = true"
          @remove-card="removeCardFromCollectionLocal"
          @increase-card="increaseCardQuantity"
        />
        <!-- GLOBAL COLLECTION PAGE -->
        <GlobalCollectionView
          v-else-if="activePage === 'global'"
          :global-card-stats="globalCardStats"
        />
        <!-- DECK LIBRARY PAGE -->
        <DecksView
          v-else-if="activePage === 'decks' && !selectedDeck"
          :current-user="currentUser"
          @open-deck="openDeck"
        />
        <!-- DECK EDITOR PAGE -->
        <DeckBuilderView
          v-else-if="activePage === 'deckEditor' && selectedDeck"
          :deck="selectedDeck"
          @back="handleNavigation('decks')"
        />
        <!-- PUBLIC DECKS PAGE -->
        <PublicDecksView
          v-else-if="activePage === 'public'"
          @open-deck="openPublicDeck"
        />
        <!-- PUBLIC DECK VIEWER -->
        <PublicDeckView
          v-else-if="activePage === 'publicDeckViewer' && selectedPublicDeck"
          :deck="selectedPublicDeck"
          @back="handleNavigation('public')"
        />
        <!-- ACCOUNT SETTINGS PAGE -->
        <AccountSettingsView
          v-else-if="activePage === 'settings' && currentUser"
          :current-user="currentUser"
          :deleting="deletingAccount"
          :delete-error="accountDeleteError"
          :changing-password="changingPassword"
          :password-error="passwordError"
          :password-success="passwordSuccess"
          @delete-account="handleDeleteAccount"
          @change-password="handlePasswordChange"
        />
      </v-container>
    </v-main>

    <!-- AUTHENTICATION DIALOG -->
    <AuthDialog
      v-model="authDialog"
      :is-registering="isRegistering"
      :email="email"
      :password="password"
      :auth-error="authError"
      :auth-loading="authLoading"
      @update:email="email = $event"
      @update:password="password = $event"
      @submit="handleAuthentication"
      @toggle-mode="openAuthDialog(!isRegistering)"
    />

    <!-- ADD CARD DIALOG -->
    <AddCardDialog
      v-model="addCardDialog"
      v-model:card-search="cardSearch"
      :search-results="searchResults"
      :searching="searching"
      :search-error="searchError"
      @search="searchScryfall"
      @add-card="addCardToCollection"
    />
  </v-app>
</template>