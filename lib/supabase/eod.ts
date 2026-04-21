import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export type WorkoutLog = {
  id: string; date: string; type: string | null; duration: number | null; notes: string | null
}
export type NutritionLog = {
  id: string; date: string; meal_name: string; calories: number | null; protein: number | null; meal_type: string | null
}
export type BookEntry = {
  id: string; title: string; author: string | null; status: string | null; started_at: string | null
}
export type Expense = {
  id: string; date: string; description: string | null; amount: number | null; category: string | null
}
export type AcademicLog = {
  id: string; date: string; course: string | null; assignment: string | null; notes: string | null
}
export type WorkLog = {
  id: string; date: string; notes: string | null; wins: string[] | null; blockers: string[] | null
}
export type ProjectLog = {
  id: string; date: string; project_name: string | null; milestone: string | null; notes: string | null
}
export type SongEntry = {
  id: string; name: string; artist: string | null; mood: string | null; created_at: string
}
export type PersonEntry = {
  id: string; name: string; relationship: string | null
}
export type JournalEntry = {
  id: string; date: string; mood: string | null; text: string | null; gratitude: string | null; tag: string | null
}

export type DayEntries = {
  health: WorkoutLog[]
  nutrition: NutritionLog[]
  books: BookEntry[]
  expenses: Expense[]
  academic: AcademicLog[]
  work: WorkLog[]
  projects: ProjectLog[]
  songs: SongEntry[]
  people: PersonEntry[]
  journal: JournalEntry[]
}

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

  // Live flows only — hidden flow tables excluded from unsigned-day calculation
  const [
    workoutRes,
    nutritionRes,
    booksRes,
    workRes,
    signedRes,
  ] = await Promise.all([
    supabase.from('workout_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('nutrition_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
    supabase.from('books').select('started_at').eq('user_id', userId).gte('started_at', start),
    supabase.from('work_logs').select('date').eq('user_id', userId).gte('date', start).lte('date', today),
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

  for (const r of workoutRes.data ?? [])   bump(r.date as string, 'health')
  for (const r of nutritionRes.data ?? []) bump(r.date as string, 'nutrition')
  for (const r of booksRes.data ?? [])     bump((r.started_at as string), 'reading')
  for (const r of workRes.data ?? [])      bump(r.date as string, 'work')

  const result: UnsignedDay[] = []
  for (const [date, data] of Object.entries(days)) {
    if (signedDates.has(date)) continue
    const entryCount = Object.values(data.counts).reduce((a, b) => a + b, 0)
    const flowCount = data.flows.size
    const hasMissingData = flowCount < 2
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

/** Fetch all entries across 10 flow tables for a specific date. */
export async function getDayEntries(userId: string, date: string): Promise<DayEntries> {
  const supabase = await createClient()
  const dateStart = date + 'T00:00:00'
  const dateEnd   = date + 'T23:59:59'

  // Live flows only — hidden flow tables return empty arrays (data still captured silently)
  const [healthRes, nutritionRes, booksRes, workRes] = await Promise.all([
    supabase.from('workout_logs').select('id, date, type, duration, notes')
      .eq('user_id', userId).eq('date', date),
    supabase.from('nutrition_logs').select('id, date, meal_name, calories, protein, meal_type')
      .eq('user_id', userId).eq('date', date),
    supabase.from('books').select('id, title, author, status, started_at')
      .eq('user_id', userId).gte('started_at', dateStart).lte('started_at', dateEnd),
    supabase.from('work_logs').select('id, date, notes, wins, blockers')
      .eq('user_id', userId).eq('date', date),
  ])

  return {
    health:    (healthRes.data    ?? []) as WorkoutLog[],
    nutrition: (nutritionRes.data ?? []) as NutritionLog[],
    books:     (booksRes.data     ?? []) as BookEntry[],
    expenses:  [] as Expense[],
    academic:  [] as AcademicLog[],
    work:      (workRes.data      ?? []) as WorkLog[],
    projects:  [] as ProjectLog[],
    songs:     [] as SongEntry[],
    people:    [] as PersonEntry[],
    journal:   [] as JournalEntry[],
  }
}

/** Returns flow names the user has ever logged at least one entry in. */
export async function getFlowsLoggedBefore(userId: string): Promise<string[]> {
  const supabase = await createClient()

  // Live flows only — "Did you..." prompts only for flows the user has ever used
  const [healthRes, nutritionRes, booksRes, workRes] = await Promise.all([
    supabase.from('workout_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('nutrition_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('books').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('work_logs').select('id', { count: 'exact', head: true }).eq('user_id', userId),
  ])

  const flows: string[] = []
  if ((healthRes.count    ?? 0) > 0) flows.push('health')
  if ((nutritionRes.count ?? 0) > 0) flows.push('nutrition')
  if ((booksRes.count     ?? 0) > 0) flows.push('reading')
  if ((workRes.count      ?? 0) > 0) flows.push('work')
  return flows
}
