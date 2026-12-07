/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({ 
  theme: {
    defaultTheme: 'manaVaultDark',
    themes: {
      manaVaultDark: {
        dark: true,
        colors: {
          background: '#17141F',
          surface: '#211B2A',
          'surface-variant': '#30263D',

          primary: '#71558F',
          secondary: '#A58ACB',
          accent: '#C9AA65',

          gold: '#C9AA65',
          lavender: '#A58ACB',

          error: '#CF6679',
          info: '#8BA9D9',
          success: '#82B99A',
          warning: '#D9B66F',

          'on-background': '#F5F2FA',
          'on-surface': '#F5F2FA',
          'on-primary': '#FFFFFF',
          'on-secondary': '#17141F',
          'on-accent': '#17141F',
        },
      },
    },
  },
})
