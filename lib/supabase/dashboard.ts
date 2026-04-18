import { createClient } from './server'

// ── Helpers ───────────────────────────────────────────────────────────────────

function today() { return new Date().toISOString().split('T')[0] }

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

function startOfMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

// ── KPI queries ───────────────────────────────────────────────────────────────

export async function getTodayEntryCount(userId: string): Promise<number> {
  const supabase = await createClient()
  const { count } = await supabase
    .from('brain_dumps')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('confirmed_at', today() + 'T00:00:00')
    .lte('confirmed_at', today() + 'T23:59:59')
  return count ?? 0
}

export interface WeeklyStats {
  thisWeek: number
  lastWeek: number
  pctChange: number | null
}

export async function getWeeklyStats(userId: string): Promise<WeeklyStats> {
  const supabase = await createClient()
  const weekStart = daysAgo(6)
  const prevWeekStart = daysAgo(13)
  const prevWeekEnd = daysAgo(7)

  const [{ count: thisWeek }, { count: lastWeek }] = await Promise.all([
    supabase.from('brain_dumps').select('id', { count: 'exact', head: true })
      .eq('user_id', userId).gte('confirmed_at', weekStart + 'T00:00:00'),
    supabase.from('brain_dumps').select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('confirmed_at', prevWeekStart + 'T00:00:00')
      .lte('confirmed_at', prevWeekEnd + 'T23:59:59'),
  ])

  const tw = thisWeek ?? 0
  const lw = lastWeek ?? 0
  const pctChange = lw === 0 ? null : Math.round(((tw - lw) / lw) * 100)
  return { thisWeek: tw, lastWeek: lw, pctChange }
}

export interface ActiveFlowsResult {
  activeCount: number
  staleFlows: string[]
}

export async function getActiveFlows(userId: string): Promise<ActiveFlowsResult> {
  const supabase = await createClient()
  const cutoff = daysAgo(7)

  const checks = await Promise.all([
    supabase.from('workout_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('nutrition_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('expenses').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('books').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'reading'),
    supabase.from('songs').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', cutoff + 'T00:00:00'),
    supabase.from('work_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('project_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('academic_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('interactions').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('date', cutoff),
    supabase.from('workout_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('type', 'sport').gte('date', cutoff),
  ])

  const FLOW_NAMES = ['Health', 'Nutrition', 'Money', 'Reading', 'Music', 'Work', 'Projects', 'Academic', 'People', 'Sports']
  const staleFlows: string[] = []
  let activeCount = 0
  checks.forEach(({ count }, i) => {
    if ((count ?? 0) > 0) activeCount++
    else staleFlows.push(FLOW_NAMES[i])
  })

  return { activeCount, staleFlows }
}

export interface MonthlySpend {
  spent: number
  budget: number
}

export async function getMonthlySpend(userId: string): Promise<MonthlySpend> {
  const supabase = await createClient()
  const [expensesRes, settingsRes] = await Promise.all([
    supabase.from('expenses').select('amount').eq('user_id', userId).gte('date', startOfMonth()),
    supabase.from('user_settings').select('monthly_budget').eq('user_id', userId).single(),
  ])

  const spent = (expensesRes.data ?? []).reduce((sum, r) => sum + (r.amount ?? 0), 0)
  const budget = settingsRes.data?.monthly_budget ?? 0
  return { spent, budget }
}

export interface GlobalStreak {
  current: number
  longest: number
  lastDate: string | null
}

export async function getGlobalStreak(userId: string): Promise<GlobalStreak> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('user_streaks')
    .select('current_streak, longest_streak, last_entry_date')
    .eq('user_id', userId)
    .eq('flow_name', 'global')
    .single()
  return {
    current: data?.current_streak ?? 0,
    longest: data?.longest_streak ?? 0,
    lastDate: data?.last_entry_date ?? null,
  }
}

// ── Quick Glance queries ──────────────────────────────────────────────────────

export interface LastWorkout {
  name: string
  detail: string | null
  daysAgo: number
}

export async function getLastWorkout(userId: string): Promise<LastWorkout | null> {
  const supabase = await createClient()
  const { data: log } = await supabase
    .from('workout_logs')
    .select('id, type, date')
    .eq('user_id', userId)
    .neq('type', 'sleep')
    .order('date', { ascending: false })
    .limit(1)
    .single()

  if (!log) return null

  const { data: sets } = await supabase
    .from('exercise_sets')
    .select('exercise_name, weight, reps, sets')
    .eq('workout_id', log.id)
    .limit(1)
    .single()

  const diffDays = Math.floor((Date.now() - new Date(log.date).getTime()) / 86_400_000)
  const detail = sets
    ? [sets.weight && `${sets.weight} lbs`, sets.reps && `${sets.reps} reps`].filter(Boolean).join(' · ')
    : null

  return {
    name: sets?.exercise_name ?? log.type ?? 'Workout',
    detail,
    daysAgo: diffDays,
  }
}

export interface CurrentBook {
  title: string
  author: string | null
}

export async function getCurrentBook(userId: string): Promise<CurrentBook | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('books')
    .select('title, author')
    .eq('user_id', userId)
    .eq('status', 'reading')
    .order('started_at', { ascending: false })
    .limit(1)
    .single()
  if (!data) return null
  return { title: data.title, author: data.author }
}

export type FlowStreakMap = Record<string, number>

export async function getPinnedNote(userId: string): Promise<string | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('pinned_notes')
    .select('text')
    .eq('user_id', userId)
    .single()
  return data?.text ?? null
}

export async function getFlowStreaks(userId: string): Promise<FlowStreakMap> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('user_streaks')
    .select('flow_name, current_streak')
    .eq('user_id', userId)
    .neq('flow_name', 'global')
    .gt('current_streak', 0)
  const map: FlowStreakMap = {}
  for (const row of data ?? []) {
    map[row.flow_name] = row.current_streak
  }
  return map
}
