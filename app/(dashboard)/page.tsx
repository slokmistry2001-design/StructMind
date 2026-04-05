import { createClient } from '@/lib/supabase/server'
import {
  getTodayEntryCount, getWeeklyStats, getActiveFlows,
  getMonthlySpend, getGlobalStreak,
} from '@/lib/supabase/dashboard'
import KpiCard from '@/components/dashboard/KpiCard'
import QuickGlance from '@/components/dashboard/QuickGlance'
import { IconFlame } from '@/components/ui/Icons'
import Badge from '@/components/ui/Badge'

const STREAK_MILESTONES = [7, 14, 30, 60, 100]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const fullName = user?.user_metadata?.full_name || ''
  const firstName = fullName.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const [todayCount, weekly, activeFlows, monthlySpend, streak] = await Promise.all([
    getTodayEntryCount(uid),
    getWeeklyStats(uid),
    getActiveFlows(uid),
    getMonthlySpend(uid),
    getGlobalStreak(uid),
  ])

  // KPI derived values
  const streakProgress = Math.round((streak.current / 7) * 100)
  const weeklyProgress = Math.min(Math.round((weekly.thisWeek / 7) * 100), 100)
  const activeProgress = Math.round((activeFlows.activeCount / 10) * 100)
  const moneyProgress = monthlySpend.budget > 0
    ? Math.round((monthlySpend.spent / monthlySpend.budget) * 100)
    : 0
  const moneyOver = monthlySpend.budget > 0 && monthlySpend.spent > monthlySpend.budget
  const milestonesHit = STREAK_MILESTONES.filter(m => streak.current >= m)

  return (
    <div style={{ maxWidth: '1100px' }}>

      {/* ── Header ──────────────────────────────────────────── */}
      <div style={{ marginBottom: '28px' }}>
        <p className="mono" style={{ color: 'var(--accent-amber)', fontSize: '0.6875rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
          {today}
        </p>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          lineHeight: 1.1,
          marginBottom: '6px',
        }}>
          Hey, <em style={{ fontStyle: 'italic', color: 'var(--accent-coral)' }}>{firstName}.</em>
        </h1>
        <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {todayCount === 0
            ? '0 entries today — start with a Brain Dump'
            : `${todayCount} ${todayCount === 1 ? 'entry' : 'entries'} logged — keep going`
          }
        </p>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }} className="kpi-grid">

        {/* Weekly Streak */}
        <KpiCard
          label="Weekly Streak"
          value={`${streak.current}`}
          accent="var(--accent-teal)"
          progress={streakProgress}
          icon={streak.current >= 3 ? <IconFlame size={14} color="currentColor" /> : undefined}
          sub={
            <span>
              <span style={{ color: 'var(--accent-teal)', marginRight: '3px' }}>↑</span>
              days active
              {streak.longest > 0 && (
                <span style={{ color: 'var(--text-tertiary)', marginLeft: '4px' }}>· best {streak.longest}</span>
              )}
            </span>
          }
        />

        {/* Entries This Week */}
        <KpiCard
          label="This Week"
          value={`${weekly.thisWeek}`}
          accent="var(--accent-cyan)"
          progress={weeklyProgress}
          sub={
            weekly.pctChange === null ? (
              <span style={{ color: 'var(--text-tertiary)' }}>no data last week</span>
            ) : (
              <span style={{ color: weekly.pctChange >= 0 ? 'var(--accent-teal)' : 'var(--accent-coral)' }}>
                {weekly.pctChange >= 0 ? '↑' : '↓'} {Math.abs(weekly.pctChange)}% vs last week
              </span>
            )
          }
        />

        {/* Active Flows */}
        <KpiCard
          label="Active Flows"
          value={`${activeFlows.activeCount}/10`}
          accent="var(--accent-amber)"
          progress={activeProgress}
          sub={
            activeFlows.staleFlows.length > 0 ? (
              <span style={{ color: 'var(--accent-amber)' }}>
                {activeFlows.staleFlows.length} flow{activeFlows.staleFlows.length > 1 ? 's' : ''} untouched &gt;7d
              </span>
            ) : (
              <span style={{ color: 'var(--accent-grass)' }}>all flows active</span>
            )
          }
        />

        {/* Money This Month */}
        <KpiCard
          label="Money This Month"
          value={`$${monthlySpend.spent.toFixed(0)}`}
          accent={moneyOver ? 'var(--accent-coral)' : 'var(--accent-grass)'}
          progress={moneyProgress}
          sub={
            monthlySpend.budget > 0 ? (
              <span style={{ color: moneyOver ? 'var(--accent-coral)' : 'var(--accent-grass)' }}>
                {moneyOver ? '↑' : '↓'} ${Math.abs(monthlySpend.spent - monthlySpend.budget).toFixed(0)} vs budget
              </span>
            ) : (
              <span style={{ color: 'var(--text-tertiary)' }}>no budget set</span>
            )
          }
        />
      </div>

      {/* ── Streak milestones ───────────────────────────────── */}
      {milestonesHit.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Streak milestones</span>
          {milestonesHit.map(m => (
            <Badge key={m} color="var(--accent-amber)">{m} days</Badge>
          ))}
        </div>
      )}

      {/* ── Quick Glance ─────────────────────────────────────── */}
      <QuickGlance />

      <style>{`
        @media (max-width: 640px) { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 374px) { .kpi-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  )
}
