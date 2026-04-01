import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/ui/Sidebar'
import TopBar from '@/components/ui/TopBar'
import DoodleBackground from '@/components/ui/DoodleBackground'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      <DoodleBackground />
      <Sidebar user={user} />

      {/* Right column: top bar + main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
        <TopBar user={user} />
        <main
          style={{
            flex: 1,
            padding: 'var(--padding-mobile)',
            overflowY: 'auto',
          }}
          className="md-padding mobile-main"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
