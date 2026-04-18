import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export type BookStatus = 'reading' | 'finished' | 'want_to_read'

export interface Book {
  id: string
  title: string
  author: string | null
  status: BookStatus
  genre: string | null
  rating: number | null
  notes: string | null
  started_at: string | null
  finished_at: string | null
}

export interface CurrentBook extends Book {
  daysSinceStarted: number
}

export interface ReadingStats {
  booksFinished: number
  currentlyReading: number
  wantToRead: number
  avgReadingDaysPerWeek: number
  pagesThisWeek: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function startOfWeek(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getReadingStats(userId: string): Promise<ReadingStats> {
  const supabase = await createClient()

  const { data: books } = await supabase
    .from('books')
    .select('status, started_at, finished_at')
    .eq('user_id', userId)

  if (!books?.length) {
    return {
      booksFinished: 0,
      currentlyReading: 0,
      wantToRead: 0,
      avgReadingDaysPerWeek: 0,
      pagesThisWeek: 0,
    }
  }

  const booksFinished    = books.filter(b => b.status === 'finished').length
  const currentlyReading = books.filter(b => b.status === 'reading').length
  const wantToRead       = books.filter(b => b.status === 'want_to_read').length

  // Avg reading days/week: based on how many weeks have had an active book
  // Approximate: total days any book was "reading" (started → finished or today)
  const now = Date.now()
  let totalReadingDays = 0
  let earliestStart: number | null = null

  for (const b of books) {
    if (!b.started_at) continue
    const start = new Date(b.started_at + 'T00:00:00').getTime()
    if (earliestStart === null || start < earliestStart) earliestStart = start
    const end = b.finished_at
      ? new Date(b.finished_at + 'T00:00:00').getTime()
      : now
    totalReadingDays += Math.max(0, Math.ceil((end - start) / 86_400_000))
  }

  let avgReadingDaysPerWeek = 0
  if (earliestStart !== null) {
    const totalWeeks = Math.max(1, (now - earliestStart) / (7 * 86_400_000))
    avgReadingDaysPerWeek = Math.round((totalReadingDays / totalWeeks) * 10) / 10
  }

  return {
    booksFinished,
    currentlyReading,
    wantToRead,
    avgReadingDaysPerWeek,
    pagesThisWeek: 0, // books table has no page-count; kept for future
  }
}

export async function getBooks(userId: string): Promise<Book[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('books')
    .select('id, title, author, status, genre, rating, notes, started_at, finished_at')
    .eq('user_id', userId)
    .order('started_at', { ascending: false, nullsFirst: false })

  return (data ?? []) as Book[]
}

export async function getCurrentBook(userId: string): Promise<CurrentBook | null> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('books')
    .select('id, title, author, status, genre, rating, notes, started_at, finished_at')
    .eq('user_id', userId)
    .eq('status', 'reading')
    .order('started_at', { ascending: false })
    .limit(1)
    .single()

  if (!data) return null

  const daysSinceStarted = data.started_at
    ? Math.floor((Date.now() - new Date(data.started_at + 'T00:00:00').getTime()) / 86_400_000)
    : 0

  return { ...(data as Book), daysSinceStarted }
}
