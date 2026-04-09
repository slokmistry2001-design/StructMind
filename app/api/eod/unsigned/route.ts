import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUnsignedDays } from '@/lib/supabase/eod'

export const revalidate = 0

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const days = await getUnsignedDays(user.id)
    return NextResponse.json(days)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
