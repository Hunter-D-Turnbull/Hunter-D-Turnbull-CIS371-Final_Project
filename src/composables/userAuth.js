import { ref, onUnmounted } from 'vue'

import {
  registerUser,
  loginUser,
  logoutUser,
  subscribeToAuthChanges,
} from '../services/authService'

export function userAuth() {
  const authDialog = ref(false)
  const isRegistering = ref(false)
  const email = ref('')
  const password = ref('')
  const authError = ref('')
  const authLoading = ref(false)
  const currentUser = ref(null)

  let unsubscribeAuth = null

  function openAuthDialog(register = false) {
    isRegistering.value = register
    authError.value = ''
    email.value = ''
    password.value = ''
    authDialog.value = true
  }

  async function handleAuthentication() {
    if (!email.value.trim() || !password.value) {
      authError.value = 'Please enter your email and password.'
      return
    }

    authLoading.value = true
    authError.value = ''

    try {
      if (isRegistering.value) {
        await registerUser(
          email.value.trim(),
          password.value
        )
      } else {
        await loginUser(
          email.value.trim(),
          password.value
        )
      }

      authDialog.value = false
      email.value = ''
      password.value = ''
    } catch (error) {
      switch (error.code) {
        case 'auth/email-already-in-use':
          authError.value = 'An account already exists with this email.'
          break
        case 'auth/invalid-email':
          authError.value = 'Please enter a valid email address.'
          break
        case 'auth/weak-password':
          authError.value = 'Your password must be at least 6 characters.'
          break
        case 'auth/invalid-credential':
          authError.value = 'Incorrect email or password.'
          break
        default:
          authError.value = error.message
      }
    } finally {
      authLoading.value = false
    }
  }

  async function handleSignOut() {
    try {
      await logoutUser()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  function startAuthListener(callback) {
    unsubscribeAuth = subscribeToAuthChanges(async user => {
      currentUser.value = user

      if (callback) {
        await callback(user)
      }
    })
  }

  onUnmounted(() => {
    if (unsubscribeAuth) {
      unsubscribeAuth()
    }
  })

  return {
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
  }
}
