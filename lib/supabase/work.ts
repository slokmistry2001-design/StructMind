import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface WorkLog {
  id: string
  date: string
  notes: string | null
  wins: string | null
  blockers: string | null
}

export interface WorkStats {
  logsThisWeek: number
  winsThisWeek: number
  openBlockers: number
  lastLoggedDate: string | null
  winsStreak: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function startOfWeek(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

function hasContent(s: string | null): boolean {
  return !!s && s.trim().length > 0
}

// Consecutive calendar days (Mon→today) with a win logged, counting backward
function computeWinsStreak(logs: WorkLog[]): number {
  const daysWithWins = new Set(
    logs.filter(l => hasContent(l.wins)).map(l => l.date)
  )
  if (!daysWithWins.size) return 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = today.toISOString().split('T')[0]

  const cursor = new Date(today)
  // Allow streak to start from yesterday if no win today
  if (!daysWithWins.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1)
  }

  let streak = 0
  while (true) {
    const key = cursor.toISOString().split('T')[0]
    if (!daysWithWins.has(key)) break
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getWorkStats(userId: string): Promise<WorkStats> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('work_logs')
    .select('id, date, wins, blockers')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (!logs?.length) {
    return { logsThisWeek: 0, winsThisWeek: 0, openBlockers: 0, lastLoggedDate: null, winsStreak: 0 }
  }

  const weekStart = startOfWeek()
  const thisWeek = logs.filter(l => l.date >= weekStart)
  const logsThisWeek = thisWeek.length
  const winsThisWeek = thisWeek.filter(l => hasContent(l.wins)).length

  // Open blockers: most recent log entry that has a blocker
  // (simple heuristic: any log in the last 7 days with a blocker)
  const recentWithBlockers = logs
    .filter(l => hasContent(l.blockers))
    .filter(l => {
      const diffDays = (Date.now() - new Date(l.date + 'T00:00:00').getTime()) / 86_400_000
      return diffDays <= 7
    })
  const openBlockers = recentWithBlockers.length

  const lastLoggedDate = logs[0]?.date ?? null
  const winsStreak = computeWinsStreak(logs as WorkLog[])

  return { logsThisWeek, winsThisWeek, openBlockers, lastLoggedDate, winsStreak }
}

export async function getWorkLogs(userId: string, limit = 20): Promise<WorkLog[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('work_logs')
    .select('id, date, notes, wins, blockers')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit)

  return (data ?? []) as WorkLog[]
}
