import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCalendarData } from '@/lib/supabase/calendar'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const start = searchParams.get('start')
  const end   = searchParams.get('end')
  if (!start || !end) return NextResponse.json({ error: 'Missing start/end' }, { status: 400 })

  const data = await getCalendarData(user.id, start, end)
  return NextResponse.json(data)
}
