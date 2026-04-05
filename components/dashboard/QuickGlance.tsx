'use client'

import { useEffect, useState } from 'react'
import { IconHealth, IconReading, IconMoney } from '@/components/ui/Icons'

interface QuickGlanceData {
  lastWorkout: { name: string; detail: string | null; daysAgo: number } | null
  currentBook: { title: string; author: string | null } | null
  monthlySpend: { spent: number; budget: number }
}

function SkeletonCard() {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '14px' }}>
      <div className="skeleton" style={{ width: '60%', height: '10px', borderRadius: '5px', marginBottom: '12px' }} />
      <div className="skeleton" style={{ width: '80%', height: '16px', borderRadius: '5px', marginBottom: '8px' }} />
      <div className="skeleton" style={{ width: '45%', height: '10px', borderRadius: '5px' }} />
    </div>
  )
}

function GlanceCard({ icon, label, title, sub, accent }: {
  icon: React.ReactNode; label: string; title: string; sub: string; accent: string
}) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '12px',
      padding: '14px', transition: 'transform 0.2s var(--spring), box-shadow 0.2s var(--ease-out)',
    }}
      className="qg-card"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ color: accent, display: 'flex', alignItems: 'center' }}>{icon}</span>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>{label}</span>
      </div>
      <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</p>
      <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem', color: 'var(--text-secondary)' }}>{sub}</p>
      <style>{`.qg-card:hover { transform: translateY(-2px) scale(1.015); box-shadow: var(--shadow-card-hover); }`}</style>
    </div>
  )
}

export default function QuickGlance() {
  const [data, setData] = useState<QuickGlanceData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/quick-glance')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const daysLabel = (n: number) => n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n}d ago`

  const budgetOver = data && data.monthlySpend.budget > 0 && data.monthlySpend.spent > data.monthlySpend.budget
  const budgetPct = data && data.monthlySpend.budget > 0
    ? Math.round((data.monthlySpend.spent / data.monthlySpend.budget) * 100)
    : null

  return (
    <div>
      <p className="section-label" style={{ marginBottom: '10px' }}>Quick Glance</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }} className="qg-grid">
        {loading ? (
          <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
        ) : (
          <>
            {/* Last Workout */}
            <GlanceCard
              icon={<IconHealth size={13} color="currentColor" />}
              label="Last Workout"
              accent="var(--accent-teal)"
              title={data?.lastWorkout?.name ?? 'No workouts yet'}
              sub={data?.lastWorkout
                ? [data.lastWorkout.detail, daysLabel(data.lastWorkout.daysAgo)].filter(Boolean).join(' · ')
                : 'Log a workout via Brain Dump'
              }
            />

            {/* Currently Reading */}
            <GlanceCard
              icon={<IconReading size={13} color="currentColor" />}
              label="Currently Reading"
              accent="var(--accent-purple)"
              title={data?.currentBook?.title ?? 'No book in progress'}
              sub={data?.currentBook?.author ?? 'Add a book via Brain Dump'}
            />

            {/* Budget */}
            <GlanceCard
              icon={<IconMoney size={13} color="currentColor" />}
              label="Budget This Month"
              accent={budgetOver ? 'var(--accent-coral)' : 'var(--accent-grass)'}
              title={`$${(data?.monthlySpend.spent ?? 0).toFixed(2)} spent`}
              sub={
                budgetPct !== null
                  ? `${budgetPct}% of $${data!.monthlySpend.budget} budget${budgetOver ? ' — over!' : ''}`
                  : 'Set a budget in settings'
              }
            />
          </>
        )}
      </div>
      <style>{`
        @media (max-width: 640px) { .qg-grid { grid-template-columns: 1fr !important; } }
        @media (min-width: 641px) and (max-width: 899px) { .qg-grid { grid-template-columns: repeat(2, 1fr) !important; } }
      `}</style>
    </div>
  )
}
