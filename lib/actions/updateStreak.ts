'use client'

import { createClient } from '@/lib/supabase/client'

export async function updateStreak(userId: string, flowName = 'global'): Promise<void> {
  const supabase = createClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: existing } = await supabase
    .from('user_streaks')
    .select('*')
    .eq('user_id', userId)
    .eq('flow_name', flowName)
    .single()

  if (!existing) {
    await supabase.from('user_streaks').insert({
      user_id: userId, flow_name: flowName,
      current_streak: 1, longest_streak: 1, last_entry_date: today,
    })
    return
  }

  if (existing.last_entry_date === today) return // already counted today

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]

  const newStreak = existing.last_entry_date === yesterdayStr ? existing.current_streak + 1 : 1
  const newLongest = Math.max(newStreak, existing.longest_streak)

  await supabase.from('user_streaks').update({
    current_streak: newStreak,
    longest_streak: newLongest,
    last_entry_date: today,
    updated_at: new Date().toISOString(),
  }).eq('user_id', userId).eq('flow_name', flowName)
}
