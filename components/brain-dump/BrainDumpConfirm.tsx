'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  type ParsedDump,
  type ConfirmItem,
  type FlowKey,
  FLOW_CONFIG,
  flattenParsed,
} from '@/types/brainDump';
import { createClient } from '@/lib/supabase/client';
import { isFlowLive } from '@/lib/flows/config';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface OptionBtn {
  label: string;
  value: string | number;
  isEstimate?: boolean;
}

type QuestionKind = 'single' | 'exercise' | 'nutrition' | 'suggestion';

interface Question {
  id: string;
  entryId: string;
  field: string;
  kind: QuestionKind;
  text: string;
  // single
  options: OptionBtn[];
  answered?: { label: string; value: string | number; isEstimate: boolean };
  // exercise combined
  weightOptions?: OptionBtn[];
  setsOptions?: OptionBtn[];
  repsOptions?: OptionBtn[];
  answeredWeight?: number;
  answeredSets?: number;
  answeredReps?: number;
  // nutrition combined
  calOptions?: OptionBtn[];
  proOptions?: OptionBtn[];
  answeredCal?: number;
  calIsEstimate?: boolean;
  answeredPro?: number;
  proIsEstimate?: boolean;
  // suggestion
  lastWeight?: number;
  lastSets?: number;
  lastReps?: number;
  suggestionAccepted?: boolean;
  suggestionDismissed?: boolean;
}

interface UserPrefs {
  weight_unit?: string;
  distance_unit?: string;
  height_cm?: number | null;
  weight_kg?: number | null;
  age?: number | null;
  gender?: string | null;
}

interface RecentContext {
  exerciseWeights: Record<string, number[]>;
  exerciseLastSet: Record<string, { weight: number; sets: number; reps: number }>;
  mealMacros: Record<string, { calories: number; protein: number }>;
  expenseCategories: string[];
  prefs: UserPrefs;
  needsBodyStats: boolean;
}

interface BrainDumpConfirmProps {
  parsed: ParsedDump;
  onBack: () => void;
  onConfirm: (items: ConfirmItem[]) => void;
  isSaving?: boolean;
  saveError?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Flow hex (CSS vars don't resolve in inline JS comparisons)
// ─────────────────────────────────────────────────────────────────────────────

const FLOW_HEX: Record<FlowKey | string, string> = {
  health: '#3D9E8C', nutrition: '#8AAA5A', money: '#B8893A',
  reading: '#9B6FD4', music: '#3ABFBF', sports: '#C4614A',
  people: '#3D9E8C', work: '#B8893A', projects: '#C4614A',
  academic: '#9B6FD4', journal: '#3ABFBF', goal: '#9B6FD4',
  todo: '#B8893A', pinned_note: '#3ABFBF',
};

const FIXED_CATEGORIES = ['Food', 'Transport', 'Health', 'Entertainment', 'Subscriptions', 'Shopping', 'Bills', 'Other'];

// ─────────────────────────────────────────────────────────────────────────────
// Exercise-specific weight ranges
// ─────────────────────────────────────────────────────────────────────────────

function getExerciseWeightRange(name: string): number[] {
  const n = name.toLowerCase();
  if (n.includes('bench'))                           return [95, 115, 135, 155, 185, 205, 225];
  if (n.includes('cable') || n.includes('fly') || n.includes('flye')) return [20, 25, 30, 35, 40, 45, 50];
  if (n.includes('squat'))                           return [95, 115, 135, 185, 225, 275, 315];
  if (n.includes('deadlift'))                        return [135, 185, 225, 275, 315, 365];
  if (n.includes('shoulder') || n.includes('ohp') || n.includes('overhead')) return [45, 65, 85, 95, 115, 135];
  if (n.includes('curl') || n.includes('bicep'))     return [20, 25, 30, 35, 40, 45];
  if (n.includes('tricep'))                          return [30, 40, 50, 60, 70, 80];
  if (n.includes('row'))                             return [95, 115, 135, 155, 185];
  return [45, 65, 95, 115, 135, 155, 185];
}

// ─────────────────────────────────────────────────────────────────────────────
// Question generation
// ─────────────────────────────────────────────────────────────────────────────

function generateQuestions(items: ConfirmItem[], ctx: RecentContext): Question[] {
  const qs: Question[] = [];
  let seq = 0;
  const qid = () => `q-${seq++}`;

  for (const item of items) {
    if (!item.checked) continue;
    const rd = item.rawData ?? {};
    const flow = item.flow;

    // ── Health — workout duration (stays separate) ──────────────
    if (flow === 'health' && rd.type === 'workout_log' && !rd.duration) {
      qs.push({
        id: qid(), entryId: item.id, field: 'duration', kind: 'single',
        text: 'How long was your workout?',
        options: [15, 30, 45, 60, 90].map(n => ({ label: `${n} min`, value: n })),
      });
    }

    // ── Health — exercise (combined + suggestion) ────────────────
    if (flow === 'health' && rd.type === 'exercise') {
      const exName = (rd.exercise_name as string) ?? '';
      const needsAny = rd.sets == null || rd.reps == null || rd.weight == null;
      if (needsAny) {
        const lastSet = ctx.exerciseLastSet[exName.toLowerCase()];

        // Suggestion card if we have history
        if (lastSet) {
          qs.push({
            id: qid(), entryId: item.id, field: 'exercise_suggestion', kind: 'suggestion',
            text: '',
            options: [],
            lastWeight: lastSet.weight,
            lastSets: lastSet.sets,
            lastReps: lastSet.reps,
            suggestionAccepted: false,
            suggestionDismissed: false,
          });
        }

        // Combined exercise card
        const recentWts = (ctx.exerciseWeights[exName.toLowerCase()] ?? []).slice(0, 3);
        const rangeWts = getExerciseWeightRange(exName);
        const recentSet = new Set(recentWts);
        const merged = [
          ...recentWts.map(w => ({ label: `${w} lbs`, value: w })),
          { label: 'Bodyweight', value: 0 },
          ...rangeWts
            .filter(w => !recentSet.has(w))
            .map(w => ({ label: `${w} lbs`, value: w })),
        ].slice(0, 6);

        qs.push({
          id: qid(), entryId: item.id, field: 'exercise_combined', kind: 'exercise',
          text: `${exName || 'Exercise'} — details`,
          options: [],
          weightOptions: merged,
          setsOptions: [2, 3, 4, 5, 6].map(n => ({ label: `${n}`, value: n })),
          repsOptions: [6, 8, 10, 12, 15].map(n => ({ label: `${n}`, value: n })),
          answeredWeight: rd.weight != null ? (rd.weight as number) : undefined,
          answeredSets:   rd.sets  != null ? (rd.sets  as number) : undefined,
          answeredReps:   rd.reps  != null ? (rd.reps  as number) : undefined,
        });
      }
    }

    // ── Nutrition — combined cal + protein ──────────────────────
    if (flow === 'nutrition' && (rd.calories == null || rd.protein == null)) {
      const mealName = (rd.meal_name as string) ?? '';
      const prior = ctx.mealMacros[mealName.toLowerCase()];

      const calOpts: OptionBtn[] = prior?.calories
        ? [{ label: `${prior.calories} cal`, value: prior.calories, isEstimate: true }]
        : [];
      [300, 400, 500, 600, 800, 1000].forEach(c => {
        if (!prior?.calories || Math.abs(c - prior.calories) > 50) calOpts.push({ label: `${c}`, value: c });
      });

      const proOpts: OptionBtn[] = prior?.protein
        ? [{ label: `${prior.protein}g`, value: prior.protein, isEstimate: true }]
        : [];
      [15, 25, 35, 45, 55].forEach(p => {
        if (!prior?.protein || Math.abs(p - prior.protein) > 5) proOpts.push({ label: `${p}g`, value: p });
      });

      qs.push({
        id: qid(), entryId: item.id, field: 'nutrition_combined', kind: 'nutrition',
        text: `${mealName || 'Meal'} — macros`,
        options: [],
        calOptions: calOpts.slice(0, 5),
        proOptions: proOpts.slice(0, 5),
        answeredCal: rd.calories != null ? (rd.calories as number) : undefined,
        calIsEstimate: false,
        answeredPro: rd.protein  != null ? (rd.protein  as number) : undefined,
        proIsEstimate: false,
      });
    }

    // ── Money — category (+ amount if null) ─────────────────────
    if (flow === 'money') {
      if (!rd.category) {
        const recent = ctx.expenseCategories.slice(0, 3);
        const recentSet = new Set(recent.map(c => c.toLowerCase()));
        const merged = [...recent, ...FIXED_CATEGORIES.filter(c => !recentSet.has(c.toLowerCase()))].slice(0, 6);
        qs.push({
          id: qid(), entryId: item.id, field: 'category', kind: 'single',
          text: `${rd.description ?? 'Expense'} — category?`,
          options: merged.map(c => ({ label: c, value: c })),
        });
      }
      if (rd.amount == null) {
        qs.push({
          id: qid(), entryId: item.id, field: 'amount', kind: 'single',
          text: `${rd.description ?? 'Expense'} — amount?`,
          options: [5, 10, 15, 20, 30, 50].map(n => ({ label: `$${n}`, value: n })),
        });
      }
    }

    // ── Reading ─────────────────────────────────────────────────
    if (flow === 'reading') {
      if (!rd.total_pages) {
        qs.push({
          id: qid(), entryId: item.id, field: 'total_pages', kind: 'single',
          text: `Total pages in "${rd.title ?? 'this book'}"?`,
          options: [150, 200, 256, 300, 350, 400].map(n => ({ label: `${n}`, value: n })),
        });
      }
      if (!rd.session_duration) {
        qs.push({
          id: qid(), entryId: item.id, field: 'session_duration', kind: 'single',
          text: 'How long did you read?',
          options: [15, 20, 30, 45, 60].map(n => ({ label: `${n} min`, value: n })),
        });
      }
    }

    // ── Academic ────────────────────────────────────────────────
    if (flow === 'academic') {
      if (!rd.time_spent) {
        qs.push({
          id: qid(), entryId: item.id, field: 'time_spent', kind: 'single',
          text: 'How long did you study?',
          options: [
            { label: '30 min', value: '30m' }, { label: '1 hr', value: '1h' },
            { label: '1.5 hr', value: '1.5h' }, { label: '2 hr', value: '2h' },
            { label: '3 hr', value: '3h' },
          ],
        });
      }
      if (!rd.completion) {
        qs.push({
          id: qid(), entryId: item.id, field: 'completion', kind: 'single',
          text: 'Task status?',
          options: ['Started', 'In Progress', 'Completed', 'Needs Review'].map(s => ({ label: s, value: s })),
        });
      }
    }

    // ── Work ────────────────────────────────────────────────────
    if (flow === 'work') {
      if (!rd.time_spent) {
        qs.push({
          id: qid(), entryId: item.id, field: 'time_spent', kind: 'single',
          text: 'Hours worked on this?',
          options: [
            { label: '30 min', value: '30m' }, { label: '1 hr', value: '1h' },
            { label: '2 hr', value: '2h' }, { label: '3 hr', value: '3h' },
            { label: '4 hr', value: '4h' }, { label: 'Full day', value: '8h' },
          ],
        });
      }
      if (!rd.priority) {
        qs.push({
          id: qid(), entryId: item.id, field: 'priority', kind: 'single',
          text: 'Priority level?',
          options: ['Low', 'Medium', 'High', 'Urgent'].map(p => ({ label: p, value: p })),
        });
      }
    }
  }

  return qs;
}

// ─────────────────────────────────────────────────────────────────────────────
// isQuestionDone — for progress tracking
// ─────────────────────────────────────────────────────────────────────────────

function isQuestionDone(q: Question): boolean {
  if (q.kind === 'suggestion') return true; // doesn't count toward progress
  if (q.kind === 'exercise') {
    return q.answeredWeight != null && q.answeredSets != null && q.answeredReps != null;
  }
  if (q.kind === 'nutrition') {
    return q.answeredCal != null && q.answeredPro != null;
  }
  return !!q.answered;
}

function missingCount(item: ConfirmItem, questions: Question[]): number {
  return questions.filter(q => q.entryId === item.id && q.kind !== 'suggestion' && !isQuestionDone(q)).length;
}

// ─────────────────────────────────────────────────────────────────────────────
// Body stats card (one-time)
// ─────────────────────────────────────────────────────────────────────────────

interface BodyStatsCardProps {
  onSave: (s: { height_cm?: number; weight_kg?: number; age?: number; gender?: string }) => void;
}

function BodyStatsCard({ onSave }: BodyStatsCardProps) {
  const [stage, setStage] = useState<'height' | 'weight' | 'age' | 'gender' | 'done'>('height');
  const [stats, setStats] = useState<{ height_cm?: number; weight_kg?: number; age?: number; gender?: string }>({});
  const [custom, setCustom] = useState('');

  const stageConfig = {
    height: {
      text: 'Your height?',
      field: 'height_cm' as const,
      next: 'weight' as const,
      opts: [
        { label: "5'4\" (163cm)", value: 163 }, { label: "5'6\" (168cm)", value: 168 },
        { label: "5'8\" (173cm)", value: 173 }, { label: "5'10\" (178cm)", value: 178 },
        { label: "6'0\" (183cm)", value: 183 }, { label: "6'2\" (188cm)", value: 188 },
      ],
    },
    weight: {
      text: 'Your weight?',
      field: 'weight_kg' as const,
      next: 'age' as const,
      opts: [
        { label: '140 lbs (63kg)', value: 63.5 }, { label: '155 lbs (70kg)', value: 70.3 },
        { label: '170 lbs (77kg)', value: 77.1 }, { label: '185 lbs (84kg)', value: 83.9 },
        { label: '200 lbs (91kg)', value: 90.7 },
      ],
    },
    age: {
      text: 'Your age range?',
      field: 'age' as const,
      next: 'gender' as const,
      opts: [
        { label: '18–25', value: 22 }, { label: '26–30', value: 28 },
        { label: '31–35', value: 33 }, { label: '36–40', value: 38 }, { label: '40+', value: 45 },
      ],
    },
    gender: {
      text: 'Gender?',
      field: 'gender' as const,
      next: 'done' as const,
      opts: [
        { label: 'Male', value: 'Male' }, { label: 'Female', value: 'Female' }, { label: 'Other', value: 'Other' },
      ],
    },
  };

  function pick(field: keyof typeof stats, value: string | number, next: typeof stage) {
    const updated = { ...stats, [field]: value };
    setStats(updated);
    setCustom('');
    if (next === 'done') onSave(updated);
    else setStage(next);
  }

  if (stage === 'done') return null;
  const cfg = stageConfig[stage];

  return (
    <div className="bdc-body-card">
      <div className="bdc-body-header">
        <span className="bdc-body-label">For accurate calorie estimates</span>
        <span className="bdc-body-step">{['height','weight','age','gender'].indexOf(stage) + 1} / 4</span>
      </div>
      <p className="bdc-q-text">{cfg.text}</p>
      <div className="bdc-opts-row">
        {cfg.opts.map(o => (
          <button key={o.label} className="bdc-opt" type="button" onClick={() => pick(cfg.field, o.value, cfg.next)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="bdc-custom-row">
        <input
          className="bdc-custom-input"
          placeholder="Custom..."
          value={custom}
          onChange={e => setCustom(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && custom.trim()) {
              pick(cfg.field, parseFloat(custom) || custom, cfg.next);
            }
          }}
        />
        <button
          className="bdc-send-btn"
          type="button"
          onClick={() => {
            if (custom.trim()) pick(cfg.field, parseFloat(custom) || custom, cfg.next);
          }}
        >→</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SuggestionCard
// ─────────────────────────────────────────────────────────────────────────────

interface SuggestionCardProps {
  q: Question;
  item: ConfirmItem;
  onAccept: (qId: string) => void;
  onDismiss: (qId: string) => void;
}

function SuggestionCard({ q, item, onAccept, onDismiss }: SuggestionCardProps) {
  const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
  if (q.suggestionAccepted || q.suggestionDismissed) return null;
  const lastLabel = `${q.lastWeight ?? '?'} lbs × ${q.lastSets ?? '?'} sets × ${q.lastReps ?? '?'} reps`;

  return (
    <div className="bdc-suggestion-card" style={{ '--q-flow-color': flowColor } as React.CSSProperties}>
      <div className="bdc-q-card-header">
        <span className="bdc-q-flow-dot" style={{ background: flowColor }} />
        <span className="bdc-q-flow-name" style={{ color: flowColor }}>{FLOW_CONFIG[item.flow].label}</span>
        <span className="bdc-q-entry-name">{item.label}</span>
      </div>
      <div className="bdc-suggestion-body">
        <span className="bdc-suggestion-label">Last time:</span>
        <span className="bdc-suggestion-value">{lastLabel}</span>
      </div>
      <div className="bdc-suggestion-btns">
        <button className="bdc-suggestion-yes" type="button" onClick={() => onAccept(q.id)}>
          Yes, same
        </button>
        <button className="bdc-suggestion-no" type="button" onClick={() => onDismiss(q.id)}>
          No, edit
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ExerciseCard
// ─────────────────────────────────────────────────────────────────────────────

interface ExerciseCardProps {
  q: Question;
  item: ConfirmItem;
  onFieldAnswer: (qId: string, field: 'weight' | 'sets' | 'reps', value: number) => void;
  onReEdit: (qId: string) => void;
  suggestionDismissed: boolean;
  suggestionExists: boolean;
}

function ExerciseCard({ q, item, onFieldAnswer, onReEdit, suggestionDismissed, suggestionExists }: ExerciseCardProps) {
  const [customWeight, setCustomWeight] = useState('');
  const [customSets, setCustomSets] = useState('');
  const [customReps, setCustomReps] = useState('');
  const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
  const allDone = q.answeredWeight != null && q.answeredSets != null && q.answeredReps != null;

  // If suggestion exists and wasn't dismissed, hide this card
  if (suggestionExists && !suggestionDismissed) return null;

  function submitCustom(field: 'weight' | 'sets' | 'reps', raw: string, clear: () => void) {
    const n = parseFloat(raw);
    if (!isNaN(n)) { onFieldAnswer(q.id, field, n); clear(); }
  }

  const isAnswered = allDone;

  return (
    <div
      className={`bdc-q-card${isAnswered ? ' bdc-q-card--answered' : ''}`}
      style={{ '--q-flow-color': flowColor } as React.CSSProperties}
    >
      <div className="bdc-q-card-header">
        <span className="bdc-q-flow-dot" style={{ background: flowColor }} />
        <span className="bdc-q-flow-name" style={{ color: flowColor }}>{FLOW_CONFIG[item.flow].label}</span>
        <span className="bdc-q-entry-name">{item.label}</span>
      </div>
      <p className="bdc-q-text">{q.text}</p>

      {isAnswered ? (
        <div className="bdc-q-answered-row">
          <span className="bdc-q-answer-pill">
            {q.answeredWeight} lbs × {q.answeredSets} sets × {q.answeredReps} reps
          </span>
          <button className="bdc-q-edit-link" type="button" onClick={() => onReEdit(q.id)}>Edit</button>
        </div>
      ) : (
        <div className="bdc-exercise-grid">
          {(
            [
              { key: 'weight' as const, label: 'Weight', opts: q.weightOptions ?? [], answered: q.answeredWeight, custom: customWeight, setCustom: setCustomWeight },
              { key: 'sets'   as const, label: 'Sets',   opts: q.setsOptions   ?? [], answered: q.answeredSets,   custom: customSets,   setCustom: setCustomSets   },
              { key: 'reps'   as const, label: 'Reps',   opts: q.repsOptions   ?? [], answered: q.answeredReps,   custom: customReps,   setCustom: setCustomReps   },
            ] as const
          ).map(col => (
            <div key={col.key} className="bdc-ex-col">
              <div className={`bdc-ex-col-label${col.answered != null ? ' bdc-ex-col-label--done' : ''}`}>
                {col.answered != null ? (
                  <span className="bdc-ex-answered">{col.answered}{col.key === 'weight' ? ' lbs' : ''}</span>
                ) : col.label}
              </div>
              {col.answered == null && (
                <>
                  <div className="bdc-ex-pills">
                    {col.opts.slice(0, 5).map(o => (
                      <button
                        key={o.label}
                        className="bdc-ex-pill"
                        type="button"
                        onClick={() => onFieldAnswer(q.id, col.key, o.value as number)}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  <div className="bdc-custom-row">
                    <input
                      className="bdc-custom-input"
                      placeholder="Custom"
                      value={col.custom}
                      onChange={e => col.setCustom(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') submitCustom(col.key, col.custom, () => col.setCustom(''));
                      }}
                    />
                    <button
                      className="bdc-send-btn"
                      type="button"
                      onClick={() => submitCustom(col.key, col.custom, () => col.setCustom(''))}
                    >→</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NutritionCard
// ─────────────────────────────────────────────────────────────────────────────

interface NutritionCardProps {
  q: Question;
  item: ConfirmItem;
  onFieldAnswer: (qId: string, field: 'cal' | 'pro', value: number, isEstimate: boolean) => void;
  onReEdit: (qId: string) => void;
}

function NutritionCard({ q, item, onFieldAnswer, onReEdit }: NutritionCardProps) {
  const [customCal, setCustomCal] = useState('');
  const [customPro, setCustomPro] = useState('');
  const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
  const allDone = q.answeredCal != null && q.answeredPro != null;

  function submitCustom(field: 'cal' | 'pro', raw: string, clear: () => void) {
    const n = parseFloat(raw);
    if (!isNaN(n)) { onFieldAnswer(q.id, field, n, false); clear(); }
  }

  return (
    <div
      className={`bdc-q-card${allDone ? ' bdc-q-card--answered' : ''}`}
      style={{ '--q-flow-color': flowColor } as React.CSSProperties}
    >
      <div className="bdc-q-card-header">
        <span className="bdc-q-flow-dot" style={{ background: flowColor }} />
        <span className="bdc-q-flow-name" style={{ color: flowColor }}>{FLOW_CONFIG[item.flow].label}</span>
        <span className="bdc-q-entry-name">{item.label}</span>
      </div>
      <p className="bdc-q-text">{q.text}</p>

      {allDone ? (
        <div className="bdc-q-answered-row">
          <span className="bdc-q-answer-pill">
            {q.calIsEstimate ? '~' : ''}{q.answeredCal} cal · {q.proIsEstimate ? '~' : ''}{q.answeredPro}g protein
          </span>
          <button className="bdc-q-edit-link" type="button" onClick={() => onReEdit(q.id)}>Edit</button>
        </div>
      ) : (
        <div className="bdc-exercise-grid">
          {([
            { key: 'cal' as const, label: 'Calories', unit: ' cal', opts: q.calOptions ?? [], answered: q.answeredCal, isEst: q.calIsEstimate, custom: customCal, setCustom: setCustomCal },
            { key: 'pro' as const, label: 'Protein',  unit: 'g',    opts: q.proOptions ?? [], answered: q.answeredPro, isEst: q.proIsEstimate, custom: customPro, setCustom: setCustomPro },
          ]).map(col => (
            <div key={col.key} className="bdc-ex-col">
              <div className={`bdc-ex-col-label${col.answered != null ? ' bdc-ex-col-label--done' : ''}`}>
                {col.answered != null ? (
                  <span className="bdc-ex-answered">{col.isEst ? '~' : ''}{col.answered}{col.unit}</span>
                ) : col.label}
              </div>
              {col.answered == null && (
                <>
                  <div className="bdc-ex-pills">
                    {col.opts.slice(0, 5).map(o => (
                      <button
                        key={o.label}
                        className={`bdc-ex-pill${o.isEstimate ? ' bdc-ex-pill--estimate' : ''}`}
                        type="button"
                        onClick={() => onFieldAnswer(q.id, col.key, o.value as number, !!o.isEstimate)}
                      >
                        {o.isEstimate ? `~${o.label}` : o.label}
                      </button>
                    ))}
                  </div>
                  <div className="bdc-custom-row">
                    <input
                      className="bdc-custom-input"
                      placeholder="Custom"
                      value={col.custom}
                      onChange={e => col.setCustom(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') submitCustom(col.key, col.custom, () => col.setCustom(''));
                      }}
                    />
                    <button
                      className="bdc-send-btn"
                      type="button"
                      onClick={() => submitCustom(col.key, col.custom, () => col.setCustom(''))}
                    >→</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SingleQuestionCard
// ─────────────────────────────────────────────────────────────────────────────

interface SingleCardProps {
  q: Question;
  item: ConfirmItem;
  onAnswer: (q: Question, opt: OptionBtn) => void;
  onReEdit: (qId: string) => void;
}

function SingleQuestionCard({ q, item, onAnswer, onReEdit }: SingleCardProps) {
  const [customVal, setCustomVal] = useState('');
  const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
  const isAnswered = !!q.answered;

  function submitCustom() {
    if (!customVal.trim()) return;
    const numVal = parseFloat(customVal);
    onAnswer(q, { label: customVal.trim(), value: isNaN(numVal) ? customVal.trim() : numVal, isEstimate: false });
    setCustomVal('');
  }

  return (
    <div
      className={`bdc-q-card${isAnswered ? ' bdc-q-card--answered' : ''}`}
      style={{ '--q-flow-color': flowColor } as React.CSSProperties}
    >
      <div className="bdc-q-card-header">
        <span className="bdc-q-flow-dot" style={{ background: flowColor }} />
        <span className="bdc-q-flow-name" style={{ color: flowColor }}>{FLOW_CONFIG[item.flow].label}</span>
        <span className="bdc-q-entry-name">{item.label}</span>
      </div>
      <p className="bdc-q-text">{q.text}</p>

      {isAnswered ? (
        <div className="bdc-q-answered-row">
          <span className="bdc-q-answer-pill">
            {q.answered!.isEstimate ? '~' : ''}{q.answered!.label}
          </span>
          <button className="bdc-q-edit-link" type="button" onClick={() => onReEdit(q.id)}>Edit</button>
        </div>
      ) : (
        <>
          <div className="bdc-opts-row">
            {q.options.map(o => (
              <button
                key={o.label}
                className={`bdc-opt${o.isEstimate ? ' bdc-opt--estimate' : ''}`}
                type="button"
                onClick={() => onAnswer(q, o)}
              >
                {o.isEstimate ? `~${o.label}` : o.label}
              </button>
            ))}
          </div>
          <div className="bdc-custom-row">
            <input
              className="bdc-custom-input"
              placeholder="Custom..."
              value={customVal}
              onChange={e => setCustomVal(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') submitCustom(); }}
            />
            <button className="bdc-send-btn" type="button" onClick={submitCustom}>→</button>
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function BrainDumpConfirm({
  parsed, onBack, onConfirm, isSaving = false, saveError,
}: BrainDumpConfirmProps) {
  const [items, setItems] = useState<ConfirmItem[]>(() => flattenParsed(parsed));
  const [ctx, setCtx] = useState<RecentContext>({
    exerciseWeights: {}, exerciseLastSet: {}, mealMacros: {},
    expenseCategories: [], prefs: {}, needsBodyStats: false,
  });
  const [ctxLoaded, setCtxLoaded] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [flashFields, setFlashFields] = useState<Set<string>>(new Set());
  const [isMobile, setIsMobile] = useState(false);
  const [mobileTab, setMobileTab] = useState<'entries' | 'questions'>('questions');
  const [doLaterDismissed, setDoLaterDismissed] = useState(false);
  const [doLaterMsg, setDoLaterMsg] = useState(false);
  const flashTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Supabase context fetch
  useEffect(() => {
    async function loadCtx() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setCtxLoaded(true); return; }
      const userId = user.id;

      const exNames = items.filter(i => i.rawData?.type === 'exercise').map(i => (i.rawData?.exercise_name as string) ?? '');
      const mealNames = items.filter(i => i.flow === 'nutrition').map(i => (i.rawData?.meal_name as string) ?? '');

      const [prefsRes, catRes, ...rest] = await Promise.all([
        supabase.from('user_preferences')
          .select('weight_unit, distance_unit, height_cm, weight_kg, age, gender')
          .eq('user_id', userId).single(),
        supabase.from('expenses').select('category').eq('user_id', userId)
          .not('category', 'is', null).order('created_at', { ascending: false }).limit(20),
        ...exNames.map(name =>
          supabase.from('exercise_sets')
            .select('weight_lbs, sets, reps, workout_logs!inner(user_id, date)')
            .eq('workout_logs.user_id', userId)
            .ilike('exercise_name', `%${name}%`)
            .order('workout_logs.date', { ascending: false })
            .limit(4)
        ),
        ...mealNames.map(name =>
          supabase.from('nutrition_logs').select('calories, protein_g')
            .eq('user_id', userId).ilike('meal_name', `%${name}%`)
            .order('date', { ascending: false }).limit(1)
        ),
      ]);

      const prefs: UserPrefs = prefsRes.data ?? {};

      // Categories
      const seen = new Set<string>();
      const categories: string[] = [];
      for (const row of (catRes.data ?? [])) {
        const c = row.category as string;
        if (c && !seen.has(c.toLowerCase())) { seen.add(c.toLowerCase()); categories.push(c); }
        if (categories.length >= 3) break;
      }

      // Exercise weights + last set
      const exerciseWeights: Record<string, number[]> = {};
      const exerciseLastSet: Record<string, { weight: number; sets: number; reps: number }> = {};
      exNames.forEach((name, i) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rows: any[] = rest[i]?.data ?? [];
        const weights = [...new Set(rows.map(r => r.weight_lbs).filter(Boolean))].slice(0, 3) as number[];
        exerciseWeights[name.toLowerCase()] = weights;
        if (rows.length > 0) {
          const r = rows[0];
          if (r.weight_lbs && r.sets && r.reps) {
            exerciseLastSet[name.toLowerCase()] = { weight: r.weight_lbs, sets: r.sets, reps: r.reps };
          }
        }
      });

      // Meal macros
      const mealMacros: Record<string, { calories: number; protein: number }> = {};
      mealNames.forEach((name, i) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rows: any[] = rest[exNames.length + i]?.data ?? [];
        if (rows.length > 0 && (rows[0].calories || rows[0].protein_g)) {
          mealMacros[name.toLowerCase()] = { calories: rows[0].calories ?? 0, protein: rows[0].protein_g ?? 0 };
        }
      });

      setCtx({ exerciseWeights, exerciseLastSet, mealMacros, expenseCategories: categories, prefs, needsBodyStats: !prefs.height_cm || !prefs.weight_kg });
      setCtxLoaded(true);
    }
    loadCtx().catch(() => setCtxLoaded(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Generate questions + book page estimates
  useEffect(() => {
    if (!ctxLoaded) return;
    const qs = generateQuestions(items, ctx);
    setQuestions(qs);

    for (const bq of qs.filter(q => q.field === 'total_pages')) {
      const item = items.find(i => i.id === bq.entryId);
      const title = item?.rawData?.title as string | undefined;
      if (!title) continue;
      fetch('/api/brain-dump/estimate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'book_pages', title }),
      })
        .then(r => r.json())
        .then(({ value }: { value?: number }) => {
          if (!value) return;
          setQuestions(prev => prev.map(q =>
            q.id === bq.id
              ? { ...q, options: [{ label: `${value} pages`, value, isEstimate: true }, ...q.options.filter(o => Math.abs((o.value as number) - value) > 20)].slice(0, 6) }
              : q
          ));
        })
        .catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxLoaded]);

  // Progress
  const countableQs = questions.filter(q => q.kind !== 'suggestion' && items.find(i => i.id === q.entryId)?.checked);
  const totalQs = countableQs.length;
  const answeredQs = countableQs.filter(isQuestionDone).length;
  const pct = totalQs === 0 ? 100 : Math.round((answeredQs / totalQs) * 100);
  const progressColor = pct === 100 ? '#B8893A' : pct >= 71 ? '#8AAA5A' : pct >= 41 ? '#B8A83A' : '#B84A4A';

  function toggle(id: string) {
    setItems(prev => prev.map(i => {
      if (i.id !== id) return i;
      if (!isFlowLive(i.flow)) return i; // hidden flows always saved
      return { ...i, checked: !i.checked };
    }));
  }

  function flash(entryId: string, field: string) {
    const key = `${entryId}-${field}`;
    setFlashFields(prev => new Set([...prev, key]));
    const existing = flashTimers.current.get(key);
    if (existing) clearTimeout(existing);
    const t = setTimeout(() => setFlashFields(prev => { const n = new Set(prev); n.delete(key); return n; }), 800);
    flashTimers.current.set(key, t);
  }

  function patchItemRaw(entryId: string, patch: Record<string, unknown>) {
    setItems(prev => prev.map(i =>
      i.id === entryId ? { ...i, rawData: { ...(i.rawData ?? {}), ...patch } } : i
    ));
  }

  // Single question answer
  const answerQuestion = useCallback((q: Question, opt: OptionBtn) => {
    setQuestions(prev => prev.map(qItem =>
      qItem.id === q.id ? { ...qItem, answered: { label: opt.label, value: opt.value, isEstimate: !!opt.isEstimate } } : qItem
    ));
    patchItemRaw(q.entryId, { [q.field]: opt.value });
    flash(q.entryId, q.field);

    // Calories burned trigger
    const item = items.find(i => i.id === q.entryId);
    if (item?.flow === 'health' && (q.field === 'duration' || q.field === 'weight')) {
      const rd = { ...(item.rawData ?? {}), [q.field]: opt.value };
      const durationVal = rd.duration as number | undefined;
      const exName = rd.exercise_name as string | undefined ?? rd.workout_type as string | undefined;
      if (durationVal && exName) {
        fetch('/api/brain-dump/estimate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'calories_burned', exercise: exName, duration_min: durationVal, sets: rd.sets, reps: rd.reps, weight_lbs: rd.weight, bodyweight_kg: ctx.prefs.weight_kg }),
        }).then(r => r.json()).then(({ value }: { value?: number }) => {
          if (value) patchItemRaw(q.entryId, { calories_burned: value });
        }).catch(() => {});
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, ctx.prefs.weight_kg]);

  // Exercise field answer
  function answerExerciseField(qId: string, field: 'weight' | 'sets' | 'reps', value: number) {
    setQuestions(prev => prev.map(q => {
      if (q.id !== qId) return q;
      const updated = {
        ...q,
        answeredWeight: field === 'weight' ? value : q.answeredWeight,
        answeredSets:   field === 'sets'   ? value : q.answeredSets,
        answeredReps:   field === 'reps'   ? value : q.answeredReps,
      };
      return updated;
    }));
    const q = questions.find(q => q.id === qId);
    if (q) {
      patchItemRaw(q.entryId, { [field]: value });
      flash(q.entryId, field);
    }
  }

  // Nutrition field answer
  function answerNutritionField(qId: string, field: 'cal' | 'pro', value: number, isEstimate: boolean) {
    setQuestions(prev => prev.map(q => {
      if (q.id !== qId) return q;
      return {
        ...q,
        answeredCal: field === 'cal' ? value : q.answeredCal,
        calIsEstimate: field === 'cal' ? isEstimate : q.calIsEstimate,
        answeredPro: field === 'pro' ? value : q.answeredPro,
        proIsEstimate: field === 'pro' ? isEstimate : q.proIsEstimate,
      };
    }));
    const q = questions.find(q => q.id === qId);
    if (q) {
      patchItemRaw(q.entryId, { [field === 'cal' ? 'calories' : 'protein']: value });
      flash(q.entryId, field === 'cal' ? 'calories' : 'protein');
    }
  }

  // Suggestion accept/dismiss
  function acceptSuggestion(qId: string) {
    const sugQ = questions.find(q => q.id === qId);
    if (!sugQ) return;
    // Mark suggestion accepted
    setQuestions(prev => prev.map(q =>
      q.id === qId ? { ...q, suggestionAccepted: true } : q
    ));
    // Pre-fill exercise combined card for same entry
    setQuestions(prev => prev.map(q => {
      if (q.entryId !== sugQ.entryId || q.kind !== 'exercise') return q;
      return { ...q, answeredWeight: sugQ.lastWeight, answeredSets: sugQ.lastSets, answeredReps: sugQ.lastReps };
    }));
    // Patch rawData
    patchItemRaw(sugQ.entryId, { weight: sugQ.lastWeight, sets: sugQ.lastSets, reps: sugQ.lastReps });
    flash(sugQ.entryId, 'weight');
    flash(sugQ.entryId, 'sets');
    flash(sugQ.entryId, 'reps');
  }

  function dismissSuggestion(qId: string) {
    setQuestions(prev => prev.map(q => q.id === qId ? { ...q, suggestionDismissed: true } : q));
  }

  function reEditQuestion(qId: string) {
    setQuestions(prev => prev.map(q => {
      if (q.id !== qId) return q;
      if (q.kind === 'exercise') return { ...q, answeredWeight: undefined, answeredSets: undefined, answeredReps: undefined };
      if (q.kind === 'nutrition') return { ...q, answeredCal: undefined, answeredPro: undefined };
      return { ...q, answered: undefined };
    }));
  }

  async function saveBodyStats(stats: { height_cm?: number; weight_kg?: number; age?: number; gender?: string }) {
    setCtx(prev => ({ ...prev, prefs: { ...prev.prefs, ...stats }, needsBodyStats: false }));
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from('user_preferences').upsert({ user_id: user.id, ...stats, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    } catch { /* silent */ }
  }

  function handleDoLater() {
    setDoLaterDismissed(true);
    setDoLaterMsg(true);
    setTimeout(() => setDoLaterMsg(false), 2500);
  }

  // Left panel pill display — compact inline
  function entryInlineSummary(item: ConfirmItem): string {
    const rd = item.rawData ?? {};
    const parts: string[] = [];
    if (item.flow === 'health' && rd.type === 'exercise') {
      if (rd.weight != null) parts.push(`${rd.weight}lbs`);
      if (rd.sets != null && rd.reps != null) parts.push(`${rd.sets}×${rd.reps}`);
      else if (rd.sets != null) parts.push(`${rd.sets} sets`);
      else if (rd.reps != null) parts.push(`${rd.reps} reps`);
    }
    if (item.flow === 'health' && rd.type === 'workout_log') {
      if (rd.duration != null) parts.push(`${rd.duration}min`);
      if (rd.calories_burned != null) parts.push(`~${rd.calories_burned}cal`);
    }
    if (item.flow === 'nutrition') {
      if (rd.calories != null) parts.push(`${rd.calories}cal`);
      if (rd.protein != null) parts.push(`${rd.protein}g`);
    }
    if (item.flow === 'money' && rd.category) parts.push(String(rd.category));
    if (item.flow === 'reading') {
      if (rd.session_duration != null) parts.push(`${rd.session_duration}min`);
      if (rd.total_pages != null) parts.push(`/${rd.total_pages}pg`);
    }
    if (item.flow === 'academic') {
      if (rd.time_spent) parts.push(String(rd.time_spent));
      if (rd.completion) parts.push(String(rd.completion));
    }
    if (item.flow === 'work') {
      if (rd.time_spent) parts.push(String(rd.time_spent));
      if (rd.priority) parts.push(String(rd.priority));
    }
    return parts.join(' · ');
  }

  function entryMissingFields(item: ConfirmItem): string[] {
    const rd = item.rawData ?? {};
    const missing: string[] = [];
    if (item.flow === 'health' && rd.type === 'exercise') {
      if (rd.weight == null) missing.push('wt');
      if (rd.sets == null)   missing.push('sets');
      if (rd.reps == null)   missing.push('reps');
    }
    if (item.flow === 'health' && rd.type === 'workout_log') {
      if (rd.duration == null) missing.push('dur');
    }
    if (item.flow === 'nutrition') {
      if (rd.calories == null) missing.push('cal');
      if (rd.protein == null)  missing.push('pro');
    }
    if (item.flow === 'money' && !rd.category) missing.push('cat');
    if (item.flow === 'money' && rd.amount == null) missing.push('amt');
    if (item.flow === 'reading') {
      if (!rd.session_duration) missing.push('time');
    }
    if (item.flow === 'academic') {
      if (!rd.time_spent) missing.push('time');
      if (!rd.completion) missing.push('status');
    }
    if (item.flow === 'work') {
      if (!rd.time_spent) missing.push('time');
      if (!rd.priority) missing.push('priority');
    }
    return missing;
  }

  const checkedCount = items.filter(i => i.checked).length;
  const incompleteQs = countableQs.filter(q => !isQuestionDone(q)).length;

  // ── Left panel ───────────────────────────────────────────────────────────────

  const leftPanel = (
    <div className="bdc-left">
      <div className="bdc-left-header">
        <h2 className="bdc-left-title">Review &amp; Save</h2>
        <p className="bdc-left-sub">Uncheck anything you don&apos;t want saved.</p>
        {totalQs > 0 && (
          <div className="bdc-progress-wrap">
            <div className="bdc-progress-label">{answeredQs} of {totalQs} fields complete</div>
            <div className="bdc-progress-track">
              <div className="bdc-progress-fill" style={{ width: `${pct}%`, background: progressColor }} />
            </div>
          </div>
        )}
      </div>

      <div className="bdc-entries">
        {items.map(item => {
          const cfg = FLOW_CONFIG[item.flow];
          const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
          const live = isFlowLive(item.flow);

          // Hidden flow — silent capture indicator, no Q&A, not toggleable
          if (!live) {
            return (
              <div key={item.id} className="bdc-entry" style={{ opacity: 0.5 }}>
                <div className="bdc-entry-header">
                  <span className="bdc-flow-dot" style={{ background: flowColor }} />
                  <span className="bdc-flow-name" style={{ color: flowColor }}>{cfg.label}</span>
                  <span className="bdc-entry-label" style={{ flex: 1 }}>{item.label}</span>
                  <span style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                    letterSpacing: '0.06em', color: 'var(--text-tertiary)',
                    border: '1px solid var(--border-subtle)', borderRadius: '3px',
                    padding: '1px 5px', whiteSpace: 'nowrap', flexShrink: 0,
                  }}>saved · coming soon</span>
                </div>
              </div>
            );
          }

          const allMissing = entryMissingFields(item);
          const summary = entryInlineSummary(item);
          const missing = missingCount(item, questions);
          const allDone = missing === 0;
          const hasPills = summary || allMissing.length > 0;

          return (
            <div key={item.id} className={`bdc-entry${!item.checked ? ' bdc-entry--unchecked' : ''}`}>
              <div className="bdc-entry-header">
                <button
                  className={`bdc-cb${item.checked ? ' bdc-cb--on' : ''}`}
                  style={{ '--cb-color': flowColor } as React.CSSProperties}
                  type="button" onClick={() => toggle(item.id)}
                  aria-label={item.checked ? 'Uncheck' : 'Check'}
                >
                  {item.checked && <CheckMark />}
                </button>
                <span className="bdc-flow-dot" style={{ background: flowColor }} />
                <span className="bdc-flow-name" style={{ color: flowColor }}>{cfg.label}</span>
                <span className="bdc-entry-label">{item.label}</span>
                {item.checked && missing > 0 && (
                  <span className="bdc-badge">{missing} miss.</span>
                )}
                {item.checked && allDone && hasPills && (
                  <span className="bdc-badge bdc-badge--done">done</span>
                )}
              </div>

              {item.checked && hasPills && (
                <div className="bdc-inline-summary">
                  {summary && <span className="bdc-inline-filled">{summary}</span>}
                  {allMissing.map(f => {
                    const flashKey = `${item.id}-${f}`;
                    const isFlashing = flashFields.has(flashKey);
                    return (
                      <span key={f} className={`bdc-inline-missing${isFlashing ? ' bdc-inline-flash' : ''}`}>
                        · — {f}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bdc-left-footer">
        {saveError && <p className="bdc-save-error">{saveError}</p>}
        <button
          className="bdc-confirm-btn" type="button"
          disabled={checkedCount === 0 || isSaving}
          onClick={() => onConfirm(items.filter(i => i.checked))}
        >
          {isSaving ? 'Saving...' : `Confirm & Save ${checkedCount > 0 ? checkedCount : ''} ${checkedCount === 1 ? 'entry' : 'entries'} →`}
        </button>
        {incompleteQs > 0 && !isSaving && (
          <p className="bdc-incomplete-note">{incompleteQs} field{incompleteQs > 1 ? 's' : ''} incomplete — finish later in EOD review</p>
        )}
        <button className="bdc-back-btn" type="button" onClick={onBack} disabled={isSaving}>Back</button>
      </div>
    </div>
  );

  // ── Right panel ──────────────────────────────────────────────────────────────

  const rightPanel = (
    <div className="bdc-right">
      <div className="bdc-right-header-row">
        <span className="bdc-right-header">Complete Your Entries</span>
        <button className="bdc-finish-later-link" type="button" onClick={handleDoLater}>
          Finish later →
        </button>
      </div>

      {doLaterMsg && (
        <div className="bdc-do-later-msg">Incomplete fields saved for EOD review</div>
      )}

      {!doLaterDismissed && (
        <>
          {ctxLoaded && ctx.needsBodyStats && <BodyStatsCard onSave={saveBodyStats} />}

          {!ctxLoaded && (
            <div className="bdc-q-loading">
              {[1, 2, 3].map(i => <div key={i} className="bdc-q-skeleton" />)}
            </div>
          )}

          {ctxLoaded && questions.length === 0 && (
            <div className="bdc-q-empty">All entries are complete. Nothing to fill in.</div>
          )}

          {ctxLoaded && questions.map(q => {
            const item = items.find(i => i.id === q.entryId);
            if (!item || !item.checked) return null;
            if (!isFlowLive(item.flow)) return null; // hidden flows need no Q&A

            if (q.kind === 'suggestion') {
              return (
                <SuggestionCard key={q.id} q={q} item={item}
                  onAccept={acceptSuggestion} onDismiss={dismissSuggestion} />
              );
            }
            if (q.kind === 'exercise') {
              const suggestionQ = questions.find(sq => sq.kind === 'suggestion' && sq.entryId === q.entryId);
              return (
                <ExerciseCard key={q.id} q={q} item={item}
                  onFieldAnswer={answerExerciseField}
                  onReEdit={reEditQuestion}
                  suggestionExists={!!suggestionQ}
                  suggestionDismissed={!!suggestionQ?.suggestionDismissed || !!suggestionQ?.suggestionAccepted}
                />
              );
            }
            if (q.kind === 'nutrition') {
              return (
                <NutritionCard key={q.id} q={q} item={item}
                  onFieldAnswer={answerNutritionField}
                  onReEdit={reEditQuestion}
                />
              );
            }
            return (
              <SingleQuestionCard key={q.id} q={q} item={item}
                onAnswer={answerQuestion} onReEdit={reEditQuestion} />
            );
          })}

          {ctxLoaded && incompleteQs > 0 && (
            <button className="bdc-do-later-btn" type="button" onClick={handleDoLater}>
              Save for EOD Review →
            </button>
          )}
        </>
      )}

      {doLaterDismissed && !doLaterMsg && (
        <div className="bdc-q-empty">
          Questions dismissed. Review incomplete fields in EOD review.
          <button className="bdc-q-edit-link" type="button" style={{ display: 'block', marginTop: 12 }}
            onClick={() => setDoLaterDismissed(false)}>
            Show questions
          </button>
        </div>
      )}
    </div>
  );

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="bdc-overlay" role="dialog" aria-modal="true" aria-label="Review and Save">
        <div className="bdc-panel">
          {isMobile ? (
            <div className="bdc-mobile-wrap">
              <div className="bdc-mobile-tabs">
                <button className={`bdc-tab${mobileTab === 'entries' ? ' bdc-tab--active' : ''}`} type="button" onClick={() => setMobileTab('entries')}>
                  Entries
                </button>
                <button className={`bdc-tab${mobileTab === 'questions' ? ' bdc-tab--active' : ''}`} type="button" onClick={() => setMobileTab('questions')}>
                  Questions {incompleteQs > 0 && <span className="bdc-tab-badge">{incompleteQs}</span>}
                </button>
              </div>
              <div className="bdc-mobile-content">
                {mobileTab === 'entries' ? leftPanel : rightPanel}
              </div>
            </div>
          ) : (
            <>
              {leftPanel}
              {rightPanel}
            </>
          )}
        </div>
      </div>

      <style>{`
        .bdc-overlay {
          position: fixed; inset: 0; z-index: 300;
          background: rgba(0,0,0,0.82); backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          animation: bdc-fade 0.18s ease-out both; padding: 16px;
        }
        @keyframes bdc-fade { from { opacity: 0; } to { opacity: 1; } }

        .bdc-panel {
          width: 85vw; max-width: 1200px; height: 85vh;
          display: grid; grid-template-columns: 40% 60%;
          border-radius: 14px; background: #1A1208;
          border: 1px solid #4A3828; overflow: hidden;
          animation: bdc-scale 0.2s var(--spring, cubic-bezier(0.34,1.56,0.64,1)) both;
        }
        @keyframes bdc-scale { from { transform: scale(0.96); opacity: 0; } to { transform: scale(1); opacity: 1; } }

        /* ── Left panel ─────── */
        .bdc-left {
          background: #1E1508; border-right: 1px solid #2C2010;
          display: flex; flex-direction: column; overflow: hidden;
        }
        .bdc-left-header {
          padding: 16px 16px 12px; border-bottom: 1px solid #2C2010; flex-shrink: 0;
        }
        .bdc-left-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.3rem; font-weight: 500; color: #C8B89A; margin: 0 0 2px; line-height: 1.2;
        }
        .bdc-left-sub {
          font-family: 'DM Sans', sans-serif; font-size: 0.625rem; color: #6B5540; margin: 0 0 10px;
        }
        .bdc-progress-wrap { margin-top: 2px; }
        .bdc-progress-label {
          font-family: 'DM Mono', monospace; font-size: 0.5rem;
          letter-spacing: 0.06em; color: #6B5540; margin-bottom: 4px;
        }
        .bdc-progress-track {
          height: 3px; background: #2C2010; border-radius: 2px; overflow: hidden;
        }
        .bdc-progress-fill {
          height: 100%; border-radius: 2px; transition: width 0.5s ease, background 0.4s ease;
        }

        /* Entry list */
        .bdc-entries { flex: 1; overflow-y: auto; padding: 8px 10px 6px; }
        .bdc-entry {
          background: #221A0F; border: 1px solid #2C2010; border-radius: 7px;
          padding: 7px 10px 6px; margin-bottom: 5px; transition: opacity 0.2s ease;
        }
        .bdc-entry--unchecked { opacity: 0.35; }
        .bdc-entry-header { display: flex; align-items: center; gap: 5px; min-width: 0; }

        .bdc-cb {
          width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid #3D2E1E;
          background: transparent; display: flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; transition: background 0.12s, border-color 0.12s;
        }
        .bdc-cb--on { background: var(--cb-color, #3D9E8C); border-color: var(--cb-color, #3D9E8C); }

        .bdc-flow-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
        .bdc-flow-name {
          font-family: 'DM Mono', monospace; font-size: 0.5rem;
          letter-spacing: 0.07em; text-transform: uppercase; flex-shrink: 0;
        }
        .bdc-entry-label {
          font-family: 'DM Sans', sans-serif; font-size: 0.6875rem; color: #C8B89A;
          flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .bdc-badge {
          font-family: 'DM Mono', monospace; font-size: 0.4375rem; padding: 1px 4px;
          border-radius: 3px; background: rgba(184,137,58,0.18); color: #B8A83A;
          white-space: nowrap; flex-shrink: 0;
        }
        .bdc-badge--done { background: rgba(138,170,90,0.12); color: #8AAA5A; }

        /* Compact inline summary */
        .bdc-inline-summary {
          font-family: 'DM Mono', monospace; font-size: 0.5625rem;
          margin-top: 4px; display: flex; flex-wrap: wrap; gap: 2px; align-items: center;
        }
        .bdc-inline-filled { color: #8A7660; }
        .bdc-inline-missing { color: #3D2E1E; transition: color 0.3s, background 0.3s; border-radius: 3px; padding: 0 2px; }
        .bdc-inline-flash { color: #8AAA5A !important; background: rgba(138,170,90,0.12) !important; }

        /* Footer */
        .bdc-left-footer { padding: 10px 12px 14px; border-top: 1px solid #2C2010; flex-shrink: 0; }
        .bdc-save-error { font-family: 'DM Sans', sans-serif; font-size: 0.75rem; color: #B84A4A; margin: 0 0 8px; }
        .bdc-confirm-btn {
          width: 100%; padding: 9px 14px;
          background: var(--accent-coral, #C4614A); color: #fff;
          border: none; border-radius: 7px; font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem; cursor: pointer;
          transition: opacity 0.15s, transform 0.15s var(--spring, cubic-bezier(0.34,1.56,0.64,1));
        }
        .bdc-confirm-btn:hover:not(:disabled) { transform: scale(1.02); opacity: 0.9; }
        .bdc-confirm-btn:active:not(:disabled) { transform: scale(0.97); }
        .bdc-confirm-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .bdc-incomplete-note {
          font-family: 'DM Sans', sans-serif; font-size: 0.5625rem;
          color: #6B5540; margin: 5px 0 0; text-align: center;
        }
        .bdc-back-btn {
          display: block; width: 100%; margin-top: 5px; padding: 5px;
          background: transparent; border: 1px solid #2C2010; border-radius: 5px;
          font-family: 'DM Sans', sans-serif; font-size: 0.6875rem; color: #6B5540;
          cursor: pointer; transition: border-color 0.15s, color 0.15s;
        }
        .bdc-back-btn:hover:not(:disabled) { border-color: #4A3828; color: #8A7660; }

        /* ── Right panel ────── */
        .bdc-right { background: #1A1208; overflow-y: auto; padding: 16px 18px 32px; }
        .bdc-right-header-row {
          display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;
        }
        .bdc-right-header {
          font-family: 'DM Mono', monospace; font-size: 0.625rem;
          letter-spacing: 0.1em; text-transform: uppercase; color: #6B5540;
        }
        .bdc-finish-later-link {
          font-family: 'DM Mono', monospace; font-size: 0.5625rem; color: #55545A;
          background: none; border: none; cursor: pointer; padding: 0;
          transition: color 0.15s; letter-spacing: 0.04em;
        }
        .bdc-finish-later-link:hover { color: #8A7660; }

        .bdc-do-later-msg {
          font-family: 'DM Sans', sans-serif; font-size: 0.6875rem;
          color: #8AAA5A; margin-bottom: 12px;
          animation: bdc-fade 0.3s ease-out both;
        }

        .bdc-q-loading { display: flex; flex-direction: column; gap: 8px; }
        .bdc-q-skeleton {
          height: 80px;
          background: linear-gradient(90deg, #221A0F 25%, #2C2010 50%, #221A0F 75%);
          background-size: 200% 100%;
          animation: bdc-shimmer 1.4s ease infinite; border-radius: 7px;
        }
        @keyframes bdc-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .bdc-q-empty {
          font-family: 'DM Sans', sans-serif; font-size: 0.8125rem;
          color: #6B5540; padding: 24px 0; text-align: center;
        }

        /* ── Question card ── */
        .bdc-q-card {
          background: #221A0F; border: 1px solid #2C2010;
          border-left: 3px solid var(--q-flow-color, #6B5540);
          border-radius: 8px; padding: 11px 13px; margin-bottom: 9px;
          transition: opacity 0.4s ease;
        }
        .bdc-q-card--answered { opacity: 0.5; }
        .bdc-q-card--answered .bdc-q-text { color: #55504A; }

        .bdc-q-card-header { display: flex; align-items: center; gap: 5px; margin-bottom: 4px; }
        .bdc-q-flow-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
        .bdc-q-flow-name {
          font-family: 'DM Mono', monospace; font-size: 0.5rem;
          letter-spacing: 0.07em; text-transform: uppercase;
        }
        .bdc-q-entry-name {
          font-family: 'DM Sans', sans-serif; font-size: 0.625rem; color: #55545A;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;
        }
        .bdc-q-text {
          font-family: 'DM Sans', sans-serif; font-size: 0.8125rem;
          color: #C8B89A; margin: 4px 0 9px; line-height: 1.4;
        }

        /* Options */
        .bdc-opts-row { display: flex; flex-wrap: wrap; gap: 5px; }
        .bdc-opt {
          background: #2C2216; border: 1px solid #3D2E1E; border-radius: 5px;
          padding: 4px 9px; font-family: 'DM Mono', monospace; font-size: 0.5625rem;
          color: #8A7660; cursor: pointer; transition: background 0.15s, color 0.15s, border-color 0.15s, transform 0.1s;
        }
        .bdc-opt:hover { background: #3D3020; color: #C8B89A; border-color: #6B5540; transform: translateY(-1px); }
        .bdc-opt:active { transform: scale(0.96); }
        .bdc-opt--estimate { border-style: dashed; color: #B8A83A; }
        .bdc-opt--estimate:hover { border-style: dashed; color: #D4C060; background: rgba(184,168,58,0.1); }

        /* Custom input + send button */
        .bdc-custom-row { display: flex; align-items: center; margin-top: 7px; }
        .bdc-custom-input {
          background: transparent; border: none; border-bottom: 1px solid #3D2E1E;
          padding: 3px 4px; font-family: 'DM Sans', sans-serif; font-size: 0.75rem;
          color: #C8B89A; width: 100px; outline: none; transition: border-color 0.15s;
          border-radius: 0;
        }
        .bdc-custom-input::placeholder { color: #3D2E1E; }
        .bdc-custom-input:focus { border-bottom-color: #6B5540; }
        .bdc-send-btn {
          background: #9C4A32; color: #F0EFEA; border: none;
          border-radius: 0 5px 5px 0; padding: 4px 9px; font-size: 0.8125rem;
          cursor: pointer; transition: background 0.15s; flex-shrink: 0;
        }
        .bdc-send-btn:hover { background: #B85540; }

        /* Answered state */
        .bdc-q-answered-row { display: flex; align-items: center; gap: 8px; }
        .bdc-q-answer-pill {
          font-family: 'DM Mono', monospace; font-size: 0.5625rem; padding: 3px 8px;
          border-radius: 20px; background: rgba(138,170,90,0.12); color: #8AAA5A;
        }
        .bdc-q-edit-link {
          font-family: 'DM Sans', sans-serif; font-size: 0.625rem; color: #55504A;
          background: none; border: none; cursor: pointer; padding: 0; transition: color 0.15s;
        }
        .bdc-q-edit-link:hover { color: #8A7660; }

        /* ── Exercise combined card ── */
        .bdc-exercise-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .bdc-ex-col { display: flex; flex-direction: column; gap: 5px; }
        .bdc-ex-col-label {
          font-family: 'DM Mono', monospace; font-size: 0.5rem;
          letter-spacing: 0.07em; text-transform: uppercase; color: #55545A;
          min-height: 16px;
        }
        .bdc-ex-col-label--done { color: #8AAA5A; }
        .bdc-ex-answered {
          font-family: 'DM Sans', sans-serif; font-size: 0.8125rem;
          color: #C8B89A;
        }
        .bdc-ex-pills { display: flex; flex-direction: column; gap: 3px; }
        .bdc-ex-pill {
          background: #2C2216; border: 1px solid #3D2E1E; border-radius: 5px;
          padding: 3px 7px; font-family: 'DM Mono', monospace; font-size: 0.5625rem;
          color: #8A7660; cursor: pointer; text-align: left;
          transition: background 0.15s, color 0.15s, border-color 0.15s;
        }
        .bdc-ex-pill:hover { background: #3D3020; color: #C8B89A; border-color: #6B5540; }
        .bdc-ex-pill:active { transform: scale(0.96); }
        .bdc-ex-pill--estimate { border-style: dashed; color: #B8A83A; }

        /* ── Suggestion card ── */
        .bdc-suggestion-card {
          background: rgba(138,170,90,0.06); border: 1px solid rgba(138,170,90,0.18);
          border-left: 3px solid rgba(138,170,90,0.4);
          border-radius: 8px; padding: 11px 13px; margin-bottom: 6px;
        }
        .bdc-suggestion-body { margin: 7px 0 10px; }
        .bdc-suggestion-label {
          font-family: 'DM Mono', monospace; font-size: 0.5rem;
          letter-spacing: 0.06em; color: #55545A; margin-right: 6px;
        }
        .bdc-suggestion-value {
          font-family: 'DM Sans', sans-serif; font-size: 0.8125rem;
          color: #C8B89A;
        }
        .bdc-suggestion-btns { display: flex; gap: 7px; }
        .bdc-suggestion-yes {
          background: rgba(138,170,90,0.15); border: 1px solid rgba(138,170,90,0.35);
          border-radius: 6px; padding: 5px 12px;
          font-family: 'DM Mono', monospace; font-size: 0.5625rem;
          color: #8AAA5A; cursor: pointer; transition: background 0.15s;
        }
        .bdc-suggestion-yes:hover { background: rgba(138,170,90,0.25); }
        .bdc-suggestion-no {
          background: #2C2216; border: 1px solid #3D2E1E;
          border-radius: 6px; padding: 5px 12px;
          font-family: 'DM Mono', monospace; font-size: 0.5625rem;
          color: #6B5540; cursor: pointer; transition: background 0.15s, color 0.15s;
        }
        .bdc-suggestion-no:hover { background: #3D3020; color: #8A7660; }

        /* ── Body stats card ── */
        .bdc-body-card {
          background: #221A0F; border: 1px solid #4A3828;
          border-left: 3px solid #B8893A;
          border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;
        }
        .bdc-body-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
        .bdc-body-label {
          font-family: 'DM Mono', monospace; font-size: 0.5rem;
          letter-spacing: 0.07em; text-transform: uppercase; color: #B8893A;
        }
        .bdc-body-step { font-family: 'DM Mono', monospace; font-size: 0.5rem; color: #6B5540; }

        /* ── Do Later button ── */
        .bdc-do-later-btn {
          display: block; width: 100%; margin-top: 16px; padding: 8px 14px;
          background: transparent; border: 1px solid #2C2010; border-radius: 6px;
          font-family: 'DM Mono', monospace; font-size: 0.625rem;
          letter-spacing: 0.06em; color: #6B5540; cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .bdc-do-later-btn:hover { border-color: #4A3828; color: #8A7660; }

        /* ── Mobile ── */
        .bdc-mobile-wrap { display: flex; flex-direction: column; height: 100%; grid-column: 1 / -1; }
        .bdc-mobile-tabs { display: flex; border-bottom: 1px solid #2C2010; flex-shrink: 0; }
        .bdc-tab {
          flex: 1; padding: 9px; background: none; border: none;
          font-family: 'DM Mono', monospace; font-size: 0.5625rem;
          letter-spacing: 0.08em; text-transform: uppercase; color: #55504A;
          cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px;
          transition: color 0.15s;
        }
        .bdc-tab--active { color: #C8B89A; border-bottom: 2px solid #B8893A; }
        .bdc-tab-badge {
          background: #B8893A; color: #1A1208; font-size: 0.4375rem; padding: 1px 5px; border-radius: 10px;
        }
        .bdc-mobile-content { flex: 1; overflow-y: auto; min-height: 0; }

        @media (max-width: 767px) {
          .bdc-overlay { padding: 0; align-items: flex-end; }
          .bdc-panel {
            width: 100%; max-width: 100%; height: 95dvh; height: 95vh;
            border-radius: 16px 16px 0 0; grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

function CheckMark() {
  return (
    <svg width="7" height="7" viewBox="0 0 8 8" fill="none">
      <polyline points="1.5,4 3.5,6 6.5,2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
