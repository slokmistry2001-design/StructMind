import { createClient } from './server'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface NutritionStats {
  totalMealsLogged: number
  avgDailyCalories: number
  avgDailyProtein: number
  avgDailyCarbs: number
  avgDailyFat: number
  avgDailyWater: number
  daysTracked: number
}

export interface MealEntry {
  meal_name: string
  meal_type: string | null
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface DayGroup {
  date: string
  totalCalories: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  mealCount: number
  waterGlasses: number
  meals: MealEntry[]
}

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getNutritionStats(userId: string): Promise<NutritionStats> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('nutrition_logs')
    .select('date, calories, protein, carbs, fat, water_glasses')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (!logs?.length) {
    return {
      totalMealsLogged: 0,
      avgDailyCalories: 0,
      avgDailyProtein: 0,
      avgDailyCarbs: 0,
      avgDailyFat: 0,
      avgDailyWater: 0,
      daysTracked: 0,
    }
  }

  const dayMap = new Map<string, { calories: number; protein: number; carbs: number; fat: number; water: number }>()
  for (const log of logs) {
    const existing = dayMap.get(log.date) ?? { calories: 0, protein: 0, carbs: 0, fat: 0, water: 0 }
    dayMap.set(log.date, {
      calories: existing.calories + (log.calories      ?? 0),
      protein:  existing.protein  + (log.protein       ?? 0),
      carbs:    existing.carbs    + (log.carbs          ?? 0),
      fat:      existing.fat      + (log.fat            ?? 0),
      water:    existing.water    + (log.water_glasses  ?? 0),
    })
  }

  const daysTracked = dayMap.size
  let sumCal = 0, sumProt = 0, sumCarbs = 0, sumFat = 0, sumWater = 0
  for (const day of dayMap.values()) {
    sumCal   += day.calories
    sumProt  += day.protein
    sumCarbs += day.carbs
    sumFat   += day.fat
    sumWater += day.water
  }

  return {
    totalMealsLogged: logs.length,
    avgDailyCalories: daysTracked ? Math.round(sumCal   / daysTracked) : 0,
    avgDailyProtein:  daysTracked ? Math.round(sumProt  / daysTracked) : 0,
    avgDailyCarbs:    daysTracked ? Math.round(sumCarbs / daysTracked) : 0,
    avgDailyFat:      daysTracked ? Math.round(sumFat   / daysTracked) : 0,
    avgDailyWater:    daysTracked ? Math.round((sumWater / daysTracked) * 10) / 10 : 0,
    daysTracked,
  }
}

export async function getNutritionByDate(userId: string, limit = 30): Promise<DayGroup[]> {
  const supabase = await createClient()

  const { data: logs } = await supabase
    .from('nutrition_logs')
    .select('date, meal_name, meal_type, calories, protein, carbs, fat, water_glasses')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (!logs?.length) return []

  const dayMap = new Map<string, DayGroup>()
  for (const log of logs) {
    const meal: MealEntry = {
      meal_name:  log.meal_name  ?? 'Meal',
      meal_type:  log.meal_type  ?? null,
      calories:   log.calories   ?? 0,
      protein:    log.protein    ?? 0,
      carbs:      log.carbs      ?? 0,
      fat:        log.fat        ?? 0,
    }
    const existing = dayMap.get(log.date)
    if (existing) {
      existing.totalCalories += meal.calories
      existing.totalProtein  += meal.protein
      existing.totalCarbs    += meal.carbs
      existing.totalFat      += meal.fat
      existing.mealCount     += 1
      existing.waterGlasses  += log.water_glasses ?? 0
      existing.meals.push(meal)
    } else {
      dayMap.set(log.date, {
        date:          log.date,
        totalCalories: meal.calories,
        totalProtein:  meal.protein,
        totalCarbs:    meal.carbs,
        totalFat:      meal.fat,
        mealCount:     1,
        waterGlasses:  log.water_glasses ?? 0,
        meals:         [meal],
      })
    }
  }

  return Array.from(dayMap.values()).slice(0, limit)
}
