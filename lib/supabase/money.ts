import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Expense {
  id: string
  date: string
  description: string | null
  amount: number | null
  category: string | null
}

export interface MoneyStats {
  totalThisMonth: number
  totalThisWeek: number
  topCategory: string | null
  expenseCount: number
}

export interface CategoryBreakdown {
  category: string
  total: number
  count: number
}

export interface DayGroup {
  date: string
  expenses: Expense[]
  dayTotal: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function startOfMonth(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function startOfWeek(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getMoneyStats(userId: string): Promise<MoneyStats> {
  const supabase = await createClient()

  const [{ data: monthly }, { data: weekly }] = await Promise.all([
    supabase.from('expenses').select('amount, category').eq('user_id', userId).gte('date', startOfMonth()),
    supabase.from('expenses').select('amount').eq('user_id', userId).gte('date', startOfWeek()),
  ])

  const m = monthly ?? []
  const w = weekly ?? []

  const totalThisMonth = m.reduce((sum, e) => sum + (e.amount ?? 0), 0)
  const totalThisWeek  = w.reduce((sum, e) => sum + (e.amount ?? 0), 0)

  const catCounts: Record<string, number> = {}
  for (const e of m) {
    if (e.category) catCounts[e.category] = (catCounts[e.category] ?? 0) + 1
  }
  const topCategory = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  return { totalThisMonth, totalThisWeek, topCategory, expenseCount: m.length }
}

export async function getExpenses(userId: string): Promise<Expense[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(200)
  return (data ?? []) as Expense[]
}

export function getCategoryBreakdown(expenses: Expense[]): CategoryBreakdown[] {
  const map: Record<string, { total: number; count: number }> = {}
  for (const e of expenses) {
    const key = e.category ?? 'Other'
    if (!map[key]) map[key] = { total: 0, count: 0 }
    map[key].total += e.amount ?? 0
    map[key].count += 1
  }
  return Object.entries(map)
    .map(([category, { total, count }]) => ({ category, total, count }))
    .sort((a, b) => b.total - a.total)
}

export function groupByDay(expenses: Expense[]): DayGroup[] {
  const map: Record<string, Expense[]> = {}
  for (const e of expenses) {
    if (!map[e.date]) map[e.date] = []
    map[e.date].push(e)
  }
  return Object.entries(map)
    .map(([date, exps]) => ({
      date,
      expenses: exps,
      dayTotal: exps.reduce((s, e) => s + (e.amount ?? 0), 0),
    }))
    .sort((a, b) => b.date.localeCompare(a.date))
}
