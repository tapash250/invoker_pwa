import { useState, useEffect } from 'react'
import { useAppStore } from '@/store'

export function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine)
  const setSyncStatus = useAppStore(s => s.setSyncStatus)

  useEffect(() => {
    const handleOnline = () => { setOnline(true); setSyncStatus('online') }
    const handleOffline = () => { setOnline(false); setSyncStatus('offline') }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    setSyncStatus(navigator.onLine ? 'online' : 'offline')
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setSyncStatus])

  return online
}
