import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const client = new OpenAI()

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as File | null

    if (!audio || audio.size === 0) {
      return NextResponse.json({ error: 'audio is required' }, { status: 400 })
    }

    const transcription = await client.audio.transcriptions.create({
      model: 'whisper-1',
      file: audio,
    })

    return NextResponse.json({ transcript: transcription.text })
  } catch (err) {
    console.error('[/api/transcribe]', err)
    return NextResponse.json({ error: 'Transcription failed' }, { status: 500 })
  }
}
