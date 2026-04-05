import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getDayEntries } from '@/lib/supabase/calendar'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
  }

  const entries = await getDayEntries(user.id, date)
  return NextResponse.json(entries)
}
