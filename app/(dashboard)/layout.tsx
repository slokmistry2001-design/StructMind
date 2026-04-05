import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getTodayEntryCount, getGlobalStreak } from '@/lib/supabase/dashboard'
import Sidebar from '@/components/ui/Sidebar'
import DashboardShell from '@/components/ui/DashboardShell'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [todayCount, streak] = await Promise.all([
    getTodayEntryCount(user.id),
    getGlobalStreak(user.id),
  ])

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      <Sidebar user={user} />
      <DashboardShell user={user} streak={streak.current} todayCount={todayCount}>
        {children}
      </DashboardShell>
    </div>
  )
}
