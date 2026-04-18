import { createClient } from './server'

// ── Constants ─────────────────────────────────────────────────────────────────

export const SPORT_KEYWORDS = [
  'basketball', 'cricket', 'soccer', 'football', 'tennis', 'badminton',
  'swimming', 'cycling', 'running', 'volleyball', 'baseball', 'hockey',
  'golf', 'table tennis', 'squash', 'rugby', 'handball', 'lacrosse',
  'ping pong', 'pickleball', 'padel', 'biking', 'surfing', 'skateboarding',
  'skiing', 'snowboarding', 'martial arts', 'boxing', 'mma', 'wrestling',
  'gymnastics', 'dance', 'crossfit', 'hiking', 'rowing', 'climbing',
]

export function isSportType(type: string | null): boolean {
  if (!type) return false
  const lower = type.toLowerCase().trim()
  return SPORT_KEYWORDS.some(k => lower.includes(k))
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SportsSession {
  id: string
  date: string
  type: string
  duration: number | null
  notes: string | null
}

export interface SportsStats {
  totalSessions: number
  sessionsThisWeek: number
  mostPlayedSport: string | null
  currentStreak: number
}

export interface SportBreakdown {
  type: string
  count: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function startOfWeek(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

function computeStreak(dates: string[]): number {
  if (!dates.length) return 0
  const daySet = new Set(dates)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let streak = 0
  const cursor = new Date(today)

  // Allow streak to start from yesterday if nothing logged today
  const todayStr = today.toISOString().split('T')[0]
  if (!daySet.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1)
  }

  while (true) {
    const key = cursor.toISOString().split('T')[0]
    if (!daySet.has(key)) break
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getSportsStats(userId: string): Promise<SportsStats> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('workout_logs')
    .select('date, type')
    .eq('user_id', userId)
    .not('type', 'is', null)

  const sportLogs = (logs ?? []).filter(l => isSportType(l.type))

  if (!sportLogs.length) {
    return { totalSessions: 0, sessionsThisWeek: 0, mostPlayedSport: null, currentStreak: 0 }
  }

  const weekStart = startOfWeek()
  const sessionsThisWeek = sportLogs.filter(l => l.date >= weekStart).length

  // Most played sport
  const countMap = new Map<string, number>()
  for (const l of sportLogs) {
    const key = l.type!.toLowerCase()
    countMap.set(key, (countMap.get(key) ?? 0) + 1)
  }
  let mostPlayedSport: string | null = null
  let maxCount = 0
  for (const [type, count] of countMap) {
    if (count > maxCount) {
      maxCount = count
      mostPlayedSport = type.charAt(0).toUpperCase() + type.slice(1)
    }
  }

  const currentStreak = computeStreak(sportLogs.map(l => l.date))

  return {
    totalSessions: sportLogs.length,
    sessionsThisWeek,
    mostPlayedSport,
    currentStreak,
  }
}

export async function getSportsSessions(userId: string, limit = 20): Promise<SportsSession[]> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('workout_logs')
    .select('id, date, type, duration, notes')
    .eq('user_id', userId)
    .not('type', 'is', null)
    .order('date', { ascending: false })

  return (logs ?? [])
    .filter(l => isSportType(l.type))
    .slice(0, limit) as SportsSession[]
}

export async function getSportBreakdown(userId: string): Promise<SportBreakdown[]> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('workout_logs')
    .select('type')
    .eq('user_id', userId)
    .not('type', 'is', null)

  const countMap = new Map<string, number>()
  for (const l of logs ?? []) {
    if (!isSportType(l.type)) continue
    const key = l.type!.toLowerCase()
    const label = key.charAt(0).toUpperCase() + key.slice(1)
    countMap.set(label, (countMap.get(label) ?? 0) + 1)
  }

  return Array.from(countMap.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
}
