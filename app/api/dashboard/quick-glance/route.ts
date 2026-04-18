import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function startOfMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const uid = user.id

  const [workoutRes, bookRes, spendRes] = await Promise.all([
    // Relational select — gets exercise_sets in same round-trip, no sequential await
    supabase
      .from('workout_logs')
      .select('id, type, date, exercise_sets(exercise_name, weight, reps)')
      .eq('user_id', uid)
      .neq('type', 'sleep')
      .order('date', { ascending: false })
      .limit(1)
      .single(),

    supabase
      .from('books')
      .select('title, author')
      .eq('user_id', uid)
      .eq('status', 'reading')
      .order('started_at', { ascending: false })
      .limit(1)
      .single(),

    supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', uid)
      .gte('date', startOfMonth()),
  ])

  let lastWorkout = null
  if (workoutRes.data) {
    const log = workoutRes.data
    const sets = Array.isArray(log.exercise_sets) ? log.exercise_sets[0] : null
    const diffDays = Math.floor((Date.now() - new Date(log.date).getTime()) / 86_400_000)
    const detail = sets
      ? [sets.weight && `${sets.weight} lbs`, sets.reps && `${sets.reps} reps`].filter(Boolean).join(' · ') || null
      : null
    lastWorkout = {
      name: sets?.exercise_name ?? log.type ?? 'Workout',
      detail,
      daysAgo: diffDays,
    }
  }

  const currentBook = bookRes.data
    ? { title: bookRes.data.title, author: bookRes.data.author }
    : null

  const spent = (spendRes.data ?? []).reduce((sum, r) => sum + (r.amount ?? 0), 0)

  return NextResponse.json({
    lastWorkout,
    currentBook,
    monthlySpend: { spent, budget: 0 },
  })
}
