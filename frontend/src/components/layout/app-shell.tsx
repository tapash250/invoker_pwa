import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from './bottom-nav'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { ToastContainer } from '@/components/ui/toast'
import { useAppStore } from '@/store'
import { db } from '@/lib/db'

export function AppShell() {
  const setCurrentUser = useAppStore(s => s.setCurrentUser)
  const setCurrentCompany = useAppStore(s => s.setCurrentCompany)

  useEffect(() => {
    async function loadSession() {
      const user = await db.users.toCollection().first()
      const company = await db.companies.toCollection().first()
      if (user) setCurrentUser(user)
      if (company) setCurrentCompany(company)
    }
    loadSession()
  }, [setCurrentUser, setCurrentCompany])

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Header />
      <Sidebar />
      <main className="pb-20 pt-2 animate-page-enter">
        <div className="max-w-lg mx-auto px-4">
          <Outlet />
        </div>
      </main>
      <BottomNav />
      <ToastContainer />
    </div>
  )
}
