'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface StreakData {
  current: number
  longest: number
  lastDate: string | null
  loading: boolean
}

export function useStreak(flowName = 'global'): StreakData {
  const [data, setData] = useState<StreakData>({ current: 0, longest: 0, lastDate: null, loading: true })

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { setData(d => ({ ...d, loading: false })); return }
      supabase
        .from('user_streaks')
        .select('current_streak, longest_streak, last_entry_date')
        .eq('user_id', user.id)
        .eq('flow_name', flowName)
        .single()
        .then(({ data: row }) => {
          setData({
            current: row?.current_streak ?? 0,
            longest: row?.longest_streak ?? 0,
            lastDate: row?.last_entry_date ?? null,
            loading: false,
          })
        })
    })
  }, [flowName])

  return data
}
