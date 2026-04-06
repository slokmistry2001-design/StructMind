'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  type ParsedDump,
  type ConfirmItem,
  type FlowKey,
  FLOW_CONFIG,
  flattenParsed,
} from '@/types/brainDump';
import { createClient } from '@/lib/supabase/client';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface OptionBtn {
  label: string;
  value: string | number;
  isEstimate?: boolean;
}

interface Question {
  id: string;
  entryId: string;
  field: string;
  text: string;
  options: OptionBtn[];
  answered?: { label: string; value: string | number; isEstimate: boolean };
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
  exerciseWeights: Record<string, number[]>;   // exercise_name → [recent weights]
  mealMacros: Record<string, { calories: number; protein: number; carbs?: number; fat?: number }>;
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
// Flow colour map (raw hex for dark panel — CSS vars don't resolve in inline JS)
// ─────────────────────────────────────────────────────────────────────────────

const FLOW_HEX: Record<FlowKey | string, string> = {
  health:     '#3D9E8C',
  nutrition:  '#8AAA5A',
  money:      '#B8893A',
  reading:    '#9B6FD4',
  music:      '#3ABFBF',
  sports:     '#C4614A',
  people:     '#3D9E8C',
  work:       '#B8893A',
  projects:   '#C4614A',
  academic:   '#9B6FD4',
  journal:    '#3ABFBF',
  goal:       '#9B6FD4',
  todo:       '#B8893A',
  pinned_note:'#3ABFBF',
};

const FIXED_CATEGORIES = ['Food', 'Transport', 'Health', 'Entertainment', 'Subscriptions', 'Shopping', 'Bills', 'Other'];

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

    // ── Health — workout_log ────────────────────────────────────
    if (flow === 'health' && rd.type === 'workout_log') {
      if (!rd.duration) {
        qs.push({
          id: qid(), entryId: item.id, field: 'duration',
          text: 'How long was your workout?',
          options: [
            { label: '15 min', value: 15 },
            { label: '30 min', value: 30 },
            { label: '45 min', value: 45 },
            { label: '60 min', value: 60 },
            { label: '90 min', value: 90 },
          ],
        });
      }
    }

    // ── Health — exercise ───────────────────────────────────────
    if (flow === 'health' && rd.type === 'exercise') {
      const exName = (rd.exercise_name as string) ?? '';

      if (rd.sets == null) {
        qs.push({
          id: qid(), entryId: item.id, field: 'sets',
          text: 'How many sets?',
          options: [2, 3, 4, 5, 6].map(n => ({ label: `${n}`, value: n })),
        });
      }
      if (rd.reps == null) {
        qs.push({
          id: qid(), entryId: item.id, field: 'reps',
          text: 'Reps per set?',
          options: [6, 8, 10, 12, 15].map(n => ({ label: `${n}`, value: n })),
        });
      }
      if (rd.weight == null) {
        const recentWeights = (ctx.exerciseWeights[exName.toLowerCase()] ?? []).slice(0, 3);
        const recentOpts: OptionBtn[] = recentWeights.map(w => ({
          label: `${w} ${ctx.prefs.weight_unit ?? 'lbs'}`,
          value: w,
        }));
        const fallback: OptionBtn[] = [
          { label: 'Bodyweight', value: 0 },
          { label: '135 lbs', value: 135 },
          { label: '185 lbs', value: 185 },
          { label: '225 lbs', value: 225 },
        ];
        // Merge: recent first, then fallback not already in recent
        const recentVals = new Set(recentWeights);
        const merged = [...recentOpts, ...fallback.filter(o => !recentVals.has(o.value as number))];
        qs.push({
          id: qid(), entryId: item.id, field: 'weight',
          text: `Weight used for ${exName || 'this exercise'}?`,
          options: merged.slice(0, 6),
        });
      }
      if (!rd.rest_time) {
        qs.push({
          id: qid(), entryId: item.id, field: 'rest_time',
          text: 'Rest between sets?',
          options: [
            { label: '30 sec', value: '30s' },
            { label: '60 sec', value: '60s' },
            { label: '90 sec', value: '90s' },
            { label: '2 min', value: '2m' },
            { label: '3 min', value: '3m' },
          ],
        });
      }
    }

    // ── Nutrition ───────────────────────────────────────────────
    if (flow === 'nutrition') {
      const mealName = (rd.meal_name as string) ?? '';
      const prior = ctx.mealMacros[mealName.toLowerCase()];

      if (rd.calories == null) {
        const estCal = prior?.calories;
        const opts: OptionBtn[] = estCal
          ? [{ label: `~${estCal} cal`, value: estCal, isEstimate: true }]
          : [];
        [300, 400, 500, 600, 800, 1000].forEach(c => {
          if (!estCal || Math.abs(c - estCal) > 50) opts.push({ label: `${c}`, value: c });
        });
        qs.push({
          id: qid(), entryId: item.id, field: 'calories',
          text: 'Calories?',
          options: opts.slice(0, 6),
        });
      }
      if (rd.protein == null) {
        const estPro = prior?.protein;
        const opts: OptionBtn[] = estPro
          ? [{ label: `~${estPro}g`, value: estPro, isEstimate: true }]
          : [];
        [15, 25, 35, 45, 55].forEach(p => {
          if (!estPro || Math.abs(p - estPro) > 5) opts.push({ label: `${p}g`, value: p });
        });
        qs.push({
          id: qid(), entryId: item.id, field: 'protein',
          text: 'Protein (g)?',
          options: opts.slice(0, 6),
        });
      }
    }

    // ── Money ───────────────────────────────────────────────────
    if (flow === 'money' && !rd.category) {
      const recent = ctx.expenseCategories.slice(0, 3);
      const recentSet = new Set(recent.map(c => c.toLowerCase()));
      const fixed = FIXED_CATEGORIES.filter(c => !recentSet.has(c.toLowerCase()));
      const merged = [...recent, ...fixed].slice(0, 6);
      qs.push({
        id: qid(), entryId: item.id, field: 'category',
        text: 'Category?',
        options: merged.map(c => ({ label: c, value: c })),
      });
    }

    // ── Reading ─────────────────────────────────────────────────
    if (flow === 'reading') {
      if (!rd.total_pages) {
        // Will be filled by AI estimate after mount — placeholder for now
        qs.push({
          id: qid(), entryId: item.id, field: 'total_pages',
          text: `Total pages in "${rd.title ?? 'this book'}"?`,
          options: [150, 200, 256, 300, 350, 400].map(n => ({ label: `${n}`, value: n })),
        });
      }
      if (!rd.session_duration) {
        qs.push({
          id: qid(), entryId: item.id, field: 'session_duration',
          text: 'How long did you read?',
          options: [
            { label: '15 min', value: 15 },
            { label: '20 min', value: 20 },
            { label: '30 min', value: 30 },
            { label: '45 min', value: 45 },
            { label: '60 min', value: 60 },
          ],
        });
      }
    }

    // ── Academic ────────────────────────────────────────────────
    if (flow === 'academic') {
      if (!rd.time_spent) {
        qs.push({
          id: qid(), entryId: item.id, field: 'time_spent',
          text: 'How long did you study?',
          options: [
            { label: '30 min', value: '30m' },
            { label: '1 hr', value: '1h' },
            { label: '1.5 hr', value: '1.5h' },
            { label: '2 hr', value: '2h' },
            { label: '3 hr', value: '3h' },
          ],
        });
      }
      if (!rd.completion) {
        qs.push({
          id: qid(), entryId: item.id, field: 'completion',
          text: 'Task status?',
          options: ['Started', 'In Progress', 'Completed', 'Needs Review'].map(s => ({ label: s, value: s })),
        });
      }
    }

    // ── Work ────────────────────────────────────────────────────
    if (flow === 'work') {
      if (!rd.time_spent) {
        qs.push({
          id: qid(), entryId: item.id, field: 'time_spent',
          text: 'Hours worked on this?',
          options: [
            { label: '30 min', value: '30m' },
            { label: '1 hr', value: '1h' },
            { label: '2 hr', value: '2h' },
            { label: '3 hr', value: '3h' },
            { label: '4 hr', value: '4h' },
            { label: 'Full day', value: '8h' },
          ],
        });
      }
      if (!rd.priority) {
        qs.push({
          id: qid(), entryId: item.id, field: 'priority',
          text: 'Priority level?',
          options: ['Low', 'Medium', 'High', 'Urgent'].map(p => ({ label: p, value: p })),
        });
      }
    }
  }

  return qs;
}

// ─────────────────────────────────────────────────────────────────────────────
// Compute missing-field counts per entry
// ─────────────────────────────────────────────────────────────────────────────

function missingCount(item: ConfirmItem, questions: Question[]): number {
  return questions.filter(q => q.entryId === item.id && !q.answered).length;
}

// ─────────────────────────────────────────────────────────────────────────────
// Body-stats question card (one-time)
// ─────────────────────────────────────────────────────────────────────────────

interface BodyStatsCardProps {
  onSave: (stats: { height_cm?: number; weight_kg?: number; age?: number; gender?: string }) => void;
}

function BodyStatsCard({ onSave }: BodyStatsCardProps) {
  const [stage, setStage] = useState<'height' | 'weight' | 'age' | 'gender' | 'done'>('height');
  const [stats, setStats] = useState<{ height_cm?: number; weight_kg?: number; age?: number; gender?: string }>({});
  const [custom, setCustom] = useState('');

  const HEIGHT_OPTS = [
    { label: "5'4\" (163cm)", value: 163 },
    { label: "5'6\" (168cm)", value: 168 },
    { label: "5'8\" (173cm)", value: 173 },
    { label: "5'10\" (178cm)", value: 178 },
    { label: "6'0\" (183cm)", value: 183 },
    { label: "6'2\" (188cm)", value: 188 },
  ];
  const WEIGHT_OPTS = [
    { label: '140 lbs (63kg)', value: 63.5 },
    { label: '155 lbs (70kg)', value: 70.3 },
    { label: '170 lbs (77kg)', value: 77.1 },
    { label: '185 lbs (84kg)', value: 83.9 },
    { label: '200 lbs (91kg)', value: 90.7 },
  ];
  const AGE_OPTS = ['18–25', '26–30', '31–35', '36–40', '40+'];
  const AGE_VALUES: Record<string, number> = { '18–25': 22, '26–30': 28, '31–35': 33, '36–40': 38, '40+': 45 };
  const GENDER_OPTS = ['Male', 'Female', 'Other'];

  function pick(field: keyof typeof stats, value: string | number, next: typeof stage) {
    const updated = { ...stats, [field]: value };
    setStats(updated);
    setCustom('');
    if (next === 'done') {
      onSave(updated);
    } else {
      setStage(next);
    }
  }

  const questions = {
    height:  { text: 'Your height?',  opts: HEIGHT_OPTS.map(o => ({ label: o.label, value: o.value })), next: 'weight' as typeof stage, field: 'height_cm' as keyof typeof stats },
    weight:  { text: 'Your weight?',  opts: WEIGHT_OPTS.map(o => ({ label: o.label, value: o.value })), next: 'age' as typeof stage, field: 'weight_kg' as keyof typeof stats },
    age:     { text: 'Your age range?', opts: AGE_OPTS.map(a => ({ label: a, value: AGE_VALUES[a] })), next: 'gender' as typeof stage, field: 'age' as keyof typeof stats },
    gender:  { text: 'Gender?', opts: GENDER_OPTS.map(g => ({ label: g, value: g })), next: 'done' as typeof stage, field: 'gender' as keyof typeof stats },
  };

  if (stage === 'done') return null;
  const q = questions[stage];

  return (
    <div className="bdc-body-card">
      <div className="bdc-body-header">
        <span className="bdc-body-label">For accurate calorie estimates</span>
        <span className="bdc-body-step">{['height','weight','age','gender'].indexOf(stage) + 1} / 4</span>
      </div>
      <p className="bdc-q-text">{q.text}</p>
      <div className="bdc-opts-row">
        {q.opts.map(o => (
          <button
            key={o.label}
            className="bdc-opt"
            type="button"
            onClick={() => pick(q.field, o.value, q.next)}
          >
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
              const val = parseFloat(custom) || custom;
              pick(q.field, val, q.next);
            }
          }}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// QuestionCard — isolated so it can use useState safely
// ─────────────────────────────────────────────────────────────────────────────

interface QuestionCardProps {
  q: Question;
  item: ConfirmItem;
  onAnswer: (q: Question, opt: OptionBtn) => void;
  onReEdit: (qId: string) => void;
}

function QuestionCard({ q, item, onAnswer, onReEdit }: QuestionCardProps) {
  const [customVal, setCustomVal] = useState('');
  const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
  const cfg = FLOW_CONFIG[item.flow];
  const isAnswered = !!q.answered;

  return (
    <div
      className={`bdc-q-card${isAnswered ? ' bdc-q-card--answered' : ''}`}
      style={{ '--q-flow-color': flowColor } as React.CSSProperties}
    >
      <div className="bdc-q-card-header">
        <span className="bdc-q-flow-dot" style={{ background: flowColor }} />
        <span className="bdc-q-flow-name" style={{ color: flowColor }}>{cfg.label}</span>
        <span className="bdc-q-entry-name">{item.label}</span>
      </div>

      <p className="bdc-q-text">{q.text}</p>

      {isAnswered ? (
        <div className="bdc-q-answered-row">
          <span className="bdc-q-answer-pill">
            {q.answered!.isEstimate ? '~' : ''}{q.answered!.label}
          </span>
          <button className="bdc-q-edit-link" type="button" onClick={() => onReEdit(q.id)}>
            Edit
          </button>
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
              onKeyDown={e => {
                if (e.key === 'Enter' && customVal.trim()) {
                  const numVal = parseFloat(customVal);
                  onAnswer(q, {
                    label: customVal.trim(),
                    value: isNaN(numVal) ? customVal.trim() : numVal,
                    isEstimate: false,
                  });
                  setCustomVal('');
                }
              }}
            />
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
  parsed,
  onBack,
  onConfirm,
  isSaving = false,
  saveError,
}: BrainDumpConfirmProps) {
  const [items, setItems] = useState<ConfirmItem[]>(() => flattenParsed(parsed));
  const [ctx, setCtx] = useState<RecentContext>({
    exerciseWeights: {},
    mealMacros: {},
    expenseCategories: [],
    prefs: {},
    needsBodyStats: false,
  });
  const [ctxLoaded, setCtxLoaded] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [flashFields, setFlashFields] = useState<Set<string>>(new Set()); // `${entryId}-${field}`
  const [isMobile, setIsMobile] = useState(false);
  const [mobileTab, setMobileTab] = useState<'entries' | 'questions'>('questions');
  const flashTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Fetch Supabase context on mount
  useEffect(() => {
    async function loadCtx() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setCtxLoaded(true); return; }
      const userId = user.id;

      // Collect exercise names from items
      const exNames = items
        .filter(i => i.rawData?.type === 'exercise')
        .map(i => (i.rawData?.exercise_name as string) ?? '');

      // Collect meal names
      const mealNames = items
        .filter(i => i.flow === 'nutrition')
        .map(i => (i.rawData?.meal_name as string) ?? '');

      const [prefsRes, categoriesRes, ...exAndMealResults] = await Promise.all([
        supabase
          .from('user_preferences')
          .select('weight_unit, distance_unit, height_cm, weight_kg, age, gender')
          .eq('user_id', userId)
          .single(),
        supabase
          .from('expenses')
          .select('category')
          .eq('user_id', userId)
          .not('category', 'is', null)
          .order('created_at', { ascending: false })
          .limit(20),
        // Per-exercise weight fetches
        ...exNames.map(name =>
          supabase
            .from('exercise_sets')
            .select('weight_lbs, workout_logs!inner(user_id, date)')
            .eq('workout_logs.user_id', userId)
            .ilike('exercise_name', `%${name}%`)
            .order('workout_logs.date', { ascending: false })
            .limit(3)
        ),
        // Per-meal macro fetches
        ...mealNames.map(name =>
          supabase
            .from('nutrition_logs')
            .select('calories, protein_g, carbs_g, fat_g')
            .eq('user_id', userId)
            .ilike('meal_name', `%${name}%`)
            .order('date', { ascending: false })
            .limit(1)
        ),
      ]);

      const prefs: UserPrefs = prefsRes.data ?? {};

      // Deduplicate categories
      const seen = new Set<string>();
      const categories: string[] = [];
      for (const row of (categoriesRes.data ?? [])) {
        const c = row.category as string;
        if (c && !seen.has(c.toLowerCase())) { seen.add(c.toLowerCase()); categories.push(c); }
        if (categories.length >= 3) break;
      }

      // Build exercise weight map
      const exerciseWeights: Record<string, number[]> = {};
      exNames.forEach((name, i) => {
        const rows = exAndMealResults[i]?.data ?? [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        exerciseWeights[name.toLowerCase()] = rows.map((r: any) => r.weight_lbs).filter(Boolean);
      });

      // Build meal macro map
      const mealMacros: Record<string, { calories: number; protein: number }> = {};
      mealNames.forEach((name, i) => {
        const rows = exAndMealResults[exNames.length + i]?.data ?? [];
        if (rows.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const r = rows[0] as any;
          if (r.calories || r.protein_g) {
            mealMacros[name.toLowerCase()] = { calories: r.calories ?? 0, protein: r.protein_g ?? 0 };
          }
        }
      });

      const needsBodyStats = !prefs.height_cm || !prefs.weight_kg;

      setCtx({ exerciseWeights, mealMacros, expenseCategories: categories, prefs, needsBodyStats });
      setCtxLoaded(true);
    }
    loadCtx().catch(() => setCtxLoaded(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Generate questions once context loads, then fire AI estimates
  useEffect(() => {
    if (!ctxLoaded) return;
    const qs = generateQuestions(items, ctx);
    setQuestions(qs);

    // Fire book page estimates for reading entries with no total_pages
    const bookQs = qs.filter(q => q.field === 'total_pages');
    for (const bq of bookQs) {
      const item = items.find(i => i.id === bq.entryId);
      if (!item) continue;
      const title = item.rawData?.title as string | undefined;
      if (!title) continue;
      fetch('/api/brain-dump/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'book_pages', title }),
      })
        .then(r => r.json())
        .then(({ value }: { value?: number }) => {
          if (!value) return;
          setQuestions(prev => prev.map(q =>
            q.id === bq.id
              ? {
                  ...q,
                  options: [
                    { label: `${value} pages`, value, isEstimate: true },
                    ...q.options.filter(o => Math.abs((o.value as number) - value) > 20),
                  ].slice(0, 6),
                }
              : q
          ));
        })
        .catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxLoaded]);

  // Progress: answered / total questions (only for checked items)
  const totalQs = questions.filter(q => items.find(i => i.id === q.entryId)?.checked).length;
  const answeredQs = questions.filter(q => q.answered && items.find(i => i.id === q.entryId)?.checked).length;
  const pct = totalQs === 0 ? 100 : Math.round((answeredQs / totalQs) * 100);

  const progressColor =
    pct === 100 ? '#B8893A' :
    pct >= 71   ? '#8AAA5A' :
    pct >= 41   ? '#B8A83A' :
                  '#B84A4A';

  // Toggle check
  function toggle(id: string) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  }

  // Answer a question — updates item rawData + marks question answered + triggers flash
  const answerQuestion = useCallback((q: Question, opt: OptionBtn) => {
    // Update question state
    setQuestions(prev => prev.map(qItem =>
      qItem.id === q.id
        ? { ...qItem, answered: { label: opt.label, value: opt.value, isEstimate: !!opt.isEstimate } }
        : qItem
    ));

    // Update item rawData and check for calories-burned trigger
    setItems(prev => {
      const next = prev.map(item =>
        item.id === q.entryId
          ? { ...item, rawData: { ...(item.rawData ?? {}), [q.field]: opt.value } }
          : item
      );

      // After updating, check if this is a health/exercise entry and duration or weight just answered
      const updatedItem = next.find(i => i.id === q.entryId);
      if (
        updatedItem &&
        updatedItem.flow === 'health' &&
        (updatedItem.rawData?.type === 'exercise' || updatedItem.rawData?.type === 'workout_log') &&
        (q.field === 'duration' || q.field === 'sets' || q.field === 'reps' || q.field === 'weight')
      ) {
        const rd = updatedItem.rawData ?? {};
        const durationVal = q.field === 'duration' ? (opt.value as number) : (rd.duration as number | undefined);
        const exName = rd.exercise_name as string | undefined ?? rd.workout_type as string | undefined;
        if (durationVal && exName) {
          fetch('/api/brain-dump/estimate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'calories_burned',
              exercise: exName,
              duration_min: durationVal,
              sets: rd.sets ?? undefined,
              reps: rd.reps ?? undefined,
              weight_lbs: rd.weight ?? undefined,
              bodyweight_kg: ctx.prefs.weight_kg ?? undefined,
            }),
          })
            .then(r => r.json())
            .then(({ value }: { value?: number }) => {
              if (!value) return;
              setItems(p => p.map(i =>
                i.id === q.entryId
                  ? { ...i, rawData: { ...(i.rawData ?? {}), calories_burned: value } }
                  : i
              ));
            })
            .catch(() => {});
        }
      }

      return next;
    });

    // Flash the pill on left panel
    const key = `${q.entryId}-${q.field}`;
    setFlashFields(prev => new Set([...prev, key]));
    const existing = flashTimers.current.get(key);
    if (existing) clearTimeout(existing);
    const t = setTimeout(() => {
      setFlashFields(prev => { const next = new Set(prev); next.delete(key); return next; });
    }, 800);
    flashTimers.current.set(key, t);
  }, [ctx.prefs.weight_kg]);

  // Re-enable an answered question for editing
  function reEditQuestion(qId: string) {
    setQuestions(prev => prev.map(q => q.id === qId ? { ...q, answered: undefined } : q));
  }

  // Save body stats
  async function saveBodyStats(stats: { height_cm?: number; weight_kg?: number; age?: number; gender?: string }) {
    setCtx(prev => ({ ...prev, prefs: { ...prev.prefs, ...stats }, needsBodyStats: false }));
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from('user_preferences').upsert({
        user_id: user.id,
        ...stats,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });
    } catch { /* silent */ }
  }

  // Left panel entry fields to show as pills
  function entryPills(item: ConfirmItem): { field: string; label: string; value: string | null }[] {
    const rd = item.rawData ?? {};
    const flow = item.flow;
    const pills: { field: string; label: string; value: string | null }[] = [];

    if (flow === 'health' && rd.type === 'exercise') {
      pills.push(
        { field: 'weight', label: 'wt', value: rd.weight != null ? `${rd.weight} ${ctx.prefs.weight_unit ?? 'lbs'}` : null },
        { field: 'sets',   label: 'sets', value: rd.sets != null ? `${rd.sets} sets` : null },
        { field: 'reps',   label: 'reps', value: rd.reps != null ? `${rd.reps} reps` : null },
      );
    }
    if (flow === 'health' && rd.type === 'workout_log') {
      pills.push({ field: 'duration', label: 'dur', value: rd.duration != null ? `${rd.duration} min` : null });
      if (rd.calories_burned != null) {
        pills.push({ field: 'calories_burned', label: 'burned', value: `~${rd.calories_burned} cal` });
      }
    }
    if (flow === 'health' && rd.type === 'exercise' && rd.calories_burned != null) {
      pills.push({ field: 'calories_burned', label: 'burned', value: `~${rd.calories_burned} cal` });
    }
    if (flow === 'nutrition') {
      pills.push(
        { field: 'calories', label: 'cal', value: rd.calories != null ? `${rd.calories} cal` : null },
        { field: 'protein',  label: 'pro', value: rd.protein  != null ? `${rd.protein}g` : null },
      );
    }
    if (flow === 'money') {
      pills.push({ field: 'category', label: 'cat', value: rd.category != null ? String(rd.category) : null });
    }
    if (flow === 'reading') {
      pills.push(
        { field: 'total_pages',     label: 'pages', value: rd.total_pages != null ? `${rd.total_pages} pg` : null },
        { field: 'session_duration',label: 'time',  value: rd.session_duration != null ? `${rd.session_duration} min` : null },
      );
    }
    if (flow === 'academic') {
      pills.push(
        { field: 'time_spent', label: 'time',   value: rd.time_spent != null ? String(rd.time_spent) : null },
        { field: 'completion', label: 'status', value: rd.completion != null ? String(rd.completion) : null },
      );
    }
    if (flow === 'work') {
      pills.push(
        { field: 'time_spent', label: 'time',     value: rd.time_spent != null ? String(rd.time_spent) : null },
        { field: 'priority',   label: 'priority', value: rd.priority   != null ? String(rd.priority) : null },
      );
    }
    return pills;
  }

  const checkedCount = items.filter(i => i.checked).length;
  const incompleteQs = questions.filter(q => !q.answered && items.find(i => i.id === q.entryId)?.checked).length;

  // ── Render ──────────────────────────────────────────────────────────────────

  const leftPanel = (
    <div className="bdc-left">
      {/* Header */}
      <div className="bdc-left-header">
        <h2 className="bdc-left-title">Review &amp; Save</h2>
        <p className="bdc-left-sub">Uncheck anything you don&apos;t want saved.</p>

        {/* Progress bar */}
        {totalQs > 0 && (
          <div className="bdc-progress-wrap">
            <div className="bdc-progress-label">{answeredQs} of {totalQs} fields complete</div>
            <div className="bdc-progress-track">
              <div
                className="bdc-progress-fill"
                style={{ width: `${pct}%`, background: progressColor }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Entry cards */}
      <div className="bdc-entries">
        {items.map(item => {
          const cfg = FLOW_CONFIG[item.flow];
          const flowColor = FLOW_HEX[item.flow] ?? '#6B5540';
          const missing = missingCount(item, questions);
          const allDone = missing === 0;
          const pills = entryPills(item);

          return (
            <div
              key={item.id}
              className={`bdc-entry${!item.checked ? ' bdc-entry--unchecked' : ''}`}
            >
              {/* Card header row */}
              <div className="bdc-entry-header">
                <button
                  className={`bdc-cb${item.checked ? ' bdc-cb--on' : ''}`}
                  style={{ '--cb-color': flowColor } as React.CSSProperties}
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-label={item.checked ? 'Uncheck' : 'Check'}
                >
                  {item.checked && <CheckMark />}
                </button>

                <span className="bdc-flow-dot" style={{ background: flowColor }} />
                <span className="bdc-flow-name" style={{ color: flowColor }}>
                  {cfg.label}
                </span>

                <span className="bdc-entry-label">{item.label}</span>

                {item.checked && (
                  <span className={`bdc-badge${allDone && pills.length > 0 ? ' bdc-badge--done' : ''}`}>
                    {allDone && pills.length > 0 ? 'Complete' : missing > 0 ? `${missing} missing` : ''}
                  </span>
                )}
              </div>

              {/* Pill row */}
              {item.checked && pills.length > 0 && (
                <div className="bdc-pill-row">
                  {pills.map(p => {
                    const flashKey = `${item.id}-${p.field}`;
                    const isFlashing = flashFields.has(flashKey);
                    return (
                      <span
                        key={p.field}
                        className={`bdc-pill${p.value ? ' bdc-pill--filled' : ' bdc-pill--empty'}${isFlashing ? ' bdc-pill--flash' : ''}`}
                      >
                        {p.value ?? `— ${p.label}`}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Confirm button */}
      <div className="bdc-left-footer">
        {saveError && <p className="bdc-save-error">{saveError}</p>}
        <button
          className="bdc-confirm-btn"
          type="button"
          disabled={checkedCount === 0 || isSaving}
          onClick={() => onConfirm(items.filter(i => i.checked))}
        >
          {isSaving ? 'Saving...' : `Confirm & Save ${checkedCount > 0 ? checkedCount : ''} ${checkedCount === 1 ? 'entry' : 'entries'}`}
        </button>
        {incompleteQs > 0 && !isSaving && (
          <p className="bdc-incomplete-note">
            {incompleteQs} field{incompleteQs > 1 ? 's' : ''} incomplete — finish later in EOD review
          </p>
        )}
        <button
          className="bdc-back-btn"
          type="button"
          onClick={onBack}
          disabled={isSaving}
        >
          Back
        </button>
      </div>
    </div>
  );

  const rightPanel = (
    <div className="bdc-right">
      <div className="bdc-right-header">Complete Your Entries</div>

      {/* Body stats one-time card */}
      {ctxLoaded && ctx.needsBodyStats && (
        <BodyStatsCard onSave={saveBodyStats} />
      )}

      {/* Loading skeleton for questions */}
      {!ctxLoaded && (
        <div className="bdc-q-loading">
          {[1, 2, 3].map(i => (
            <div key={i} className="bdc-q-skeleton" />
          ))}
        </div>
      )}

      {/* Question cards */}
      {ctxLoaded && questions.length === 0 && (
        <div className="bdc-q-empty">
          All entries are complete. Nothing to fill in.
        </div>
      )}

      {ctxLoaded && questions.map(q => {
        const item = items.find(i => i.id === q.entryId);
        if (!item || !item.checked) return null;
        return (
          <QuestionCard
            key={q.id}
            q={q}
            item={item}
            onAnswer={answerQuestion}
            onReEdit={reEditQuestion}
          />
        );
      })}
    </div>
  );

  return (
    <>
      <div className="bdc-overlay" role="dialog" aria-modal="true" aria-label="Review and Save">
        <div className="bdc-panel">

          {isMobile ? (
            /* ── Mobile: stacked with tab bar ─────────────────── */
            <div className="bdc-mobile-wrap">
              <div className="bdc-mobile-tabs">
                <button
                  className={`bdc-tab${mobileTab === 'entries' ? ' bdc-tab--active' : ''}`}
                  type="button"
                  onClick={() => setMobileTab('entries')}
                >
                  Entries
                </button>
                <button
                  className={`bdc-tab${mobileTab === 'questions' ? ' bdc-tab--active' : ''}`}
                  type="button"
                  onClick={() => setMobileTab('questions')}
                >
                  Questions {incompleteQs > 0 && <span className="bdc-tab-badge">{incompleteQs}</span>}
                </button>
              </div>
              <div className="bdc-mobile-content">
                {mobileTab === 'entries' ? leftPanel : rightPanel}
              </div>
            </div>
          ) : (
            /* ── Desktop: two-panel grid ───────────────────────── */
            <>
              {leftPanel}
              {rightPanel}
            </>
          )}

        </div>
      </div>

      <style>{`
        /* ── Overlay ──────────────────────────────────────────── */
        .bdc-overlay {
          position: fixed;
          inset: 0;
          z-index: 300;
          background: rgba(0,0,0,0.82);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: bdc-fade 0.18s ease-out both;
          padding: 16px;
        }

        @keyframes bdc-fade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        /* ── Panel ────────────────────────────────────────────── */
        .bdc-panel {
          width: 85vw;
          max-width: 1200px;
          height: 85vh;
          display: grid;
          grid-template-columns: 40% 60%;
          border-radius: 14px;
          background: #1A1208;
          border: 1px solid #4A3828;
          overflow: hidden;
          animation: bdc-scale 0.2s var(--spring, cubic-bezier(0.34,1.56,0.64,1)) both;
        }

        @keyframes bdc-scale {
          from { transform: scale(0.96); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }

        /* ── Left panel ───────────────────────────────────────── */
        .bdc-left {
          background: #1E1508;
          border-right: 1px solid #2C2010;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .bdc-left-header {
          padding: 20px 20px 14px;
          border-bottom: 1px solid #2C2010;
          flex-shrink: 0;
        }

        .bdc-left-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.4rem;
          font-weight: 500;
          color: #C8B89A;
          margin: 0 0 3px;
          line-height: 1.2;
        }

        .bdc-left-sub {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.6875rem;
          color: #6B5540;
          margin: 0 0 12px;
        }

        /* Progress */
        .bdc-progress-wrap { margin-top: 2px; }
        .bdc-progress-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.5625rem;
          letter-spacing: 0.06em;
          color: #6B5540;
          margin-bottom: 5px;
        }
        .bdc-progress-track {
          height: 3px;
          background: #2C2010;
          border-radius: 2px;
          overflow: hidden;
        }
        .bdc-progress-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 0.5s ease, background 0.4s ease;
        }

        /* Entry list */
        .bdc-entries {
          flex: 1;
          overflow-y: auto;
          padding: 12px 12px 8px;
        }

        .bdc-entry {
          background: #221A0F;
          border: 1px solid #2C2010;
          border-radius: 8px;
          padding: 10px 12px 8px;
          margin-bottom: 7px;
          transition: opacity 0.2s ease;
        }
        .bdc-entry--unchecked { opacity: 0.4; }

        .bdc-entry-header {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }

        /* Checkbox */
        .bdc-cb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 1.5px solid #3D2E1E;
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.12s, border-color 0.12s;
        }
        .bdc-cb--on {
          background: var(--cb-color, #3D9E8C);
          border-color: var(--cb-color, #3D9E8C);
        }

        .bdc-flow-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .bdc-flow-name {
          font-family: 'DM Mono', monospace;
          font-size: 0.5625rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          flex-shrink: 0;
        }
        .bdc-entry-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.75rem;
          color: #C8B89A;
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Warning / done badge */
        .bdc-badge {
          font-family: 'DM Mono', monospace;
          font-size: 0.5rem;
          padding: 2px 5px;
          border-radius: 4px;
          background: rgba(184,137,58,0.18);
          color: #B8A83A;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .bdc-badge--done {
          background: rgba(138,170,90,0.12);
          color: #8AAA5A;
        }

        /* Pills */
        .bdc-pill-row {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-top: 7px;
        }
        .bdc-pill {
          font-family: 'DM Mono', monospace;
          font-size: 0.5625rem;
          padding: 2px 6px;
          border-radius: 4px;
          transition: background 0.4s ease, color 0.3s ease;
        }
        .bdc-pill--filled {
          background: #2C2010;
          color: #8A7660;
        }
        .bdc-pill--empty {
          background: transparent;
          color: #3D2E1E;
        }
        .bdc-pill--flash {
          background: rgba(138,170,90,0.18) !important;
          color: #8AAA5A !important;
        }

        /* Footer */
        .bdc-left-footer {
          padding: 12px 14px 16px;
          border-top: 1px solid #2C2010;
          flex-shrink: 0;
        }
        .bdc-save-error {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.75rem;
          color: #B84A4A;
          margin: 0 0 8px;
        }
        .bdc-confirm-btn {
          width: 100%;
          padding: 10px 16px;
          background: var(--accent-coral, #C4614A);
          color: #fff;
          border: none;
          border-radius: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.875rem;
          cursor: pointer;
          transition: opacity 0.15s, transform 0.15s var(--spring, cubic-bezier(0.34,1.56,0.64,1));
        }
        .bdc-confirm-btn:hover:not(:disabled) { transform: scale(1.02); opacity: 0.9; }
        .bdc-confirm-btn:active:not(:disabled) { transform: scale(0.97); }
        .bdc-confirm-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .bdc-incomplete-note {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.625rem;
          color: #6B5540;
          margin: 6px 0 0;
          text-align: center;
        }
        .bdc-back-btn {
          display: block;
          width: 100%;
          margin-top: 6px;
          padding: 6px;
          background: transparent;
          border: 1px solid #2C2010;
          border-radius: 6px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.75rem;
          color: #6B5540;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .bdc-back-btn:hover:not(:disabled) { border-color: #4A3828; color: #8A7660; }

        /* ── Right panel ──────────────────────────────────────── */
        .bdc-right {
          background: #1A1208;
          overflow-y: auto;
          padding: 20px 20px 32px;
        }

        .bdc-right-header {
          font-family: 'DM Mono', monospace;
          font-size: 0.6875rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #6B5540;
          margin-bottom: 16px;
        }

        /* Loading skeleton */
        .bdc-q-loading { display: flex; flex-direction: column; gap: 10px; }
        .bdc-q-skeleton {
          height: 90px;
          background: linear-gradient(90deg, #221A0F 25%, #2C2010 50%, #221A0F 75%);
          background-size: 200% 100%;
          animation: bdc-shimmer 1.4s ease infinite;
          border-radius: 8px;
        }
        @keyframes bdc-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .bdc-q-empty {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem;
          color: #6B5540;
          padding: 24px 0;
          text-align: center;
        }

        /* ── Question card ────────────────────────────────────── */
        .bdc-q-card {
          background: #221A0F;
          border: 1px solid #2C2010;
          border-left: 3px solid var(--q-flow-color, #6B5540);
          border-radius: 8px;
          padding: 12px 14px;
          margin-bottom: 10px;
          transition: opacity 0.4s ease;
        }
        .bdc-q-card--answered {
          opacity: 0.5;
        }
        .bdc-q-card--answered .bdc-q-text {
          color: #55504A;
        }

        .bdc-q-card-header {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 5px;
        }
        .bdc-q-flow-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .bdc-q-flow-name {
          font-family: 'DM Mono', monospace;
          font-size: 0.5rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
        }
        .bdc-q-entry-name {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.6875rem;
          color: #55545A;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          flex: 1;
        }

        .bdc-q-text {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.8125rem;
          color: #C8B89A;
          margin: 5px 0 10px;
          line-height: 1.4;
        }

        /* Options row */
        .bdc-opts-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .bdc-opt {
          background: #2C2216;
          border: 1px solid #3D2E1E;
          border-radius: 6px;
          padding: 5px 10px;
          font-family: 'DM Mono', monospace;
          font-size: 0.625rem;
          color: #8A7660;
          cursor: pointer;
          transition: background 0.15s, color 0.15s, border-color 0.15s, transform 0.1s;
        }
        .bdc-opt:hover {
          background: #3D3020;
          color: #C8B89A;
          border-color: #6B5540;
          transform: translateY(-1px);
        }
        .bdc-opt:active { transform: scale(0.96); }

        .bdc-opt--estimate {
          border-style: dashed;
          color: #B8A83A;
        }
        .bdc-opt--estimate:hover {
          border-style: dashed;
          color: #D4C060;
          background: rgba(184,168,58,0.1);
        }

        /* Custom input */
        .bdc-custom-row { margin-top: 8px; }
        .bdc-custom-input {
          background: transparent;
          border: none;
          border-bottom: 1px solid #3D2E1E;
          padding: 3px 4px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.75rem;
          color: #C8B89A;
          width: 120px;
          outline: none;
          transition: border-color 0.15s;
        }
        .bdc-custom-input::placeholder { color: #3D2E1E; }
        .bdc-custom-input:focus { border-bottom-color: #6B5540; }

        /* Answered state */
        .bdc-q-answered-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .bdc-q-answer-pill {
          font-family: 'DM Mono', monospace;
          font-size: 0.625rem;
          padding: 3px 8px;
          border-radius: 20px;
          background: rgba(138,170,90,0.12);
          color: #8AAA5A;
        }
        .bdc-q-edit-link {
          font-family: 'DM Sans', sans-serif;
          font-size: 0.6875rem;
          color: #55504A;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          transition: color 0.15s;
        }
        .bdc-q-edit-link:hover { color: #8A7660; }

        /* ── Body stats card ──────────────────────────────────── */
        .bdc-body-card {
          background: #221A0F;
          border: 1px solid #4A3828;
          border-left: 3px solid #B8893A;
          border-radius: 8px;
          padding: 14px;
          margin-bottom: 14px;
        }
        .bdc-body-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .bdc-body-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.5625rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: #B8893A;
        }
        .bdc-body-step {
          font-family: 'DM Mono', monospace;
          font-size: 0.5rem;
          color: #6B5540;
        }

        /* ── Mobile ───────────────────────────────────────────── */
        .bdc-mobile-wrap {
          display: flex;
          flex-direction: column;
          height: 100%;
          grid-column: 1 / -1;
        }
        .bdc-mobile-tabs {
          display: flex;
          border-bottom: 1px solid #2C2010;
          flex-shrink: 0;
        }
        .bdc-tab {
          flex: 1;
          padding: 10px;
          background: none;
          border: none;
          font-family: 'DM Mono', monospace;
          font-size: 0.625rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #55504A;
          cursor: pointer;
          transition: color 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .bdc-tab--active { color: #C8B89A; border-bottom: 2px solid #B8893A; }
        .bdc-tab-badge {
          background: #B8893A;
          color: #1A1208;
          font-size: 0.5rem;
          padding: 1px 5px;
          border-radius: 10px;
        }
        .bdc-mobile-content {
          flex: 1;
          overflow-y: auto;
          min-height: 0;
        }

        @media (max-width: 767px) {
          .bdc-overlay { padding: 0; align-items: flex-end; }
          .bdc-panel {
            width: 100%;
            max-width: 100%;
            height: 95dvh;
            height: 95vh;
            border-radius: 16px 16px 0 0;
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}

// ── SVG helpers ───────────────────────────────────────────────────────────────

function CheckMark() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
      <polyline points="1.5,4 3.5,6 6.5,2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
