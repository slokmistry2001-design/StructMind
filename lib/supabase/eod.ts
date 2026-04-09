import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export type UnsignedDay = {
  date: string
  entryCount: number
  flowCount: number
  hasMissingData: boolean
}

export type EodReview = {
  id: string
  date: string
  is_signed: boolean
  signed_at: string | null
  reopened_at: string | null
  reopen_reason: string | null
  day_rating: number | null
  mood: string | null
  wins: string[]
  blockers: string[]
  gratitude: string | null
  reflection: string | null
  missing_flows: string[]
}

export type EodRecurringTask = {
  id: string
  task: string
  is_active: boolean
}

export type EodMemoryNote = {
  id: string
  note: string
  date: string
  created_at: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function isoDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return isoDate(d)
}

// ── Queries ───────────────────────────────────────────────────────────────────

/**
 * Returns days in the last 30 days that have at least 1 entry across any flow
 * table but no signed eod_review.
 */
export async function getUnsignedDays(userId: string): Promise<UnsignedDay[]> {
  const supabase = await createClient()
  const start = daysAgo(29)
  const today = isoDate(new Date())

  // Fetch all 10 flow tables in parallel for the last 30 days
  const [
    workoutRes,
    nutritionRes,
    booksRes,
    songsRes,
    expensesRes,
    journalRes,
    peopleRes,
    interactionsRes,
    academicRes,
    workRes,
    projectRes,
    brainDumpRes,
    signedRes,
  ] = await Promise.all([
    supabase.from('workout_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('nutrition_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('books').select('started_at').eq('user_id', userId).gte('started_at', start),
    supabase.from('songs').select('created_at').eq('user_id', userId).gte('created_at', start + 'T00:00:00'),
    supabase.from('expenses').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('journal_entries').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('people').select('created_at').eq('user_id', userId).gte('created_at', start + 'T00:00:00'),
    supabase.from('interactions').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('academic_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('work_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('project_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('brain_dumps').select('confirmed_at').eq('user_id', userId).gte('confirmed_at', start + 'T00:00:00').not('confirmed_at', 'is', null),
    supabase.from('eod_reviews').select('date').eq('user_id', userId).eq('is_signed', true).gte('date', start).lte('date', today),
  ])

  // Build a set of already-signed dates
  const signedDates = new Set((signedRes.data ?? []).map(r => r.date as string))

  // Accumulate entry counts per date per flow
  type DayData = { counts: Record<string, number>; flows: Set<string> }
  const days: Record<string, DayData> = {}

  function bump(dateStr: string, flow: string) {
    if (!dateStr) return
    const d = dateStr.split('T')[0]
    if (d < start || d > today) return
    if (!days[d]) days[d] = { counts: {}, flows: new Set() }
    days[d].counts[flow] = (days[d].counts[flow] ?? 0) + 1
    days[d].flows.add(flow)
  }

  for (const r of workoutRes.data ?? [])       bump(r.date as string, 'health')
  for (const r of nutritionRes.data ?? [])      bump(r.date as string, 'nutrition')
  for (const r of booksRes.data ?? [])          bump((r.started_at as string), 'reading')
  for (const r of songsRes.data ?? [])          bump((r.created_at as string), 'music')
  for (const r of expensesRes.data ?? [])       bump(r.date as string, 'money')
  for (const r of journalRes.data ?? [])        bump(r.date as string, 'journal')
  for (const r of peopleRes.data ?? [])         bump((r.created_at as string), 'people')
  for (const r of interactionsRes.data ?? [])   bump(r.date as string, 'people')
  for (const r of academicRes.data ?? [])       bump(r.date as string, 'academic')
  for (const r of workRes.data ?? [])           bump(r.date as string, 'work')
  for (const r of projectRes.data ?? [])        bump(r.date as string, 'projects')
  for (const r of brainDumpRes.data ?? [])      bump((r.confirmed_at as string), 'brain_dump')

  const result: UnsignedDay[] = []
  for (const [date, data] of Object.entries(days)) {
    if (signedDates.has(date)) continue
    const entryCount = Object.values(data.counts).reduce((a, b) => a + b, 0)
    const flowCount = data.flows.size
    // hasMissingData = has brain dumps but fewer than 3 flows logged
    const hasMissingData = data.flows.has('brain_dump') && flowCount < 3
    result.push({ date, entryCount, flowCount, hasMissingData })
  }

  // Newest first
  result.sort((a, b) => b.date.localeCompare(a.date))
  return result
}

/** Get full EOD review for a specific date, or null if none exists. */
export async function getEodReview(userId: string, date: string): Promise<EodReview | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('eod_reviews')
    .select('id, date, is_signed, signed_at, reopened_at, reopen_reason, day_rating, mood, wins, blockers, gratitude, reflection, missing_flows')
    .eq('user_id', userId)
    .eq('date', date)
    .single()

  if (error || !data) return null
  return {
    ...data,
    wins: data.wins ?? [],
    blockers: data.blockers ?? [],
    missing_flows: data.missing_flows ?? [],
  } as EodReview
}

/** Upsert an EOD review. When is_signed = true, also sets signed_at. */
export async function saveEodReview(
  userId: string,
  payload: {
    date: string
    is_signed?: boolean
    day_rating?: number | null
    mood?: string | null
    wins?: string[]
    blockers?: string[]
    gratitude?: string | null
    reflection?: string | null
    missing_flows?: string[]
  }
): Promise<void> {
  const supabase = await createClient()
  const row: Record<string, unknown> = {
    user_id: userId,
    date: payload.date,
    is_signed: payload.is_signed ?? false,
    day_rating: payload.day_rating ?? null,
    mood: payload.mood ?? null,
    wins: payload.wins ?? [],
    blockers: payload.blockers ?? [],
    gratitude: payload.gratitude ?? null,
    reflection: payload.reflection ?? null,
    missing_flows: payload.missing_flows ?? [],
  }
  if (payload.is_signed) {
    row.signed_at = new Date().toISOString()
  }

  const { error } = await supabase
    .from('eod_reviews')
    .upsert(row, { onConflict: 'user_id,date' })

  if (error) throw new Error(error.message)
}

/** Get all recurring tasks for a user. */
export async function getRecurringTasks(userId: string): Promise<EodRecurringTask[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('eod_recurring_tasks')
    .select('id, task, is_active')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  return (data ?? []) as EodRecurringTask[]
}

/** Add a new recurring task. */
export async function addRecurringTask(userId: string, task: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('eod_recurring_tasks')
    .insert({ user_id: userId, task, is_active: true })
  if (error) throw new Error(error.message)
}

/** Toggle the active state of a recurring task. */
export async function toggleRecurringTask(
  userId: string,
  taskId: string,
  isActive: boolean
): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('eod_recurring_tasks')
    .update({ is_active: isActive })
    .eq('id', taskId)
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
}

/** Get memory notes for a specific date. */
export async function getMemoryNotes(userId: string, date: string): Promise<EodMemoryNote[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('eod_memory_notes')
    .select('id, note, date, created_at')
    .eq('user_id', userId)
    .eq('date', date)
    .order('created_at', { ascending: true })
  return (data ?? []) as EodMemoryNote[]
}

/** Add a memory note for a specific date. */
export async function addMemoryNote(userId: string, date: string, note: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('eod_memory_notes')
    .insert({ user_id: userId, date, note })
  if (error) throw new Error(error.message)
}
