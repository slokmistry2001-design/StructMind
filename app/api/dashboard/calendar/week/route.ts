import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getWeeklyCalendarData } from '@/lib/supabase/calendar'

// Returns Mon (0) → Mon offset from today's JS getDay()
function getMondayOfWeek(date: Date): string {
  const d = new Date(date)
  const day = d.getDay() // 0=Sun, 1=Mon … 6=Sat
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(12, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const weekStart = getMondayOfWeek(new Date())
  const data = await getWeeklyCalendarData(user.id, weekStart)
  return NextResponse.json(data)
}
