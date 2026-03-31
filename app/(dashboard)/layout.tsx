import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/ui/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar user={user} />
      <main
        style={{
          flex: 1,
          padding: 'var(--padding-mobile)',
          overflowY: 'auto',
          minWidth: 0,
        }}
        className="md-padding"
      >
        {children}
      </main>
    </div>
  )
}
