import { createClient } from '@/lib/supabase/server'

export interface QuickGlanceData {
  lastWorkout: { name: string; detail: string | null; daysAgo: number } | null
  currentBook: { title: string; author: string | null } | null
  weeklyEntries: number
}

function daysAgoStr(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

export async function getQuickGlanceData(userId: string): Promise<QuickGlanceData> {
  const supabase = await createClient()
  const weekStart = daysAgoStr(6)

  const [workoutRes, bookRes, weeklyRes] = await Promise.all([
    supabase
      .from('workout_logs')
      .select('id, type, date, exercise_sets(exercise_name, weight, reps)')
      .eq('user_id', userId)
      .neq('type', 'sleep')
      .order('date', { ascending: false })
      .limit(1)
      .single(),

    supabase
      .from('books')
      .select('title, author')
      .eq('user_id', userId)
      .eq('status', 'reading')
      .order('started_at', { ascending: false })
      .limit(1)
      .single(),

    supabase
      .from('brain_dumps')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .not('confirmed_at', 'is', null)
      .gte('confirmed_at', weekStart + 'T00:00:00'),
  ])

  let lastWorkout: QuickGlanceData['lastWorkout'] = null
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

  return {
    lastWorkout,
    currentBook,
    weeklyEntries: weeklyRes.count ?? 0,
  }
}
