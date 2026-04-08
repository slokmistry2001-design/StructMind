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

  const [wk, nt, ex, je, al, wl, pl, sg, bk, bd] = await Promise.all([
    supabase.from('workout_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('nutrition_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('expenses').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('journal_entries').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('academic_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('work_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('project_logs').select('date').eq('user_id', userId).gte('date', weekStart).lte('date', weekEnd),
    supabase.from('songs').select('created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('books').select('created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('brain_dumps').select('confirmed_at').eq('user_id', userId).not('confirmed_at', 'is', null).gte('confirmed_at', tsStart).lte('confirmed_at', tsEnd),
  ])

  ;[wk, nt, ex, je, al, wl, pl].forEach(({ data }) => data?.forEach(r => bump(r.date)))
  sg.data?.forEach(r => bump((r as { created_at: string }).created_at))
  bk.data?.forEach(r => bump((r as { created_at: string }).created_at))
  bd.data?.forEach(r => {
    const d = (r as { confirmed_at: string }).confirmed_at.slice(0, 10)
    bump((r as { confirmed_at: string }).confirmed_at)
    eodSigned[d] = true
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

  // Tables with a DATE column — query in parallel
  const [wk, nt, ex, je, al, wl, pl] = await Promise.all([
    supabase.from('workout_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('nutrition_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('expenses').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('journal_entries').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('academic_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('work_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('project_logs').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
  ])
  ;[wk, nt, ex, je, al, wl, pl].forEach(({ data }) => data?.forEach(r => bump(r.date)))

  // Tables with timestamp columns
  const tsStart = `${startDate}T00:00:00`
  const tsEnd   = `${endDate}T23:59:59`

  const [sg, bk, bd] = await Promise.all([
    supabase.from('songs').select('created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('books').select('created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('brain_dumps').select('confirmed_at').eq('user_id', userId).not('confirmed_at', 'is', null).gte('confirmed_at', tsStart).lte('confirmed_at', tsEnd),
  ])
  sg.data?.forEach(r => bump((r as { created_at: string }).created_at))
  bk.data?.forEach(r => bump((r as { created_at: string }).created_at))
  bd.data?.forEach(r => bump((r as { confirmed_at: string }).confirmed_at))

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

  const [wk, nt, ex, je, al, wl, pl, sg, bk, bd] = await Promise.all([
    supabase.from('workout_logs').select('type, duration, notes').eq('user_id', userId).eq('date', date),
    supabase.from('nutrition_logs').select('meal_name, meal_type, calories').eq('user_id', userId).eq('date', date),
    supabase.from('expenses').select('description, amount, category').eq('user_id', userId).eq('date', date),
    supabase.from('journal_entries').select('mood, tag').eq('user_id', userId).eq('date', date),
    supabase.from('academic_logs').select('course, assignment').eq('user_id', userId).eq('date', date),
    supabase.from('work_logs').select('notes, wins').eq('user_id', userId).eq('date', date),
    supabase.from('project_logs').select('project_name, milestone').eq('user_id', userId).eq('date', date),
    supabase.from('songs').select('name, artist, type, created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('books').select('title, author, status, created_at').eq('user_id', userId).gte('created_at', tsStart).lte('created_at', tsEnd),
    supabase.from('brain_dumps').select('confirmed_at').eq('user_id', userId).not('confirmed_at', 'is', null).gte('confirmed_at', tsStart).lte('confirmed_at', tsEnd),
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

  ex.data?.forEach(r => entries.push({
    flow: 'Money', flowColor: '#7A8AAA',
    type: r.category ?? 'Expense',
    detail: [r.description, r.amount != null ? `$${Number(r.amount).toFixed(2)}` : ''].filter(Boolean).join(' · '),
    time: '',
  }))

  je.data?.forEach(r => entries.push({
    flow: 'Journal', flowColor: '#8B6DB8',
    type: 'Journal',
    detail: [r.mood ? `Mood: ${r.mood}` : '', r.tag ?? ''].filter(Boolean).join(' · '),
    time: '',
  }))

  al.data?.forEach(r => entries.push({
    flow: 'Academic', flowColor: '#3A8A8A',
    type: r.course ?? 'Study',
    detail: r.assignment ?? '',
    time: '',
  }))

  wl.data?.forEach(r => entries.push({
    flow: 'Work', flowColor: '#3A5F8A',
    type: 'Work Log',
    detail: r.wins ?? r.notes ?? '',
    time: '',
  }))

  pl.data?.forEach(r => entries.push({
    flow: 'Projects', flowColor: '#7A4A8A',
    type: r.project_name ?? 'Project',
    detail: r.milestone ?? '',
    time: '',
  }))

  ;(sg.data as Array<{ name: string | null; artist: string | null; type: string | null; created_at: string }> | null)
    ?.forEach(r => entries.push({
      flow: 'Music', flowColor: '#3D6B45',
      type: r.type ?? 'Song',
      detail: [r.name, r.artist].filter(Boolean).join(' · '),
      time: fmtTime(r.created_at),
    }))

  ;(bk.data as Array<{ title: string | null; author: string | null; status: string | null; created_at: string }> | null)
    ?.forEach(r => entries.push({
      flow: 'Reading', flowColor: '#8AAA5A',
      type: r.status ?? 'Book',
      detail: [r.title, r.author].filter(Boolean).join(' · '),
      time: fmtTime(r.created_at),
    }))

  ;(bd.data as Array<{ confirmed_at: string }> | null)
    ?.forEach(r => entries.push({
      flow: 'Brain Dump', flowColor: '#9C4A32',
      type: 'Brain Dump',
      detail: 'Multi-flow entry',
      time: fmtTime(r.confirmed_at),
    }))

  return entries
}
