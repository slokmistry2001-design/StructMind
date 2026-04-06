import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'

const openaiClient = new OpenAI()

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as File | null
    const userId = formData.get('userId') as string | null

    if (!audio || audio.size === 0) {
      return NextResponse.json({ error: 'audio is required' }, { status: 400 })
    }

    // Build vocabulary hint from user data if userId provided
    let vocabularyHint = 'StructMind'

    if (userId) {
      try {
        const supabase = await createClient()

        const [
          userResult,
          peopleResult,
          exercisesResult,
          mealsResult,
          projectsResult,
        ] = await Promise.all([
          supabase.auth.getUser(),
          supabase.from('people').select('name').eq('user_id', userId),
          supabase
            .from('exercise_sets')
            .select('exercise_name, workout_logs!inner(user_id)')
            .eq('workout_logs.user_id', userId)
            .limit(20),
          supabase.from('nutrition_logs').select('meal_name').eq('user_id', userId).limit(30),
          supabase.from('project_logs').select('project_name').eq('user_id', userId).limit(10),
        ])

        const userName = userResult.data?.user?.user_metadata?.first_name
          ?? userResult.data?.user?.email?.split('@')[0]
          ?? ''
        const peopleNames = [...new Set((peopleResult.data ?? []).map(r => r.name))].filter(Boolean)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const exerciseNames = [...new Set((exercisesResult.data ?? []).map((r: any) => r.exercise_name))].filter(Boolean)
        const mealNames = [...new Set((mealsResult.data ?? []).map(r => r.meal_name))].filter(Boolean)
        const projectNames = [...new Set((projectsResult.data ?? []).map(r => r.project_name))].filter(Boolean)

        const parts = [
          'StructMind',
          userName,
          ...peopleNames,
          ...exerciseNames,
          ...mealNames,
          ...projectNames,
        ].filter(Boolean)

        vocabularyHint = parts.join(', ')
      } catch {
        // Vocabulary fetch failed — proceed without hints
      }
    }

    const transcription = await openaiClient.audio.transcriptions.create({
      model: 'whisper-1',
      file: audio,
      prompt: vocabularyHint,
    })

    return NextResponse.json({ transcript: transcription.text })
  } catch (err) {
    console.error('[/api/transcribe]', err)
    return NextResponse.json({ error: 'Transcription failed' }, { status: 500 })
  }
}
