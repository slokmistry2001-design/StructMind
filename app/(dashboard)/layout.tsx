import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/ui/Sidebar'
import DashboardShell from '@/components/ui/DashboardShell'
import DoodleBackground from '@/components/ui/DoodleBackground'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      <DoodleBackground />
      <Sidebar user={user} />
      <DashboardShell user={user}>{children}</DashboardShell>
    </div>
  )
}
