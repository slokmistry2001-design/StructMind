import {
  IconHealth, IconNutrition, IconMoney, IconReading,
  IconMusic, IconSports, IconPeople, IconWork, IconProjects, IconAcademic,
} from '@/components/ui/Icons'

// ── Parsed JSON shape from /api/brain-dump ────────────────────────────────────

export interface ParsedExercise {
  name: string
  weight: number | null
  reps: number | null
  sets: number | null
}

export interface ParsedMeal {
  name: string
  protein: number | null
  calories: number | null
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null
}

export interface ParsedExpense {
  description: string
  amount: number
  category: string | null
}

export interface ParsedSong {
  name: string
  artist: string | null
}

export interface ParsedPerson {
  name: string
  context: string | null
}

export interface ParsedTodoItem {
  text: string
  due_date: string | null
  category: 'short_term' | 'long_term'
  detected_flow: string | null
}

export interface ParsedDump {
  health: {
    workout: string | null
    exercises: ParsedExercise[]
    sleep: number | null
  }
  nutrition: {
    meals: ParsedMeal[]
  }
  money: {
    expenses: ParsedExpense[]
  }
  reading: {
    book_title: string | null
    book_progress: string | null
  }
  music: {
    songs: ParsedSong[]
  }
  sports: {
    session: string | null
    notes: string | null
  }
  people: {
    mentioned: ParsedPerson[]
  }
  work: {
    notes: string | null
    wins: string | null
    blockers: string | null
  }
  projects: {
    milestone: string | null
    notes: string | null
  }
  academic: {
    course: string | null
    notes: string | null
  }
  journal: {
    mood: string | null
    note: string | null
  }
  goals: {
    items: Array<{ text: string; flow: string | null; current_best: string | null }>
  }
  todo: {
    items: ParsedTodoItem[]
  }
  pinned_note: {
    text: string | null
  }
  review: string[]
}

// ── Confirmation screen ───────────────────────────────────────────────────────

export type FlowKey =
  | 'health' | 'nutrition' | 'money' | 'reading' | 'music'
  | 'sports' | 'people' | 'work' | 'projects' | 'academic' | 'journal' | 'goal'
  | 'todo' | 'pinned_note'

export interface ConfirmItem {
  id: string        // stable key for toggle state
  flow: FlowKey
  label: string     // primary display text (DM Sans)
  detail: string | null  // numerical / secondary detail (DM Mono)
  checked: boolean
  isReview?: boolean  // true → render in amber Review section
  rawData?: Record<string, unknown>  // original parsed object for DB insert
}

// ── Flow config: label, CSS colour variable, icon component ──────────────────

export const FLOW_CONFIG: Record<FlowKey, {
  label: string
  color: string   // CSS var — e.g. 'var(--accent-teal)'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Icon: (props: any) => React.ReactElement
}> = {
  health:    { label: 'Health',    color: 'var(--accent-teal)',   Icon: IconHealth    },
  nutrition: { label: 'Nutrition', color: 'var(--accent-grass)',  Icon: IconNutrition },
  money:     { label: 'Money',     color: 'var(--accent-amber)',  Icon: IconMoney     },
  reading:   { label: 'Reading',   color: 'var(--accent-purple)', Icon: IconReading   },
  music:     { label: 'Music',     color: 'var(--accent-cyan)',   Icon: IconMusic     },
  sports:    { label: 'Sports',    color: 'var(--accent-coral)',  Icon: IconSports    },
  people:    { label: 'People',    color: 'var(--accent-teal)',   Icon: IconPeople    },
  work:      { label: 'Work',      color: 'var(--accent-amber)',  Icon: IconWork      },
  projects:  { label: 'Projects',  color: 'var(--accent-coral)',  Icon: IconProjects  },
  academic:  { label: 'Academic',  color: 'var(--accent-purple)', Icon: IconAcademic  },
  journal:   { label: 'Journal',   color: 'var(--accent-cyan)',   Icon: IconMusic     },
  goal:        { label: 'Goals',       color: 'var(--accent-purple)', Icon: IconProjects  },
  todo:        { label: 'To-Do',       color: 'var(--accent-amber)',  Icon: IconWork      },
  pinned_note: { label: 'Pinned Note', color: 'var(--accent-cyan)',   Icon: IconProjects  },
}

// ── Flatten ParsedDump → ConfirmItem[] ────────────────────────────────────────

export function flattenParsed(parsed: ParsedDump): ConfirmItem[] {
  const items: ConfirmItem[] = []
  let seq = 0
  const id = (flow: FlowKey) => `${flow}-${seq++}`

  // Health — workout summary
  if (parsed.health.workout) {
    items.push({ id: id('health'), flow: 'health', label: parsed.health.workout, detail: null, checked: true,
      rawData: { type: 'workout_log', workout_type: parsed.health.workout } })
  }
  // Health — individual exercises
  for (const ex of parsed.health.exercises ?? []) {
    const parts: string[] = []
    if (ex.weight) parts.push(`${ex.weight} lbs`)
    if (ex.reps)   parts.push(`${ex.reps} reps`)
    if (ex.sets)   parts.push(`${ex.sets} sets`)
    items.push({
      id: id('health'), flow: 'health',
      label: ex.name,
      detail: parts.length ? parts.join(' × ') : null,
      checked: true,
      rawData: { type: 'exercise', exercise_name: ex.name, weight: ex.weight, reps: ex.reps, sets: ex.sets },
    })
  }
  // Health — sleep
  if (parsed.health.sleep != null) {
    items.push({ id: id('health'), flow: 'health', label: 'Sleep', detail: `${parsed.health.sleep} hrs`, checked: true,
      rawData: { type: 'sleep', duration: parsed.health.sleep } })
  }

  // Nutrition — meals
  for (const meal of parsed.nutrition.meals ?? []) {
    const parts: string[] = []
    if (meal.calories) parts.push(`~${meal.calories} cal`)
    if (meal.protein)  parts.push(`${meal.protein}g protein`)
    items.push({
      id: id('nutrition'), flow: 'nutrition',
      label: meal.name + (meal.meal_type ? ` (${meal.meal_type})` : ''),
      detail: parts.length ? parts.join(' · ') : null,
      checked: true,
      rawData: { meal_name: meal.name, protein: meal.protein, calories: meal.calories, meal_type: meal.meal_type },
    })
  }

  // Money — expenses
  for (const exp of parsed.money.expenses ?? []) {
    items.push({
      id: id('money'), flow: 'money',
      label: exp.description,
      detail: `${exp.amount != null ? `$${exp.amount.toFixed(2)}` : '—'}${exp.category ? ` · ${exp.category}` : ''}`,
      checked: true,
      rawData: { description: exp.description, amount: exp.amount, category: exp.category },
    })
  }

  // Reading
  if (parsed.reading.book_title) {
    items.push({
      id: id('reading'), flow: 'reading',
      label: parsed.reading.book_title,
      detail: parsed.reading.book_progress,
      checked: true,
      rawData: { title: parsed.reading.book_title, notes: parsed.reading.book_progress },
    })
  }

  // Music — songs
  for (const song of parsed.music.songs ?? []) {
    items.push({
      id: id('music'), flow: 'music',
      label: song.name,
      detail: song.artist,
      checked: true,
      rawData: { name: song.name, artist: song.artist },
    })
  }

  // Sports
  if (parsed.sports.session) {
    items.push({
      id: id('sports'), flow: 'sports',
      label: parsed.sports.session,
      detail: parsed.sports.notes,
      checked: true,
      rawData: { type: 'sport', workout_type: parsed.sports.session, notes: parsed.sports.notes },
    })
  }

  // People
  for (const person of parsed.people.mentioned ?? []) {
    items.push({
      id: id('people'), flow: 'people',
      label: person.name,
      detail: person.context,
      checked: true,
      rawData: { name: person.name, context: person.context },
    })
  }

  // Work
  if (parsed.work.notes || parsed.work.wins || parsed.work.blockers) {
    const parts: string[] = []
    if (parsed.work.wins)     parts.push(`Win: ${parsed.work.wins}`)
    if (parsed.work.blockers) parts.push(`Blocked: ${parsed.work.blockers}`)
    items.push({
      id: id('work'), flow: 'work',
      label: parsed.work.notes ?? 'Work log',
      detail: parts.length ? parts.join(' · ') : null,
      checked: true,
      rawData: { notes: parsed.work.notes, wins: parsed.work.wins, blockers: parsed.work.blockers },
    })
  }

  // Projects
  if (parsed.projects.milestone || parsed.projects.notes) {
    items.push({
      id: id('projects'), flow: 'projects',
      label: parsed.projects.milestone ?? 'Project update',
      detail: parsed.projects.notes,
      checked: true,
      rawData: { milestone: parsed.projects.milestone, notes: parsed.projects.notes },
    })
  }

  // Academic
  if (parsed.academic.course || parsed.academic.notes) {
    items.push({
      id: id('academic'), flow: 'academic',
      label: parsed.academic.course ?? 'Academic log',
      detail: parsed.academic.notes,
      checked: true,
      rawData: { course: parsed.academic.course, notes: parsed.academic.notes },
    })
  }

  // Journal
  if (parsed.journal.mood || parsed.journal.note) {
    items.push({
      id: id('journal'), flow: 'journal',
      label: parsed.journal.note ?? 'Journal entry',
      detail: parsed.journal.mood ? `Mood: ${parsed.journal.mood}` : null,
      checked: true,
      rawData: { mood: parsed.journal.mood, text: parsed.journal.note },
    })
  }

  // Goals
  for (const goal of parsed.goals?.items ?? []) {
    items.push({
      id: id('goal'), flow: 'goal',
      label: goal.text,
      detail: goal.current_best ? `Best: ${goal.current_best}` : null,
      checked: true,
      rawData: { text: goal.text, flow: goal.flow, current_best: goal.current_best },
    })
  }

  // Todos
  for (const todo of parsed.todo?.items ?? []) {
    items.push({
      id: id('todo'), flow: 'todo',
      label: todo.text,
      detail: [
        todo.due_date ? `Due ${todo.due_date}` : null,
        todo.detected_flow ?? null,
      ].filter(Boolean).join(' · ') || null,
      checked: true,
      rawData: { text: todo.text, due_date: todo.due_date, category: todo.category, detected_flow: todo.detected_flow },
    })
  }

  // Pinned note
  if (parsed.pinned_note?.text) {
    items.push({
      id: id('pinned_note'), flow: 'pinned_note',
      label: parsed.pinned_note.text,
      detail: null,
      checked: true,
      rawData: { text: parsed.pinned_note.text },
    })
  }

  // Review — ambiguous items, amber, unchecked by default
  for (const note of parsed.review ?? []) {
    items.push({
      id: `review-${seq++}`, flow: 'journal',
      label: note,
      detail: null,
      checked: false,
      isReview: true,
    })
  }

  return items
}
