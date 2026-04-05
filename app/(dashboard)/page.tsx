import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  getTodayEntryCount, getWeeklyStats, getActiveFlows,
  getMonthlySpend, getGlobalStreak, getFlowStreaks,
} from '@/lib/supabase/dashboard'
import KpiCard from '@/components/dashboard/KpiCard'
import QuickGlance from '@/components/dashboard/QuickGlance'
import BrainDumpBanner from '@/components/dashboard/BrainDumpBanner'
import {
  IconFlame, IconDashboard,
  IconHealth, IconSports, IconNutrition, IconReading,
  IconMusic, IconAcademic, IconWork, IconProjects, IconPeople, IconMoney,
} from '@/components/ui/Icons'
import Badge from '@/components/ui/Badge'

const STREAK_MILESTONES = [7, 14, 30, 60, 100]

const FLOWS_GRID = [
  { key: 'health',    name: 'Health',    path: '/flow/health',    color: '#3D9E8C', bg: 'rgba(61,158,140,0.12)',   Icon: IconHealth,    sub: 'Workout · Sleep · Vitals' },
  { key: 'sports',    name: 'Sports',    path: '/flow/sports',    color: '#4BA8B8', bg: 'rgba(75,168,184,0.12)',   Icon: IconSports,    sub: 'Bball · Cricket · Soccer' },
  { key: 'nutrition', name: 'Nutrition', path: '/flow/nutrition', color: '#6A9E52', bg: 'rgba(106,158,82,0.12)',  Icon: IconNutrition, sub: 'Meals · Macros · Water' },
  { key: 'reading',   name: 'Reading',   path: '/flow/reading',   color: '#B8893A', bg: 'rgba(184,137,58,0.12)',  Icon: IconReading,   sub: 'Books · Articles' },
  { key: 'music',     name: 'Music',     path: '/flow/music',     color: '#8B6DB8', bg: 'rgba(139,109,184,0.12)', Icon: IconMusic,     sub: 'Listening · Concerts' },
  { key: 'academic',  name: 'Academic',  path: '/flow/academic',  color: '#C4614A', bg: 'rgba(196,97,74,0.12)',   Icon: IconAcademic,  sub: 'MHA · Notes' },
  { key: 'work',      name: 'Work',      path: '/flow/work',      color: '#4A7FA8', bg: 'rgba(74,127,168,0.12)',  Icon: IconWork,      sub: 'Logs · Wins · Blockers' },
  { key: 'projects',  name: 'Projects',  path: '/flow/projects',  color: '#C4883A', bg: 'rgba(196,136,58,0.12)',  Icon: IconProjects,  sub: 'Active · Backlog' },
  { key: 'people',    name: 'People',    path: '/flow/people',    color: '#A8647A', bg: 'rgba(168,100,122,0.12)', Icon: IconPeople,    sub: 'Contacts · Interactions' },
  { key: 'money',     name: 'Money',     path: '/flow/money',     color: '#7DB84A', bg: 'rgba(125,184,74,0.12)',  Icon: IconMoney,     sub: 'Income · Expenses · Goals' },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const fullName = user?.user_metadata?.full_name || ''
  const firstName = fullName.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const [todayCount, weekly, activeFlows, monthlySpend, streak, flowStreaks] = await Promise.all([
    getTodayEntryCount(uid),
    getWeeklyStats(uid),
    getActiveFlows(uid),
    getMonthlySpend(uid),
    getGlobalStreak(uid),
    getFlowStreaks(uid),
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
    <div>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <p className="mono" style={{ color: 'var(--accent-amber)', fontSize: '0.6875rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
          {today}
        </p>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: 'clamp(1.75rem, 4vw, 2.6rem)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          lineHeight: 1.05,
          marginBottom: '6px',
        }}>
          Hey, <em style={{ fontStyle: 'italic', color: 'var(--accent-coral)' }}>{firstName}.</em>
        </h1>
        <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          {todayCount === 0
            ? '0 entries today — start with a Brain Dump'
            : `${todayCount} ${todayCount === 1 ? 'entry' : 'entries'} logged — keep going`
          }
        </p>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div className="kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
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
        <KpiCard
          label="Entries This Week"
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
        <KpiCard
          label="Flows Active"
          value={`${activeFlows.activeCount}/10`}
          accent="var(--accent-amber)"
          progress={activeProgress}
          sub={
            activeFlows.staleFlows.length > 0 ? (
              <span style={{ color: 'var(--accent-amber)' }}>
                {activeFlows.staleFlows.length} flow{activeFlows.staleFlows.length > 1 ? 's' : ''} untouched
              </span>
            ) : (
              <span style={{ color: 'var(--accent-grass)' }}>all flows active</span>
            )
          }
        />
        <KpiCard
          label="Money: This Month"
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

      {/* ── Streak milestones ───────────────────────────────────────────────── */}
      {milestonesHit.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Streak milestones</span>
          {milestonesHit.map(m => (
            <Badge key={m} color="var(--accent-amber)">{m} days</Badge>
          ))}
        </div>
      )}

      {/* ── Brain Dump CTA ───────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <BrainDumpBanner />
      </div>

      {/* ── Today's Summary ─────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '18px', height: '1px', background: 'var(--border-emphasis)' }} />
            <span className="section-label">Today&apos;s Summary</span>
          </div>
          <a href="#" style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem', color: '#4BA8B8', textDecoration: 'none' }}>
            View all entries ›
          </a>
        </div>

        {todayCount === 0 ? (
          <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '6px', minHeight: '90px', maxHeight: '90px', textAlign: 'center' }}>
            <div style={{ opacity: 0.25 }}>
              <IconDashboard size={24} color="var(--text-tertiary)" />
            </div>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
              No entries yet today
            </p>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '90px', maxHeight: '90px' }}>
            <div style={{ opacity: 0.4 }}>
              <IconDashboard size={20} color="var(--accent-teal)" />
            </div>
            <div>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {todayCount} {todayCount === 1 ? 'entry' : 'entries'} logged today
              </p>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Great work — keep the streak going
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── All Flows Grid ───────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '18px', height: '1px', background: 'var(--border-emphasis)' }} />
            <span className="section-label">All Flows</span>
          </div>
          <a href="#" style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.7rem', color: '#4BA8B8', textDecoration: 'none' }}>
            Manage Flows ›
          </a>
        </div>

        <div className="flows-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
          {FLOWS_GRID.map(({ key, name, path, color, bg, Icon, sub }) => {
            const streakCount = flowStreaks[key] ?? 0
            return (
              <Link
                key={key}
                href={path}
                className="flow-card"
                style={{ '--flow-color': color } as React.CSSProperties}
              >
                {/* Flow icon */}
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                  <Icon size={15} color={color} />
                </div>

                {/* Flow name + subtitle */}
                <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px' }}>
                  {name}
                </p>
                <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: 'var(--text-tertiary)', letterSpacing: '0.02em' }}>
                  {sub}
                </p>

                {/* Streak badge */}
                {streakCount >= 1 && (
                  <div style={{
                    position: 'absolute', top: '10px', right: '10px',
                    background: 'rgba(184,137,58,0.2)', color: '#B8893A',
                    borderRadius: '4px', padding: '2px 5px',
                    fontFamily: 'DM Mono, monospace', fontSize: '0.55rem', fontWeight: 600,
                    letterSpacing: '0.02em',
                  }}>
                    {streakCount}d
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      </div>

      {/* ── Quick Glance ────────────────────────────────────────────────────── */}
      <QuickGlance />

      <style>{`
        @media (max-width: 900px)  { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } .flows-grid { grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 600px)  { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } .flows-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 374px)  { .kpi-grid { grid-template-columns: 1fr !important; } .flows-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 640px)  { .qg-grid  { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  )
}
