import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getMoneyStats, getExpenses, getCategoryBreakdown, groupByDay } from '@/lib/supabase/money'
import KpiCard from '@/components/dashboard/KpiCard'
import { IconMoney, IconChevronLeft } from '@/components/ui/Icons'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  }).toUpperCase()
}

function formatRelative(dateStr: string): string {
  const diffDays = Math.floor(
    (Date.now() - new Date(dateStr + 'T00:00:00').getTime()) / 86_400_000,
  )
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  return `${diffDays}d ago`
}

function formatAmount(amount: number | null): string {
  if (amount == null) return '—'
  return `$${(amount).toFixed(2)}`
}

const CATEGORY_COLORS: Record<string, string> = {
  food:          'var(--accent-amber)',
  groceries:     'var(--accent-grass)',
  transport:     'var(--accent-teal)',
  entertainment: 'var(--accent-purple)',
  health:        'var(--accent-coral)',
  shopping:      'var(--accent-cyan)',
  subscriptions: 'var(--accent-amber)',
  utilities:     'var(--text-secondary)',
  rent:          'var(--accent-coral)',
  other:         'var(--text-tertiary)',
}

function categoryColor(cat: string | null): string {
  if (!cat) return 'var(--text-tertiary)'
  return CATEGORY_COLORS[cat.toLowerCase()] ?? 'var(--text-secondary)'
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function MoneyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const uid = user.id
  const [stats, allExpenses] = await Promise.all([
    getMoneyStats(uid),
    getExpenses(uid),
  ])

  const byCategory = getCategoryBreakdown(allExpenses)
  const byDay = groupByDay(allExpenses)
  const accent = '#7A8AAA'
  const maxCategory = byCategory[0]?.total ?? 1

  return (
    <div style={{ maxWidth: '1100px' }}>

      <FlowSwitcherStrip />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/flow"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            minHeight: '44px', padding: '0 8px', marginLeft: '-8px', marginBottom: '8px',
            fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
            color: 'var(--text-secondary)', textDecoration: 'none',
            borderRadius: '8px', transition: 'color 0.15s ease',
          }}
        >
          <IconChevronLeft size={16} color="currentColor" />
          Flows
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: `${accent}18`, border: `1px solid ${accent}30`,
            borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <IconMoney size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500, color: 'var(--text-primary)', marginBottom: '3px',
            }}>
              Money Flow
            </h1>
            <p style={{ fontFamily: 'DM Mono, monospace', color: 'var(--text-tertiary)', fontSize: '0.75rem', letterSpacing: '0.04em' }}>
              Expenses · Categories · Spending trends
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="money-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="This Month"
          value={`$${stats.totalThisMonth.toFixed(0)}`}
          accent={accent}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>{stats.expenseCount} items</span>}
        />
        <KpiCard
          label="This Week"
          value={`$${stats.totalThisWeek.toFixed(0)}`}
          accent="var(--accent-teal)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>spent</span>}
        />
        <KpiCard
          label="Top Category"
          value={stats.topCategory ?? '—'}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>this month</span>}
        />
        <KpiCard
          label="Daily Avg"
          value={stats.expenseCount > 0 ? `$${(stats.totalThisMonth / 30).toFixed(0)}` : '—'}
          accent="var(--accent-coral)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>est. 30-day</span>}
        />
      </div>

      {allExpenses.length === 0 ? (
        /* ── Empty State ─────────────────────────────────────────────────── */
        <div className="card" style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          minHeight: '180px', gap: '8px', textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconMoney size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No expenses logged yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump — "spent $12 on lunch" or "paid $80 for groceries"
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>

          {/* ── Category Breakdown ──────────────────────────────────────────── */}
          {byCategory.length > 0 && (
            <div className="card" style={{ padding: '20px' }}>
              <h2 style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                fontWeight: 500, color: 'var(--text-primary)', marginBottom: '16px',
              }}>
                By Category
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {byCategory.slice(0, 8).map(({ category, total, count }) => (
                  <div key={category} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                      color: categoryColor(category), textTransform: 'capitalize',
                      width: '100px', flexShrink: 0, letterSpacing: '0.03em',
                    }}>
                      {category}
                    </span>
                    <div style={{
                      flex: 1, height: '6px', background: 'var(--border-subtle)', borderRadius: '3px', overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.round((total / maxCategory) * 100)}%`,
                        background: categoryColor(category),
                        borderRadius: '3px',
                      }} />
                    </div>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                      color: 'var(--text-secondary)', width: '52px', textAlign: 'right', flexShrink: 0,
                    }}>
                      ${total.toFixed(0)}
                    </span>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                      color: 'var(--text-tertiary)', width: '24px', textAlign: 'right', flexShrink: 0,
                    }}>
                      ×{count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Daily Log ───────────────────────────────────────────────────── */}
          <div>
            <h2 style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
              fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px',
            }}>
              Expense Log
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {byDay.slice(0, 30).map(({ date, expenses, dayTotal }) => (
                <div key={date} className="card" style={{ padding: '16px' }}>
                  {/* Day header */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: '12px',
                  }}>
                    <div>
                      <span style={{
                        fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                        color: 'var(--text-secondary)', letterSpacing: '0.05em',
                      }}>
                        {formatDate(date)}
                      </span>
                      <span style={{
                        fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                        color: 'var(--text-tertiary)', marginLeft: '8px',
                      }}>
                        {formatRelative(date)}
                      </span>
                    </div>
                    <span style={{
                      fontFamily: 'DM Mono, monospace', fontSize: '0.875rem',
                      color: 'var(--text-primary)', fontWeight: 500,
                    }}>
                      ${dayTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Expense items */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {expenses.map(exp => (
                      <div key={exp.id} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: '12px', paddingTop: '8px',
                        borderTop: '1px solid var(--border-subtle)',
                      }}>
                        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {exp.category && (
                            <div style={{
                              width: '3px', height: '32px', borderRadius: '2px', flexShrink: 0,
                              background: categoryColor(exp.category),
                            }} />
                          )}
                          <div>
                            <div style={{
                              fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
                              color: 'var(--text-primary)',
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                              {exp.description ?? 'Expense'}
                            </div>
                            {exp.category && (
                              <div style={{
                                fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                                color: categoryColor(exp.category), textTransform: 'capitalize',
                                letterSpacing: '0.03em',
                              }}>
                                {exp.category}
                              </div>
                            )}
                          </div>
                        </div>
                        <span style={{
                          fontFamily: 'DM Mono, monospace', fontSize: '0.9375rem',
                          color: 'var(--text-primary)', fontWeight: 500, flexShrink: 0,
                        }}>
                          {formatAmount(exp.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .money-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  )
}
