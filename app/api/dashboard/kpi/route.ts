import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 60

// ── Helpers ───────────────────────────────────────────────────────────────────

function isoDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return isoDate(d)
}

function startOfMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function startOfLastMonth(): string {
  const d = new Date()
  d.setMonth(d.getMonth() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function endOfLastMonth(): string {
  const d = new Date()
  d.setDate(0) // last day of previous month
  return isoDate(d)
}

// ── GET ───────────────────────────────────────────────────────────────────────

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const uid = user.id

  const today = isoDate(new Date())
  const weekStart = daysAgo(6)
  const prevWeekStart = daysAgo(13)
  const prevWeekEnd = daysAgo(7)
  const thirtyDaysAgo = daysAgo(29)
  const monthStart = startOfMonth()
  const lastMonthStart = startOfLastMonth()
  const lastMonthEnd = endOfLastMonth()

  // Build last-7 date strings for sparklines (oldest → newest)
  const last7: string[] = []
  for (let i = 6; i >= 0; i--) last7.push(daysAgo(i))

  const [
    streakRes,
    dumpsAllRes,
    dumpsWeekRes,
    dumpsWeekPrevRes,
    tasksRes,
    consistencyRes,
    spendMonthRes,
    spendLastRes,
    activityRes,
  ] = await Promise.all([
    // 1. Streak
    supabase
      .from('user_streaks')
      .select('current_streak, longest_streak')
      .eq('user_id', uid)
      .eq('flow_name', 'global')
      .single(),

    // 2. Brain dumps all time
    supabase
      .from('brain_dumps')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid)
      .not('confirmed_at', 'is', null),

    // 3. Brain dumps this week
    supabase
      .from('brain_dumps')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid)
      .gte('confirmed_at', weekStart + 'T00:00:00'),

    // 4. Brain dumps last week (for delta)
    supabase
      .from('brain_dumps')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid)
      .gte('confirmed_at', prevWeekStart + 'T00:00:00')
      .lte('confirmed_at', prevWeekEnd + 'T23:59:59'),

    // 5. Tasks — all rows, compute completed/total in JS
    supabase
      .from('todos')
      .select('completed')
      .eq('user_id', uid),

    // 6. Consistency — distinct days with a confirmed dump in last 30 days
    supabase
      .from('brain_dumps')
      .select('confirmed_at')
      .eq('user_id', uid)
      .gte('confirmed_at', thirtyDaysAgo + 'T00:00:00')
      .not('confirmed_at', 'is', null),

    // 7. Spend this month
    supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', uid)
      .gte('date', monthStart),

    // 8. Spend last month
    supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', uid)
      .gte('date', lastMonthStart)
      .lte('date', lastMonthEnd),

    // 9. Activity last 7 days — all confirmed dumps in range
    supabase
      .from('brain_dumps')
      .select('confirmed_at')
      .eq('user_id', uid)
      .gte('confirmed_at', last7[0] + 'T00:00:00')
      .not('confirmed_at', 'is', null),
  ])

  // ── Streak ────────────────────────────────────────────────────────────────
  const currentStreak = streakRes.data?.current_streak ?? 0
  const longestStreak = streakRes.data?.longest_streak ?? 0

  // ── Brain dumps ───────────────────────────────────────────────────────────
  const dumpsAllTime = dumpsAllRes.count ?? 0
  const dumpsThisWeek = dumpsWeekRes.count ?? 0
  const dumpsLastWeek = dumpsWeekPrevRes.count ?? 0
  const weeklyDelta = dumpsThisWeek - dumpsLastWeek

  // ── Tasks ─────────────────────────────────────────────────────────────────
  const allTasks = tasksRes.data ?? []
  const tasksTotal = allTasks.length
  const tasksCompleted = allTasks.filter(t => t.completed).length
  const tasksPct = tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0

  // ── Consistency ───────────────────────────────────────────────────────────
  const consistencyDumps = consistencyRes.data ?? []
  const distinctDays = new Set(
    consistencyDumps.map(r => (r.confirmed_at as string).split('T')[0])
  ).size
  const consistencyScore = Math.round((distinctDays / 30) * 100)

  // ── Money ─────────────────────────────────────────────────────────────────
  const spentThisMonth = (spendMonthRes.data ?? []).reduce((s, r) => s + (r.amount ?? 0), 0)
  const spentLastMonth = (spendLastRes.data ?? []).reduce((s, r) => s + (r.amount ?? 0), 0)

  // ── Daily activity sparkline (last 7 days, count per day) ─────────────────
  const activityDumps = activityRes.data ?? []
  const dayCounts: number[] = last7.map(dateStr => {
    return activityDumps.filter(r =>
      (r.confirmed_at as string).startsWith(dateStr)
    ).length
  })

  return NextResponse.json({
    streak: { current: currentStreak, longest: longestStreak },
    brainDumps: { allTime: dumpsAllTime, thisWeek: dumpsThisWeek },
    weekly: { thisWeek: dumpsThisWeek, lastWeek: dumpsLastWeek, delta: weeklyDelta },
    tasks: { completed: tasksCompleted, total: tasksTotal, pct: tasksPct },
    consistency: { score: consistencyScore, daysActive: distinctDays },
    money: { thisMonth: Math.round(spentThisMonth * 100) / 100, lastMonth: Math.round(spentLastMonth * 100) / 100 },
    dailyActivity: dayCounts,   // [day-6, day-5, ..., today]
  })
}
