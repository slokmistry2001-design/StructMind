import { createClient } from '@/lib/supabase/server'
import {
  getTodayEntryCount, getGlobalStreak, getFlowStreaks, getPinnedNote,
} from '@/lib/supabase/dashboard'
import { getQuickGlanceData } from '@/lib/supabase/quickGlance'
// import KpiStrip from '@/components/dashboard/KpiStrip' // KPI_STRIP_HIDDEN_V1
import QuickGlance from '@/components/dashboard/QuickGlance'
import BrainDumpBanner from '@/components/dashboard/BrainDumpBanner'
import { IconDashboard } from '@/components/ui/Icons'
import Badge from '@/components/ui/Badge'
import ActivityCalendar from '@/components/dashboard/ActivityCalendar'
import TodoWidget from '@/components/dashboard/TodoWidget'
import GoalsWidget from '@/components/dashboard/GoalsWidget'
import SwipeableDeck from '@/components/ui/SwipeableDeck'
import EodPanelController from '@/components/eod/EodPanelController'
import PageEntranceWrapper from '@/components/dashboard/PageEntranceWrapper'
import FlowsGrid from '@/components/dashboard/FlowsGrid'

const STREAK_MILESTONES = [7, 14, 30, 60, 100]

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

  const [todayCount, streak, flowStreaks, pinnedNote, quickGlance] = await Promise.all([
    getTodayEntryCount(uid),
    getGlobalStreak(uid),
    getFlowStreaks(uid),
    getPinnedNote(uid),
    getQuickGlanceData(uid),
  ])

  const milestonesHit = STREAK_MILESTONES.filter(m => streak.current >= m)

  return (
    <PageEntranceWrapper>
    <div>

      {/* ── Top section — greeting left, widgets right ────────────────────── */}
      <div className="top-section">

        {/* Left — greeting + quote */}
        <div className="top-left">
          <h1 style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)',
            fontWeight: 600,
            color: 'var(--text-secondary)',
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
              background: 'var(--surface)',
              border: pinnedNote
                ? '1px solid var(--border-emphasis)'
                : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
            }}>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.5625rem',
                fontWeight: 600,
                color: 'var(--accent-amber)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '10px',
                flexShrink: 0,
              }}>Focus Note</span>
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: pinnedNote ? 'flex-start' : 'center',
                justifyContent: pinnedNote ? 'flex-start' : 'center',
              }}>
                {pinnedNote ? (
                  <p style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '0.8125rem',
                    color: 'var(--text-primary)',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                  }}>
                    {pinnedNote}
                  </p>
                ) : (
                  <p style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '0.75rem',
                    fontStyle: 'italic',
                    color: 'var(--text-tertiary)',
                    textAlign: 'center',
                    lineHeight: 1.5,
                    maxWidth: '140px',
                  }}>
                    Nothing pinned — say &ldquo;note to self: …&rdquo; in Brain Dump
                  </p>
                )}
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

      {/* KPI_STRIP_HIDDEN_V1 — restore in later version */}
      {/* <KpiStrip /> */}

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
                <div style={{
                  minHeight: '268px', padding: '16px 18px',
                  display: 'flex', flexDirection: 'column',
                }}>
                  <span style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                    color: 'var(--accent-amber)', letterSpacing: '0.12em',
                    textTransform: 'uppercase', marginBottom: '12px',
                  }}>
                    Focus Note
                  </span>
                  {pinnedNote ? (
                    <p style={{
                      fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                      color: 'var(--text-primary)', lineHeight: 1.65,
                      whiteSpace: 'pre-wrap',
                    }}>
                      {pinnedNote}
                    </p>
                  ) : (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <p style={{
                        fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
                        fontStyle: 'italic', color: 'var(--text-tertiary)',
                        textAlign: 'center', lineHeight: 1.5, maxWidth: '200px',
                      }}>
                        Nothing pinned — say &ldquo;note to self: …&rdquo; in Brain Dump
                      </p>
                    </div>
                  )}
                </div>
              ),
            },
            { label: 'Quick Glance', content: <QuickGlance data={quickGlance} /> },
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
            <div style={{ width: '18px', height: '1px', background: 'var(--border-subtle)' }} />
            <span className="section-label">Today&apos;s Summary</span>
          </div>
          <a href="#" className="section-link">
            View all entries<span className="section-link-arrow">→</span>
          </a>
        </div>

        {todayCount === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
            <div style={{ opacity: 0.4 }}>
              <IconDashboard size={13} color="var(--border-emphasis)" />
            </div>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              No entries yet — start with a Brain Dump
            </p>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px' }}>
            <div style={{ opacity: 0.4 }}>
              <IconDashboard size={20} color="var(--accent-teal)" />
            </div>
            <div>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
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
        <QuickGlance data={quickGlance} />
      </div>

      {/* ── All Flows Grid ───────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px', marginTop: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '18px', height: '1px', background: 'var(--border-subtle)' }} />
            <span className="section-label">All Flows</span>
          </div>
          <a href="#" className="section-link">
            Manage Flows<span className="section-link-arrow">→</span>
          </a>
        </div>

        <FlowsGrid flowStreaks={flowStreaks} />
      </div>

      <EodPanelController />

      <style>{`
        @media (max-width: 900px)  { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } .flows-grid { grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 600px)  { .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; } .flows-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 374px)  { .kpi-grid { grid-template-columns: 1fr !important; } .flows-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 640px)  { .qg-grid  { grid-template-columns: 1fr !important; } }
        @media (max-width: 768px)  { .mobile-deck { display: block; } .desktop-quick-glance { display: none; } }
        @media (min-width: 769px)  { .mobile-deck { display: none; } }
      `}</style>
    </div>
    </PageEntranceWrapper>
  )
}
