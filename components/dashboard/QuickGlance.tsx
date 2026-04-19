import type { QuickGlanceData } from '@/lib/supabase/quickGlance'

function GlanceCard({ label, title, sub, leftBorder }: {
  label: string; title: string; sub: string; leftBorder: string
}) {
  return (
    <div style={{
      background: 'var(--surface)',
      borderTop: '1px solid var(--border-subtle)',
      borderRight: '1px solid var(--border-subtle)',
      borderBottom: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${leftBorder}`,
      borderRadius: '10px',
      padding: '14px 16px',
      transition: 'transform 0.2s var(--spring), box-shadow 0.2s var(--ease-out)',
      position: 'relative', overflow: 'hidden',
    }}
      className="qg-card"
    >
      <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: leftBorder, marginBottom: '6px' }}>{label}</p>
      <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.85rem', fontWeight: 500, color: '#C8B89A', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</p>
      <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>{sub}</p>
      <style>{`.qg-card:hover { transform: translateY(-1px); box-shadow: var(--shadow-card-hover); }`}</style>
    </div>
  )
}

export default function QuickGlance({ data }: { data: QuickGlanceData }) {
  const daysLabel = (n: number) => n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n}d ago`

  const budgetOver = data.monthlySpend.budget > 0 && data.monthlySpend.spent > data.monthlySpend.budget
  const budgetPct = data.monthlySpend.budget > 0
    ? Math.round((data.monthlySpend.spent / data.monthlySpend.budget) * 100)
    : null

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <div style={{ width: '18px', height: '1px', background: 'var(--border-emphasis)' }} />
        <span className="section-label">Quick Glance</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }} className="qg-grid">
        <GlanceCard
          label="Last Workout"
          leftBorder="var(--flow-health)"
          title={data.lastWorkout?.name ?? 'No workouts yet'}
          sub={data.lastWorkout
            ? [data.lastWorkout.detail, daysLabel(data.lastWorkout.daysAgo)].filter(Boolean).join(' · ')
            : 'Log a workout via Brain Dump'
          }
        />

        <GlanceCard
          label="Currently Reading"
          leftBorder="var(--flow-reading)"
          title={data.currentBook?.title ?? 'No book in progress'}
          sub={data.currentBook?.author ?? 'Add a book via Brain Dump'}
        />

        <GlanceCard
          label="Budget This Month"
          leftBorder="var(--flow-money)"
          title={`$${data.monthlySpend.spent.toFixed(2)} spent`}
          sub={
            budgetPct !== null
              ? `${budgetPct}% of $${data.monthlySpend.budget} budget${budgetOver ? ' — over!' : ''}`
              : 'Set a budget in settings'
          }
        />
      </div>
      <style>{`
        @media (max-width: 640px) { .qg-grid { grid-template-columns: 1fr !important; } }
        @media (min-width: 641px) and (max-width: 899px) { .qg-grid { grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  )
}
