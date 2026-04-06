import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const { original, edited, userId } = await req.json() as {
      original: string
      edited: string
      userId: string
    }

    if (!original?.trim() || !edited?.trim() || !userId) {
      return NextResponse.json({ corrections_saved: 0 })
    }

    // Tokenize both into words
    const tokenize = (text: string) =>
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s'-]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 2)

    const origWords = tokenize(original)
    const editWords = tokenize(edited)

    // Find changed word pairs using simple diff (positional matching on shorter seq)
    const corrections: Array<{ wrong: string; corrected: string }> = []
    const minLen = Math.min(origWords.length, editWords.length)

    for (let i = 0; i < minLen; i++) {
      const ow = origWords[i]
      const ew = editWords[i]
      if (
        ow !== ew &&
        ow.length > 2 &&
        ew.length > 2 &&
        // skip purely numeric changes
        !/^\d+$/.test(ow) &&
        !/^\d+$/.test(ew)
      ) {
        corrections.push({ wrong: ow, corrected: ew })
      }
    }

    if (corrections.length === 0) {
      return NextResponse.json({ corrections_saved: 0 })
    }

    const supabase = await createClient()

    // Upsert all corrections
    const upserts = corrections.map(({ wrong, corrected }) =>
      supabase.from('voice_corrections').upsert(
        { user_id: userId, wrong, corrected, count: 1 },
        {
          onConflict: 'user_id,wrong',
          ignoreDuplicates: false,
        }
      )
    )

    // Run sequentially to avoid race conditions on count increment
    let saved = 0
    for (const upsert of upserts) {
      const { error } = await upsert
      if (!error) saved++
    }

    return NextResponse.json({ corrections_saved: saved })
  } catch (err) {
    console.error('[/api/brain-dump/corrections]', err)
    return NextResponse.json({ corrections_saved: 0 })
  }
}
