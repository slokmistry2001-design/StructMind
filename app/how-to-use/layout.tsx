import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function HowToUseLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      color: 'var(--text-primary)',
    }}>
      {children}
    </div>
  )
}
