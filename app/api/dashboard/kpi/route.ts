import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 300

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
  d.setDate(0)
  return isoDate(d)
}

/** Monday of the current ISO week */
function currentWeekMonday(): string {
  const d = new Date()
  const day = d.getDay() // 0=Sun
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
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
  const monday = currentWeekMonday()

  // Build last-7 date strings for sparklines (oldest → newest)
  const last7: string[] = []
  for (let i = 6; i >= 0; i--) last7.push(daysAgo(i))

  // Build Mon–Sun of current week
  const weekDays: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday + 'T12:00:00')
    d.setDate(d.getDate() + i)
    weekDays.push(isoDate(d))
  }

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
    firstDumpRes,
    lastDumpRes,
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

    // 4. Brain dumps last week
    supabase
      .from('brain_dumps')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid)
      .gte('confirmed_at', prevWeekStart + 'T00:00:00')
      .lte('confirmed_at', prevWeekEnd + 'T23:59:59'),

    // 5. Tasks — completed + due_date + completed_at
    supabase
      .from('todos')
      .select('completed, due_date, completed_at')
      .eq('user_id', uid),

    // 6. Consistency — confirmed dumps in last 30 days
    supabase
      .from('brain_dumps')
      .select('confirmed_at')
      .eq('user_id', uid)
      .gte('confirmed_at', thirtyDaysAgo + 'T00:00:00')
      .not('confirmed_at', 'is', null),

    // 7. Spend this month — amount + category
    supabase
      .from('expenses')
      .select('amount, category')
      .eq('user_id', uid)
      .gte('date', monthStart),

    // 8. Spend last month
    supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', uid)
      .gte('date', lastMonthStart)
      .lte('date', lastMonthEnd),

    // 9. Activity last 7 days
    supabase
      .from('brain_dumps')
      .select('confirmed_at')
      .eq('user_id', uid)
      .gte('confirmed_at', last7[0] + 'T00:00:00')
      .not('confirmed_at', 'is', null),

    // 10. First ever brain dump (for avg/week calculation)
    supabase
      .from('brain_dumps')
      .select('confirmed_at')
      .eq('user_id', uid)
      .not('confirmed_at', 'is', null)
      .order('confirmed_at', { ascending: true })
      .limit(1)
      .single(),

    // 11. Most recent brain dump (for days-ago)
    supabase
      .from('brain_dumps')
      .select('confirmed_at')
      .eq('user_id', uid)
      .not('confirmed_at', 'is', null)
      .order('confirmed_at', { ascending: false })
      .limit(1)
      .single(),
  ])

  // ── Streak ────────────────────────────────────────────────────────────────
  const currentStreak = streakRes.data?.current_streak ?? 0
  const longestStreak = streakRes.data?.longest_streak ?? 0

  // ── Brain dumps ───────────────────────────────────────────────────────────
  const dumpsAllTime = dumpsAllRes.count ?? 0
  const dumpsThisWeek = dumpsWeekRes.count ?? 0
  const dumpsLastWeek = dumpsWeekPrevRes.count ?? 0
  const weeklyDelta = dumpsThisWeek - dumpsLastWeek

  // Avg dumps/week since first dump
  let avgDumpsPerWeek = 0
  if (firstDumpRes.data?.confirmed_at) {
    const weeksElapsed = Math.max(
      1,
      (Date.now() - new Date(firstDumpRes.data.confirmed_at as string).getTime()) / (7 * 86_400_000),
    )
    avgDumpsPerWeek = Math.round((dumpsAllTime / weeksElapsed) * 10) / 10
  }

  // Days since last dump
  let lastDumpDaysAgo = -1
  if (lastDumpRes.data?.confirmed_at) {
    lastDumpDaysAgo = Math.floor(
      (Date.now() - new Date(lastDumpRes.data.confirmed_at as string).getTime()) / 86_400_000,
    )
  }

  // ── Tasks ─────────────────────────────────────────────────────────────────
  const allTasks = tasksRes.data ?? []
  const tasksTotal = allTasks.length
  const tasksCompleted = allTasks.filter(t => t.completed).length
  const tasksPct = tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0

  const completedThisWeek = tasksRes.data?.filter(t =>
    t.completed === true &&
    t.completed_at &&
    new Date(t.completed_at as string) >= new Date(weekStart)
  ).length ?? 0

  const overdueCount = allTasks.filter(t =>
    !t.completed && t.due_date && (t.due_date as string) < today
  ).length

  // ── Consistency ───────────────────────────────────────────────────────────
  const consistencyDumps = consistencyRes.data ?? []
  const distinctDays = new Set(
    consistencyDumps.map(r => (r.confirmed_at as string).split('T')[0])
  ).size
  const consistencyScore = Math.round((distinctDays / 30) * 100)

  // Days logged this calendar month (from consistency data)
  const currentMonthPrefix = monthStart.slice(0, 7) // "YYYY-MM"
  const daysThisMonth = new Set(
    consistencyDumps
      .map(r => (r.confirmed_at as string).split('T')[0])
      .filter(d => d.startsWith(currentMonthPrefix))
  ).size

  // ── Money ─────────────────────────────────────────────────────────────────
  const spendRows = spendMonthRes.data ?? []
  const spentThisMonth = spendRows.reduce((s, r) => s + (r.amount ?? 0), 0)
  const spentLastMonth = (spendLastRes.data ?? []).reduce((s, r) => s + (r.amount ?? 0), 0)
  const transactionCount = spendRows.length

  // Top spending category
  const catCounts: Record<string, number> = {}
  for (const row of spendRows) {
    if (row.category) catCounts[row.category] = (catCounts[row.category] ?? 0) + 1
  }
  const topCategory = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  // ── Daily activity sparkline (last 7 days, count per day) ─────────────────
  const activityDumps = activityRes.data ?? []
  const dayCounts: number[] = last7.map(dateStr =>
    activityDumps.filter(r => (r.confirmed_at as string).startsWith(dateStr)).length
  )

  // Today's entry count (from activityDumps)
  const todayEntryCount = activityDumps.filter(r =>
    (r.confirmed_at as string).startsWith(today)
  ).length

  // Daily activity dots: Mon–Sun of current week (true if any dump that day)
  const dumpDates = new Set(activityDumps.map(r => (r.confirmed_at as string).split('T')[0]))
  const dailyActivityDots: boolean[] = weekDays.map(d => dumpDates.has(d))

  return NextResponse.json({
    streak: { current: currentStreak ?? 0, longest: longestStreak ?? 0 },
    brainDumps: {
      allTime: dumpsAllTime ?? 0,
      thisWeek: dumpsThisWeek ?? 0,
      avgPerWeek: avgDumpsPerWeek ?? 0,
      lastDaysAgo: lastDumpDaysAgo ?? -1,
    },
    weekly: { thisWeek: dumpsThisWeek ?? 0, lastWeek: dumpsLastWeek ?? 0, delta: weeklyDelta ?? 0 },
    tasks: {
      completed: tasksCompleted ?? 0,
      completedThisWeek: completedThisWeek ?? 0,
      total: tasksTotal ?? 0,
      pct: tasksPct ?? 0,
      overdue: overdueCount ?? 0,
    },
    consistency: {
      score: consistencyScore ?? 0,
      daysActive: distinctDays ?? 0,
      daysThisMonth: daysThisMonth ?? 0,
    },
    money: {
      thisMonth: Math.round((spentThisMonth ?? 0) * 100) / 100,
      lastMonth: Math.round((spentLastMonth ?? 0) * 100) / 100,
      transactions: transactionCount ?? 0,
      topCategory: topCategory ?? null,
    },
    dailyActivity: dayCounts ?? [0, 0, 0, 0, 0, 0, 0],
    dailyActivityDots: dailyActivityDots ?? [false, false, false, false, false, false, false],
    todayEntryCount: todayEntryCount ?? 0,
  })
}
