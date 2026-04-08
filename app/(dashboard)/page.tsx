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
import ActivityCalendar from '@/components/dashboard/ActivityCalendar'
import TodoWidget from '@/components/dashboard/TodoWidget'
import GoalsWidget from '@/components/dashboard/GoalsWidget'
import SwipeableDeck from '@/components/ui/SwipeableDeck'

const STREAK_MILESTONES = [7, 14, 30, 60, 100]

const FLOWS_GRID = [
  { key: 'health',    name: 'Health',    path: '/flow/health',    color: '#B84A4A', bg: 'rgba(184,74,74,0.12)',   Icon: IconHealth,    sub: 'Workout · Sleep · Vitals' },
  { key: 'sports',    name: 'Sports',    path: '/flow/sports',    color: '#C4753A', bg: 'rgba(196,117,58,0.12)',  Icon: IconSports,    sub: 'Bball · Cricket · Soccer' },
  { key: 'nutrition', name: 'Nutrition', path: '/flow/nutrition', color: '#B8A83A', bg: 'rgba(184,168,58,0.12)', Icon: IconNutrition, sub: 'Meals · Macros · Water' },
  { key: 'reading',   name: 'Reading',   path: '/flow/reading',   color: '#8AAA5A', bg: 'rgba(138,170,90,0.12)', Icon: IconReading,   sub: 'Books · Articles' },
  { key: 'music',     name: 'Music',     path: '/flow/music',     color: '#3D6B45', bg: 'rgba(61,107,69,0.12)',  Icon: IconMusic,     sub: 'Listening · Concerts' },
  { key: 'academic',  name: 'Academic',  path: '/flow/academic',  color: '#3A8A8A', bg: 'rgba(58,138,138,0.12)', Icon: IconAcademic,  sub: 'MHA · Notes' },
  { key: 'work',      name: 'Work',      path: '/flow/work',      color: '#3A5F8A', bg: 'rgba(58,95,138,0.12)',  Icon: IconWork,      sub: 'Logs · Wins · Blockers' },
  { key: 'projects',  name: 'Projects',  path: '/flow/projects',  color: '#7A4A8A', bg: 'rgba(122,74,138,0.12)', Icon: IconProjects,  sub: 'Active · Backlog' },
  { key: 'people',    name: 'People',    path: '/flow/people',    color: '#8A4A6A', bg: 'rgba(138,74,106,0.12)', Icon: IconPeople,    sub: 'Contacts · Interactions' },
  { key: 'money',     name: 'Money',     path: '/flow/money',     color: '#7A8AAA', bg: 'rgba(122,138,170,0.12)',Icon: IconMoney,     sub: 'Income · Expenses · Goals' },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const fullName = user?.user_metadata?.full_name || ''
  const rawFirst = user?.user_metadata?.first_name
    || (fullName.trim().split(/\s+/)[0] || null)
    || user?.email?.split('@')[0]
    || 'there'
  const firstName = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase()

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

      {/* ── Top section — greeting left, widgets right ────────────────────── */}
      <div className="top-section">

        {/* Left — greeting + quote */}
        <div className="top-left">
          <h1 style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)',
            fontWeight: 600,
            color: '#B8B5AE',
            lineHeight: 1.05,
            marginBottom: '6px',
          }}>
            Hey,{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 600, color: 'var(--accent-coral)' }}>{firstName}.</em>
          </h1>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            {todayCount === 0
              ? '0 entries today — start with a Brain Dump'
              : `${todayCount} ${todayCount === 1 ? 'entry' : 'entries'} logged — keep going`
            }
          </p>
          <div className="quote-block">
            &ldquo;The secret of getting ahead is getting started.&rdquo;
            <span className="quote-author">— Mark Twain</span>
          </div>
        </div>

        {/* Right — 4 widgets */}
        <div className="top-right">
          <div className="widget-slot">
            <div style={{
              height: '100%',
              minHeight: '195px',
              background: '#1E1508',
              border: '1px solid #2C2010',
              borderRadius: '8px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
            }}>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.625rem',
                fontWeight: 600,
                color: '#4A3828',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '8px',
                flexShrink: 0,
              }}>Focus Note</span>
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <p style={{
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '12px',
                  fontStyle: 'italic',
                  color: 'var(--text-tertiary)',
                  textAlign: 'center',
                  lineHeight: 1.5,
                  maxWidth: '140px',
                }}>
                  Nothing pinned yet — add a focus note via Brain Dump
                </p>
              </div>
            </div>
          </div>
          <div className="widget-slot">
            <GoalsWidget />
          </div>
          <div className="widget-slot">
            <TodoWidget />
          </div>
          <div className="widget-slot">
            <ActivityCalendar />
          </div>
        </div>

      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div className="kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
        <KpiCard
          label="Weekly Streak"
          value={`${streak.current}`}
          accent="#5C4A32"
          progress={streakProgress}
          icon={streak.current >= 3 ? <IconFlame size={14} color="currentColor" /> : undefined}
          sub={
            <span>
              <span style={{ color: '#8A7660', marginRight: '3px' }}>↑</span>
              days active
              {streak.longest > 0 && (
                <span style={{ color: '#8A7660', marginLeft: '4px' }}>· best {streak.longest}</span>
              )}
            </span>
          }
        />
        <KpiCard
          label="Entries This Week"
          value={`${weekly.thisWeek}`}
          accent="#5C4A32"
          progress={weeklyProgress}
          sub={
            weekly.pctChange === null ? (
              <span style={{ color: '#8A7660' }}>no data last week</span>
            ) : (
              <span style={{ color: '#8A7660' }}>
                {weekly.pctChange >= 0 ? '↑' : '↓'} {Math.abs(weekly.pctChange)}% vs last week
              </span>
            )
          }
        />
        <KpiCard
          label="Flows Active"
          value={`${activeFlows.activeCount}/10`}
          accent="#5C4A32"
          progress={activeProgress}
          sub={
            activeFlows.staleFlows.length > 0 ? (
              <span style={{ color: '#8A7660' }}>
                {activeFlows.staleFlows.length} flow{activeFlows.staleFlows.length > 1 ? 's' : ''} untouched
              </span>
            ) : (
              <span style={{ color: '#8A7660' }}>all flows active</span>
            )
          }
        />
        <KpiCard
          label="Money: This Month"
          value={`$${monthlySpend.spent.toFixed(0)}`}
          accent="#5C4A32"
          progress={moneyProgress}
          sub={
            monthlySpend.budget > 0 ? (
              <span style={{ color: '#8A7660' }}>
                {moneyOver ? '↑' : '↓'} ${Math.abs(monthlySpend.spent - monthlySpend.budget).toFixed(0)} vs budget
              </span>
            ) : (
              <span style={{ color: '#8A7660' }}>no budget set</span>
            )
          }
        />
      </div>

      {/* ── Mobile Swipeable Deck ───────────────────────────────────────────── */}
      <div className="mobile-deck" style={{ marginBottom: '24px' }}>
        <SwipeableDeck
          defaultIndex={0}
          cards={[
            { label: 'To-Do',        content: <TodoWidget /> },
            { label: 'Goals',        content: <GoalsWidget /> },
            {
              label: 'Pinned Note',
              content: (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '268px' }}>
                  <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.75rem', color: 'var(--text-tertiary)', letterSpacing: '0.06em', opacity: 0.4 }}>
                    coming soon
                  </p>
                </div>
              ),
            },
            { label: 'Quick Glance', content: <QuickGlance /> },
          ]}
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
      <div style={{ marginBottom: '24px', marginTop: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '18px', height: '1px', background: '#3D3020' }} />
            <span className="section-label">Today&apos;s Summary</span>
          </div>
          <a href="#" className="section-link">
            View all entries<span className="section-link-arrow">→</span>
          </a>
        </div>

        {todayCount === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
            <div style={{ opacity: 0.4 }}>
              <IconDashboard size={13} color="#6B5540" />
            </div>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', color: '#C8B89A' }}>
              No entries yet — start with a Brain Dump
            </p>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px' }}>
            <div style={{ opacity: 0.4 }}>
              <IconDashboard size={20} color="var(--accent-teal)" />
            </div>
            <div>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: 500, color: '#C8B89A' }}>
                {todayCount} {todayCount === 1 ? 'entry' : 'entries'} logged today
              </p>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Great work — keep the streak going
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Quick Glance ────────────────────────────────────────────────────── */}
      <div className="desktop-quick-glance" style={{ marginTop: '32px', marginBottom: '24px' }}>
        <QuickGlance />
      </div>

      {/* ── All Flows Grid ───────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px', marginTop: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '18px', height: '1px', background: '#3D3020' }} />
            <span className="section-label">All Flows</span>
          </div>
          <a href="#" className="section-link">
            Manage Flows<span className="section-link-arrow">→</span>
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
                <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: '#C8B89A', marginBottom: '3px' }}>
                  {name}
                </p>
                <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#8A7660', letterSpacing: '0.02em' }}>
                  {sub}
                </p>

                {/* Streak badge */}
                {streakCount >= 1 && (
                  <div className="flow-streak-badge">{streakCount}d</div>
                )}
              </Link>
            )
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px)  { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } .flows-grid { grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 600px)  { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } .flows-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 374px)  { .kpi-grid { grid-template-columns: 1fr !important; } .flows-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 640px)  { .qg-grid  { grid-template-columns: 1fr !important; } }
        @media (max-width: 768px)  { .mobile-deck { display: block; } .desktop-quick-glance { display: none; } }
        @media (min-width: 769px)  { .mobile-deck { display: none; } }
      `}</style>
    </div>
  )
}
