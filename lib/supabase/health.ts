import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ExerciseSet {
  id: string
  workout_id: string
  exercise_name: string
  weight: number | null
  reps: number | null
  sets: number | null
}

export interface WorkoutEntry {
  id: string
  date: string
  type: string | null
  duration: number | null
  notes: string | null
  exercises: ExerciseSet[]
}

export interface HealthStats {
  totalSessions: number
  thisMonthSessions: number
  totalVolumeLbs: number
  avgPerWeek: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function startOfMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getHealthStats(userId: string): Promise<HealthStats> {
  const supabase = await createClient()

  const [totalRes, thisMonthRes, firstLogRes, allLogIdsRes] = await Promise.all([
    supabase
      .from('workout_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .neq('type', 'sleep'),
    supabase
      .from('workout_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .neq('type', 'sleep')
      .gte('date', startOfMonth()),
    supabase
      .from('workout_logs')
      .select('date')
      .eq('user_id', userId)
      .neq('type', 'sleep')
      .order('date', { ascending: true })
      .limit(1),
    supabase
      .from('workout_logs')
      .select('id')
      .eq('user_id', userId)
      .neq('type', 'sleep'),
  ])

  const totalSessions = totalRes.count ?? 0
  const thisMonthSessions = thisMonthRes.count ?? 0

  // Volume: sum weight × reps × sets across all user's exercise_sets
  const ids = (allLogIdsRes.data ?? []).map(l => l.id)
  let totalVolumeLbs = 0
  if (ids.length > 0) {
    const { data: sets } = await supabase
      .from('exercise_sets')
      .select('weight, reps, sets')
      .in('workout_id', ids)
    totalVolumeLbs = (sets ?? []).reduce((sum, s) => {
      return sum + (s.weight ?? 0) * (s.reps ?? 0) * (s.sets ?? 1)
    }, 0)
  }

  // Avg sessions / week (since first logged workout)
  let avgPerWeek = 0
  if (firstLogRes.data?.[0]?.date) {
    const weeksElapsed = Math.max(
      1,
      (Date.now() - new Date(firstLogRes.data[0].date + 'T00:00:00').getTime()) / (7 * 86_400_000),
    )
    avgPerWeek = Math.round((totalSessions / weeksElapsed) * 10) / 10
  }

  return {
    totalSessions,
    thisMonthSessions,
    totalVolumeLbs: Math.round(totalVolumeLbs),
    avgPerWeek,
  }
}

export async function getWorkoutEntries(userId: string, limit = 20): Promise<WorkoutEntry[]> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('workout_logs')
    .select('id, date, type, duration, notes')
    .eq('user_id', userId)
    .neq('type', 'sleep')
    .order('date', { ascending: false })
    .limit(limit)

  if (!logs?.length) return []

  const logIds = logs.map(l => l.id)
  const { data: sets } = await supabase
    .from('exercise_sets')
    .select('id, workout_id, exercise_name, weight, reps, sets')
    .in('workout_id', logIds)

  return logs.map(log => ({
    ...log,
    exercises: (sets ?? []).filter(s => s.workout_id === log.id),
  }))
}
