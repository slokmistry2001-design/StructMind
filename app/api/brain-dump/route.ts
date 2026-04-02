import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { BRAIN_DUMP_SYSTEM_PROMPT, BRAIN_DUMP_MODEL } from '@/lib/prompts/brainDumpParser'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json()

    if (!text || typeof text !== 'string' || !text.trim()) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 })
    }

    const message = await client.messages.create({
      model: BRAIN_DUMP_MODEL,
      max_tokens: 2048,
      system: BRAIN_DUMP_SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: text.trim() }
      ],
    })

    const raw = message.content[0]
    if (raw.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response type from Claude' }, { status: 500 })
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(raw.text)
    } catch {
      return NextResponse.json(
        { error: 'Claude returned invalid JSON', raw: raw.text },
        { status: 500 }
      )
    }

    return NextResponse.json({ parsed })
  } catch (err) {
    console.error('[/api/brain-dump]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
