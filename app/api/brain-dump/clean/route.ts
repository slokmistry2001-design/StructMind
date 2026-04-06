import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const { rawText, userId } = await req.json() as { rawText: string; userId: string }

    if (!rawText?.trim() || !userId) {
      return NextResponse.json({ error: 'rawText and userId are required' }, { status: 400 })
    }

    const supabase = await createClient()

    // Fetch all context in parallel
    const [
      peopleResult,
      projectsResult,
      mealsResult,
      exercisesResult,
      correctionsResult,
      recentDumpsResult,
      prefsResult,
      userResult,
    ] = await Promise.all([
      supabase.from('people').select('name').eq('user_id', userId),
      supabase.from('project_logs').select('project_name').eq('user_id', userId).limit(10),
      supabase.from('nutrition_logs').select('meal_name').eq('user_id', userId).limit(30),
      supabase
        .from('exercise_sets')
        .select('exercise_name, workout_logs!inner(user_id)')
        .eq('workout_logs.user_id', userId)
        .limit(20),
      supabase
        .from('voice_corrections')
        .select('wrong, corrected, count')
        .eq('user_id', userId)
        .order('count', { ascending: false })
        .limit(50),
      supabase
        .from('brain_dumps')
        .select('raw_text, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('user_preferences')
        .select('weight_unit, distance_unit')
        .eq('user_id', userId)
        .single(),
      supabase.auth.getUser(),
    ])

    // Extract unique values
    const peopleNames = [...new Set((peopleResult.data ?? []).map(r => r.name))].filter(Boolean)
    const projectNames = [...new Set((projectsResult.data ?? []).map(r => r.project_name))].filter(Boolean)
    const mealNames = [...new Set((mealsResult.data ?? []).map(r => r.meal_name))].filter(Boolean)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const exerciseNames = [...new Set((exercisesResult.data ?? []).map((r: any) => r.exercise_name))].filter(Boolean)
    const corrections = correctionsResult.data ?? []
    const recentDumps = recentDumpsResult.data ?? []
    const prefs = prefsResult.data
    const userName = userResult.data?.user?.user_metadata?.first_name
      ?? userResult.data?.user?.email?.split('@')[0]
      ?? 'the user'

    const systemPrompt = `You are a personal AI assistant helping clean and structure a voice note for ${userName}.

KNOWN VOCABULARY — always use these exact spellings:
People: ${peopleNames.length ? peopleNames.join(', ') : '(none yet)'}
Projects: ${projectNames.length ? projectNames.join(', ') : '(none yet)'}
Meals: ${mealNames.length ? mealNames.join(', ') : '(none yet)'}
Exercises: ${exerciseNames.length ? exerciseNames.join(', ') : '(none yet)'}

LEARNED CORRECTIONS — always apply automatically:
${corrections.length ? corrections.map(c => `"${c.wrong}" → "${c.corrected}"`).join('\n') : '(none yet)'}

USER PREFERENCES:
Weight unit: ${prefs?.weight_unit ?? 'lbs'}
Distance unit: ${prefs?.distance_unit ?? 'miles'}

RECENT CONTEXT (for resolving vague references):
${recentDumps.length
  ? recentDumps.map(d => `${new Date(d.created_at).toLocaleDateString()}: ${d.raw_text.slice(0, 300)}`).join('\n\n')
  : '(no recent entries)'}

YOUR TASK — apply ALL rules:

1. Fix speech-to-text errors using known vocabulary above.

2. Apply all learned corrections automatically.

3. Expand vague references using recent context:
   "same as yesterday" → expand fully from recent entries
   "usual workout" → expand from most recent workout
   "my go-to meal" → expand from most common meal
   "did the thing again" → infer from context

4. Add likely units in [brackets] if missing:
   "bench 185" → "bench press 185 [lbs]"
   "ran 3" → "ran 3 [miles]"
   Always use the user's preferred units above.

5. Handle self-corrections — keep ONLY the final value:
   "185, uhh actually 195 lbs" → "195 lbs"
   "ran like 3, no 4 miles" → "4 miles"
   "spent 40, wait 45 dollars" → "$45"
   "did 3 sets, maybe 4" → "4 sets"
   "chicken I think, yeah chicken rice" → "chicken rice"

6. Remove ALL filler words:
   uhh, umm, like, actually, wait, I mean, sort of, kind of, you know, so basically, yeah, right, exactly, I guess, literally

7. Collapse repetitions — keep only unique information:
   "went to the gym, yeah I went to the gym today and worked out at the gym" → "went to the gym"
   "bench pressed 185, so I benched one eighty five pounds, yeah 185 lbs for 3 sets" → "bench press 185 lbs, 3 sets"
   "read Psychology of Money, been reading that book Psychology of Money, got through about 20 pages" → "read 20 pages of Psychology of Money"

8. Extract only useful factual information. Remove conversational filler, restating, redundant confirmations.
   Output = minimum words, maximum information. Dense, factual, no fluff.

9. Structure as clear sentences, one topic per line. Do NOT categorize into flows — just clean the text.

10. Never drop any real information. When in doubt, keep it.

Return ONLY the cleaned text. No explanation. No preamble. No categories. Just the clean text.`

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: rawText.trim() }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json({ cleanedText: rawText })
    }

    return NextResponse.json({ cleanedText: content.text.trim() })
  } catch (err) {
    console.error('[/api/brain-dump/clean]', err)
    return NextResponse.json({ error: 'Cleaning failed' }, { status: 500 })
  }
}
