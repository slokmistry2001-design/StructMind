'use client';

import { createClient } from '@/lib/supabase/client';
import type { ConfirmItem, ParsedDump } from '@/types/brainDump';
import { updateStreak } from './updateStreak';

export async function saveBrainDump(
  rawText: string,
  parsedDump: ParsedDump,
  confirmedItems: ConfirmItem[],
): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const uid = user.id;
  const today = new Date().toISOString().split('T')[0];

  // 1. Insert brain_dump record
  const { data: dumpRow, error: dumpErr } = await supabase
    .from('brain_dumps')
    .insert({ user_id: uid, raw_text: rawText, parsed_json: parsedDump, confirmed_at: new Date().toISOString() })
    .select('id')
    .single();
  if (dumpErr) throw dumpErr;
  void dumpRow; // reserved for future linking

  // Separate items by flow
  const byFlow: Record<string, ConfirmItem[]> = {};
  for (const item of confirmedItems) {
    if (!byFlow[item.flow]) byFlow[item.flow] = [];
    byFlow[item.flow].push(item);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inserts: PromiseLike<any>[] = [];

  // ── Health ────────────────────────────────────────────────────────────────
  if (byFlow.health?.length) {
    // Find workout-summary item (no exercise_name in rawData)
    const workoutItem = byFlow.health.find(i => i.rawData?.type === 'workout_log' || i.rawData?.type === 'sleep');
    const exercises = byFlow.health.filter(i => i.rawData?.type === 'exercise');
    const sleepItem = byFlow.health.find(i => i.rawData?.type === 'sleep');
    const workoutSummary = byFlow.health.find(i => i.rawData?.type === 'workout_log');

    // Insert workout_log if there are exercises or a workout summary
    if (workoutSummary || exercises.length > 0) {
      inserts.push(
        supabase.from('workout_logs').insert({
          user_id: uid,
          date: today,
          type: (workoutSummary?.rawData?.workout_type as string) ?? null,
          notes: null,
        }).select('id').single().then(({ data, error }) => {
          if (error) throw error;
          if (!data || exercises.length === 0) return;
          return supabase.from('exercise_sets').insert(
            exercises.map(e => ({
              workout_id: data.id,
              exercise_name: e.rawData!.exercise_name as string,
              weight: e.rawData!.weight as number | null,
              reps: e.rawData!.reps as number | null,
              sets: e.rawData!.sets as number | null,
            }))
          );
        })
      );
    }

    // Sleep is stored as workout_log with type='sleep' + duration
    if (sleepItem) {
      inserts.push(
        supabase.from('workout_logs').insert({
          user_id: uid,
          date: today,
          type: 'sleep',
          duration: sleepItem.rawData!.duration as number,
        })
      );
    }
  }

  // ── Nutrition ─────────────────────────────────────────────────────────────
  if (byFlow.nutrition?.length) {
    inserts.push(
      supabase.from('nutrition_logs').insert(
        byFlow.nutrition.map(i => ({
          user_id: uid,
          date: today,
          meal_name: i.rawData!.meal_name as string,
          protein: i.rawData!.protein as number | null,
          calories: i.rawData!.calories as number | null,
          meal_type: i.rawData!.meal_type as string | null,
        }))
      )
    );
  }

  // ── Money ─────────────────────────────────────────────────────────────────
  if (byFlow.money?.length) {
    inserts.push(
      supabase.from('expenses').insert(
        byFlow.money.map(i => ({
          user_id: uid,
          date: today,
          description: i.rawData!.description as string,
          amount: i.rawData!.amount as number,
          category: i.rawData!.category as string | null,
        }))
      )
    );
  }

  // ── Reading ───────────────────────────────────────────────────────────────
  if (byFlow.reading?.length) {
    inserts.push(
      ...byFlow.reading.map(i =>
        supabase.from('books').upsert(
          { user_id: uid, title: i.rawData!.title as string, notes: i.rawData!.notes as string | null, status: 'reading' },
          { onConflict: 'user_id,title', ignoreDuplicates: false }
        )
      )
    );
  }

  // ── Music ─────────────────────────────────────────────────────────────────
  if (byFlow.music?.length) {
    inserts.push(
      supabase.from('songs').insert(
        byFlow.music.map(i => ({
          user_id: uid,
          name: i.rawData!.name as string,
          artist: i.rawData!.artist as string | null,
        }))
      )
    );
  }

  // ── Sports ────────────────────────────────────────────────────────────────
  if (byFlow.sports?.length) {
    inserts.push(
      supabase.from('workout_logs').insert(
        byFlow.sports.map(i => ({
          user_id: uid,
          date: today,
          type: i.rawData!.workout_type as string,
          notes: i.rawData!.notes as string | null,
        }))
      )
    );
  }

  // ── People ────────────────────────────────────────────────────────────────
  if (byFlow.people?.length) {
    inserts.push(
      ...byFlow.people.map(i =>
        supabase
          .from('people')
          .upsert(
            { user_id: uid, name: i.rawData!.name as string },
            { onConflict: 'user_id,name', ignoreDuplicates: true }
          )
          .select('id')
          .single()
          .then(({ data, error }) => {
            if (error) throw error;
            if (!data) return;
            return supabase.from('interactions').insert({
              user_id: uid,
              person_id: data.id,
              date: today,
              note: i.rawData!.context as string | null,
            });
          })
      )
    );
  }

  // ── Work ──────────────────────────────────────────────────────────────────
  if (byFlow.work?.length) {
    inserts.push(
      supabase.from('work_logs').insert(
        byFlow.work.map(i => ({
          user_id: uid,
          date: today,
          notes: i.rawData!.notes as string | null,
          wins: i.rawData!.wins as string | null,
          blockers: i.rawData!.blockers as string | null,
        }))
      )
    );
  }

  // ── Projects ──────────────────────────────────────────────────────────────
  if (byFlow.projects?.length) {
    inserts.push(
      supabase.from('project_logs').insert(
        byFlow.projects.map(i => ({
          user_id: uid,
          date: today,
          project_name: (i.rawData!.project ?? i.rawData!.milestone ?? 'Untitled Project') as string,
          milestone: i.rawData!.milestone as string | null,
          notes: i.rawData!.notes as string | null,
        }))
      )
    );
  }

  // ── Academic ──────────────────────────────────────────────────────────────
  if (byFlow.academic?.length) {
    inserts.push(
      supabase.from('academic_logs').insert(
        byFlow.academic.map(i => ({
          user_id: uid,
          date: today,
          course: i.rawData!.course as string | null,
          notes: i.rawData!.notes as string | null,
        }))
      )
    );
  }

  // ── Goals ─────────────────────────────────────────────────────────────────
  if (byFlow.goal?.length) {
    inserts.push(
      supabase.from('goals').insert(
        byFlow.goal.map(i => ({
          user_id: uid,
          text: i.rawData!.text as string,
          flow: i.rawData!.flow as string | null,
          current_best: i.rawData!.current_best as string | null,
        }))
      )
    );
  }

  // ── Todos ─────────────────────────────────────────────────────────────────
  if (byFlow.todo?.length) {
    inserts.push(
      supabase.from('todos').insert(
        byFlow.todo.map(i => ({
          user_id: uid,
          text: i.rawData!.text as string,
          flow: i.rawData!.detected_flow as string | null,
          category: (i.rawData!.category as string) ?? 'short_term',
          due_date: i.rawData!.due_date as string | null,
          sort_order: 0,
        }))
      )
    );
  }

  // ── Pinned Note ───────────────────────────────────────────────────────────
  if (byFlow.pinned_note?.length) {
    // Only the last pinned_note wins (upsert by user_id)
    const last = byFlow.pinned_note[byFlow.pinned_note.length - 1];
    inserts.push(
      supabase.from('pinned_notes').upsert(
        { user_id: uid, text: last.rawData!.text as string, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      )
    );
  }

  // ── Journal ───────────────────────────────────────────────────────────────
  if (byFlow.journal?.length) {
    inserts.push(
      supabase.from('journal_entries').insert(
        byFlow.journal.map(i => ({
          user_id: uid,
          date: today,
          mood: i.rawData!.mood as string | null,
          text: i.rawData!.text as string | null,
        }))
      )
    );
  }

  const results = await Promise.allSettled(inserts.map(i => Promise.resolve(i)));
  const failed = results.filter(r => r.status === 'rejected');
  if (failed.length > 0) {
    const reasons = (failed as PromiseRejectedResult[]).map(f => String(f.reason)).join('; ');
    throw new Error(`Some items failed to save: ${reasons}`);
  }

  // Update global streak on every successful Brain Dump save
  await updateStreak(uid, 'global').catch(() => {/* non-fatal */});
}
