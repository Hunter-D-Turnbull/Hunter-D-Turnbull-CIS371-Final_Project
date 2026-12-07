import { ref } from 'vue'

import { loadGlobalCardStats } from '../services/collectionService'

export function globalStats() {
  const globalCardStats = ref([])

  // Load and refresh global card ownership statistics
  async function refreshGlobalCardStats() {
    try {
      globalCardStats.value = await loadGlobalCardStats()
    } catch (error) {
      console.error('Error loading global card statistics:', error)
    }
  }

  return {
    globalCardStats,
    refreshGlobalCardStats,
  }
}
