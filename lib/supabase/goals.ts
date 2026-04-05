import { createClient } from '@/lib/supabase/client'

export interface Goal {
  id: string
  user_id: string
  text: string
  flow: string | null
  current_best: string | null
  completed: boolean
  created_at: string
}

export async function getGoals(userId: string): Promise<Goal[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .eq('completed', false)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function addGoal(
  userId: string,
  text: string,
  flow: string | null,
  current_best: string | null,
): Promise<Goal> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('goals')
    .insert({ user_id: userId, text, flow, current_best })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateGoalBest(id: string, current_best: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase
    .from('goals')
    .update({ current_best })
    .eq('id', id)
  if (error) throw error
}
