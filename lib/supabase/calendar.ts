import { createClient } from './server'

export interface CalendarDay {
  date: string   // YYYY-MM-DD
  count: number
}

export interface WeeklyDay {
  date: string        // YYYY-MM-DD
  logCount: number
  isComplete: boolean // logCount >= 3 proxy for "enough data logged"
  isEODSigned: boolean
}

export interface DayEntry {
  flow: string
  flowColor: string
  type: string
  detail: string
  time: string   // formatted time string, empty for date-only tables
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function toDateStr(ts: string): string {
  return ts.slice(0, 10)
}

function fmtTime(ts: string): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

// ── Weekly calendar data (for WeeklyStrip) ────────────────────────────────────

export async function getWeeklyCalendarData(
  userId: string,
  weekStart: string, // YYYY-MM-DD (Monday)
): Promise<WeeklyDay[]> {
  const supabase = await createClient()

  // Compute weekEnd (Sunday)
  const startDate = new Date(weekStart + 'T12:00:00')
  const endDate   = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)
  const weekEnd = endDate.toISOString().slice(0, 10)

  const counts:    Record<string, number>  = {}
  const eodSigned: Record<string, boolean> = {}

  const bump = (dateStr: string) => {
    const d = dateStr.slice(0, 10)
    counts[d] = (counts[d] ?? 0) + 1
  }

  const tsStart = `${weekStart}T00:00:00`
  const tsEnd   = `${weekEnd}T23:59:59`

  // Live flows only: workout_logs, nutrition_logs, work_logs, books
  // Hidden flow tables (expenses, journal_entries, academic_logs, project_logs, songs) excluded
  const [wk, nt, wl, bk, bd] = await Promise.all([
    supabase.from('workout_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('nutrition_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('work_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('books').select('created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('eod_reviews').select('date, signed_at').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
  ])

  ;[wk, nt, wl].forEach(({ data }) => data?.forEach(r => bump(r.date)))
  bk.data?.forEach(r => bump((r as { created_at: string }).created_at))
  bd.data?.forEach(r => {
    const d = (r as { date: string; signed_at: string | null }).date
    if ((r as { signed_at: string | null }).signed_at) eodSigned[d] = true
  })

  const result: WeeklyDay[] = []
  const cur = new Date(weekStart + 'T12:00:00')
  for (let i = 0; i < 7; i++) {
    const d = cur.toISOString().slice(0, 10)
    const logCount = counts[d] ?? 0
    result.push({
      date: d,
      logCount,
      isComplete: logCount >= 3,
      isEODSigned: eodSigned[d] ?? false,
    })
    cur.setDate(cur.getDate() + 1)
  }
  return result
}

// ── Calendar count data ───────────────────────────────────────────────────────

export async function getCalendarData(
  userId: string,
  startDate: string,
  endDate: string,
): Promise<CalendarDay[]> {
  const supabase = await createClient()
  const counts: Record<string, number> = {}

  const bump = (dateStr: string) => {
    const d = toDateStr(dateStr)
    counts[d] = (counts[d] ?? 0) + 1
  }

  // Live flows only: workout_logs, nutrition_logs, work_logs, books
  // Hidden flow tables (expenses, journal_entries, academic_logs, project_logs, songs) excluded
  const [wk, nt, wl] = await Promise.all([
    supabase.from('workout_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('nutrition_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('work_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
  ])
  ;[wk, nt, wl].forEach(({ data }) => data?.forEach(r => bump(r.date)))

  // Books via timestamp
  const tsStart = `${startDate}T00:00:00`
  const tsEnd   = `${endDate}T23:59:59`

  const [bk] = await Promise.all([
    supabase.from('books').select('created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
  ])
  bk.data?.forEach(r => bump((r as { created_at: string }).created_at))

  // Build full range array (every day between start and end)
  const result: CalendarDay[] = []
  const cur = new Date(startDate + 'T12:00:00')
  const end = new Date(endDate + 'T12:00:00')
  while (cur <= end) {
    const d = cur.toISOString().slice(0, 10)
    result.push({ date: d, count: counts[d] ?? 0 })
    cur.setDate(cur.getDate() + 1)
  }
  return result
}

// ── Day entries for modal ─────────────────────────────────────────────────────

export async function getDayEntries(userId: string, date: string): Promise<DayEntry[]> {
  const supabase = await createClient()
  const entries: DayEntry[] = []

  const tsStart = `${date}T00:00:00`
  const tsEnd   = `${date}T23:59:59`

  // Live flows only — hidden flow tables excluded from DayModal
  const [wk, nt, wl, bk] = await Promise.all([
    supabase.from('workout_logs').select('type, duration, notes').eq('user_id', userId).eq('date', date),
    supabase.from('nutrition_logs').select('meal_name, meal_type, calories').eq('user_id', userId).eq('date', date),
    supabase.from('work_logs').select('notes, wins').eq('user_id', userId).eq('date', date),
    supabase.from('books').select('title, author, status, created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
  ])

  wk.data?.forEach(r => entries.push({
    flow: 'Health', flowColor: '#B84A4A',
    type: r.type ?? 'Workout',
    detail: r.duration ? `${r.duration} min` : (r.notes ?? ''),
    time: '',
  }))

  nt.data?.forEach(r => entries.push({
    flow: 'Nutrition', flowColor: '#B8A83A',
    type: r.meal_type ?? 'Meal',
    detail: [r.meal_name, r.calories ? `${r.calories} cal` : ''].filter(Boolean).join(' · '),
    time: '',
  }))

  wl.data?.forEach(r => entries.push({
    flow: 'Work', flowColor: '#3A5F8A',
    type: 'Work Log',
    detail: r.wins ?? r.notes ?? '',
    time: '',
  }))

  ;(bk.data as Array<{ title: string | null; author: string | null; status: string | null; created_at: string }> | null)
    ?.forEach(r => entries.push({
      flow: 'Reading', flowColor: '#8AAA5A',
      type: r.status ?? 'Book',
      detail: [r.title, r.author].filter(Boolean).join(' · '),
      time: fmtTime(r.created_at),
    }))

  return entries
}
