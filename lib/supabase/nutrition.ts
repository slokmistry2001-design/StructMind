import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface NutritionStats {
  totalMealsLogged: number
  avgDailyCalories: number
  avgDailyProtein: number
  avgDailyCarbs: number
  avgDailyFat: number
  daysTracked: number
}

export interface DayGroup {
  date: string
  totalCalories: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  mealCount: number
  waterGlasses: number
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getNutritionStats(userId: string): Promise<NutritionStats> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('nutrition_logs')
    .select('date, calories, protein, carbs, fat')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (!logs?.length) {
    return {
      totalMealsLogged: 0,
      avgDailyCalories: 0,
      avgDailyProtein: 0,
      avgDailyCarbs: 0,
      avgDailyFat: 0,
      daysTracked: 0,
    }
  }

  // Group by date to compute per-day totals
  const dayMap = new Map<string, { calories: number; protein: number; carbs: number; fat: number }>()
  for (const log of logs) {
    const existing = dayMap.get(log.date) ?? { calories: 0, protein: 0, carbs: 0, fat: 0 }
    dayMap.set(log.date, {
      calories: existing.calories + (log.calories ?? 0),
      protein:  existing.protein  + (log.protein  ?? 0),
      carbs:    existing.carbs    + (log.carbs     ?? 0),
      fat:      existing.fat      + (log.fat       ?? 0),
    })
  }

  const daysTracked = dayMap.size
  let sumCal = 0, sumProt = 0, sumCarbs = 0, sumFat = 0
  for (const day of dayMap.values()) {
    sumCal   += day.calories
    sumProt  += day.protein
    sumCarbs += day.carbs
    sumFat   += day.fat
  }

  return {
    totalMealsLogged: logs.length,
    avgDailyCalories: daysTracked ? Math.round(sumCal   / daysTracked) : 0,
    avgDailyProtein:  daysTracked ? Math.round(sumProt  / daysTracked) : 0,
    avgDailyCarbs:    daysTracked ? Math.round(sumCarbs / daysTracked) : 0,
    avgDailyFat:      daysTracked ? Math.round(sumFat   / daysTracked) : 0,
    daysTracked,
  }
}

export async function getNutritionByDate(userId: string, limit = 30): Promise<DayGroup[]> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('nutrition_logs')
    .select('date, calories, protein, carbs, fat, water_glasses')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (!logs?.length) return []

  // Group by date
  const dayMap = new Map<string, DayGroup>()
  for (const log of logs) {
    const existing = dayMap.get(log.date)
    if (existing) {
      existing.totalCalories += log.calories     ?? 0
      existing.totalProtein  += log.protein      ?? 0
      existing.totalCarbs    += log.carbs        ?? 0
      existing.totalFat      += log.fat          ?? 0
      existing.mealCount     += 1
      existing.waterGlasses  += log.water_glasses ?? 0
    } else {
      dayMap.set(log.date, {
        date:          log.date,
        totalCalories: log.calories      ?? 0,
        totalProtein:  log.protein       ?? 0,
        totalCarbs:    log.carbs         ?? 0,
        totalFat:      log.fat           ?? 0,
        mealCount:     1,
        waterGlasses:  log.water_glasses ?? 0,
      })
    }
  }

  // Already ordered newest-first from query; preserve that order, cap at limit
  return Array.from(dayMap.values()).slice(0, limit)
}
