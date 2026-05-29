import { useAppStore } from '@/store'
import { generateId } from '@/lib/utils'

export function useToast() {
  const addNotification = useAppStore(s => s.addNotification)

  return {
    success: (message: string, title = 'Success') => {
      addNotification({ id: generateId('toast'), title, message, type: 'success', timestamp: new Date().toISOString(), read: false })
    },
    error: (message: string, title = 'Error') => {
      addNotification({ id: generateId('toast'), title, message, type: 'error', timestamp: new Date().toISOString(), read: false })
    },
    warning: (message: string, title = 'Warning') => {
      addNotification({ id: generateId('toast'), title, message, type: 'warning', timestamp: new Date().toISOString(), read: false })
    },
    info: (message: string, title = 'Info') => {
      addNotification({ id: generateId('toast'), title, message, type: 'info', timestamp: new Date().toISOString(), read: false })
    }
  }
}
