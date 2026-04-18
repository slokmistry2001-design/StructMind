import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const VALID_TABLES = new Set([
  'workout_logs',
  'nutrition_logs',
  'books',
  'expenses',
  'academic_logs',
  'work_logs',
  'project_logs',
  'songs',
  'journal_entries',
])

export async function PATCH(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { table?: string; id?: string; fields?: Record<string, unknown> }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { table, id, fields } = body
  if (!table || !VALID_TABLES.has(table)) {
    return NextResponse.json({ error: 'Invalid or missing table' }, { status: 400 })
  }
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
  if (!fields || typeof fields !== 'object' || Object.keys(fields).length === 0) {
    return NextResponse.json({ error: 'fields is required' }, { status: 400 })
  }

  try {
    const { error } = await supabase
      .from(table)
      .update(fields)
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw new Error(error.message)
    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
