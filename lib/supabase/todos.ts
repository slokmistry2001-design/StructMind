import { createClient } from '@/lib/supabase/client'

export interface Todo {
  id: string
  user_id: string
  text: string
  flow: string | null
  category: 'short_term' | 'long_term'
  due_date: string | null
  completed: boolean
  completed_at: string | null
  created_at: string
  sort_order: number
}

export async function getTodos(userId: string): Promise<Todo[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('user_id', userId)
    .eq('completed', false)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function addTodo(
  userId: string,
  text: string,
  flow: string | null,
  category: 'short_term' | 'long_term',
  due_date: string | null,
): Promise<Todo> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('todos')
    .insert({ user_id: userId, text, flow, category, due_date, sort_order: Date.now() })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function completeTodo(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase
    .from('todos')
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function getCompletedToday(userId: string): Promise<Todo[]> {
  const supabase = createClient()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('user_id', userId)
    .eq('completed', true)
    .gte('completed_at', `${today}T00:00:00.000Z`)
    .lte('completed_at', `${today}T23:59:59.999Z`)
    .order('completed_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getCompletedArchive(userId: string): Promise<Todo[]> {
  const supabase = createClient()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('user_id', userId)
    .eq('completed', true)
    .lt('completed_at', `${today}T00:00:00.000Z`)
    .order('completed_at', { ascending: false })
    .limit(20)
  if (error) throw error
  return data ?? []
}
