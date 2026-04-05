import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLastWorkout, getCurrentBook, getMonthlySpend } from '@/lib/supabase/dashboard'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [lastWorkout, currentBook, monthlySpend] = await Promise.all([
    getLastWorkout(user.id),
    getCurrentBook(user.id),
    getMonthlySpend(user.id),
  ])

  return NextResponse.json({ lastWorkout, currentBook, monthlySpend })
}
