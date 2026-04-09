import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getEodReview, saveEodReview } from '@/lib/supabase/eod'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const date = req.nextUrl.searchParams.get('date')
  if (!date || !DATE_RE.test(date)) {
    return NextResponse.json({ error: 'Missing or invalid date param (YYYY-MM-DD)' }, { status: 400 })
  }

  try {
    const review = await getEodReview(user.id, date)
    return NextResponse.json(review)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const date = body.date as string | undefined
  if (!date || !DATE_RE.test(date)) {
    return NextResponse.json({ error: 'Missing or invalid date (YYYY-MM-DD)' }, { status: 400 })
  }

  try {
    await saveEodReview(user.id, {
      date,
      is_signed: body.is_signed as boolean | undefined,
      day_rating: body.day_rating as number | null | undefined,
      mood: body.mood as string | null | undefined,
      wins: body.wins as string[] | undefined,
      blockers: body.blockers as string[] | undefined,
      gratitude: body.gratitude as string | null | undefined,
      reflection: body.reflection as string | null | undefined,
      missing_flows: body.missing_flows as string[] | undefined,
    })

    if (body.is_signed === true) {
      revalidatePath('/api/eod/unsigned')
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
