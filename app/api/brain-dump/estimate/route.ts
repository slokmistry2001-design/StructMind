import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

type EstimateType = 'book_pages' | 'calories_burned'

interface BookPagesPayload {
  type: 'book_pages'
  title: string
  author?: string
}

interface CaloriesBurnedPayload {
  type: 'calories_burned'
  exercise: string
  duration_min: number
  sets?: number
  reps?: number
  weight_lbs?: number
  bodyweight_kg?: number
}

type Payload = BookPagesPayload | CaloriesBurnedPayload

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Payload

    if (!body.type) {
      return NextResponse.json({ error: 'type is required' }, { status: 400 })
    }

    let prompt = ''

    if (body.type === 'book_pages') {
      const { title, author } = body as BookPagesPayload
      if (!title) return NextResponse.json({ error: 'title is required' }, { status: 400 })
      prompt = `What is the total page count of "${title}"${author ? ` by ${author}` : ''}? Return only a number. If unsure, give your best estimate. No explanation.`
    } else if (body.type === 'calories_burned') {
      const { exercise, duration_min, sets, reps, weight_lbs, bodyweight_kg } = body as CaloriesBurnedPayload
      if (!exercise || !duration_min) {
        return NextResponse.json({ error: 'exercise and duration_min are required' }, { status: 400 })
      }
      const bwLbs = bodyweight_kg ? Math.round(bodyweight_kg * 2.205) : 170
      prompt = `Estimate calories burned for:
Exercise: ${exercise}
Duration: ${duration_min} minutes
${sets != null ? `Sets: ${sets}` : ''}
${reps != null ? `Reps: ${reps}` : ''}
${weight_lbs != null ? `Weight: ${weight_lbs} lbs` : ''}
User bodyweight: ~${bwLbs} lbs
Return only a whole number. No explanation.`
    } else {
      return NextResponse.json({ error: 'unknown type' }, { status: 400 })
    }

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 20,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0]
    if (raw.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response' }, { status: 500 })
    }

    const num = parseInt(raw.text.trim().replace(/[^0-9]/g, ''), 10)
    if (isNaN(num)) {
      return NextResponse.json({ error: 'Could not parse number', raw: raw.text }, { status: 500 })
    }

    return NextResponse.json({ value: num })
  } catch (err) {
    console.error('[/api/brain-dump/estimate]', err)
    return NextResponse.json({ error: 'Estimate failed' }, { status: 500 })
  }
}
