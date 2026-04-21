import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getNutritionStats, getNutritionByDate } from '@/lib/supabase/nutrition'
import KpiCard from '@/components/dashboard/KpiCard'
import { IconChevronLeft } from '@/components/ui/Icons'
import FlowSwitcherStrip from '@/components/ui/FlowSwitcherStrip'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()
}

function formatRelative(dateStr: string): string {
  const diffDays = Math.floor(
    (Date.now() - new Date(dateStr + 'T00:00:00').getTime()) / 86_400_000,
  )
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  return `${diffDays}d ago`
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// ── Icon ─────────────────────────────────────────────────────────────────────

function IconNutrition({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
      <path d="M8 12h8M12 8v8"/>
    </svg>
  )
}

// ── MacroBar ─────────────────────────────────────────────────────────────────

const MACRO_GOALS = { protein: 150, carbs: 250, fat: 70 }

function MacroBar({
  label, value, goal, color,
}: {
  label: string; value: number; goal: number; color: string
}) {
  const pct = Math.min(100, Math.round((value / goal) * 100))
  return (
    <div style={{ flex: 1, minWidth: '80px' }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        marginBottom: '4px',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
          color: 'var(--text-tertiary)', letterSpacing: '0.09em', textTransform: 'uppercase',
        }}>
          {label}
        </span>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color, letterSpacing: '0.04em',
        }}>
          {Math.round(value)}g
        </span>
      </div>
      <div style={{
        height: '3px', borderRadius: '2px',
        background: 'var(--border-subtle)', overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: '2px',
          background: color, transition: 'width 0.3s ease',
        }} />
      </div>
    </div>
  )
}

// ── WaterTracker ─────────────────────────────────────────────────────────────

function WaterTracker({ glasses }: { glasses: number }) {
  const goal = 8
  const filled = Math.min(goal, glasses)
  return (
    <div style={{ marginTop: '12px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '6px',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
          color: 'var(--text-tertiary)', letterSpacing: '0.09em', textTransform: 'uppercase',
        }}>
          Water
        </span>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color: glasses > 0 ? 'var(--accent-cyan)' : 'var(--text-tertiary)',
          letterSpacing: '0.04em',
        }}>
          {glasses > 0 ? `${glasses} / ${goal} glasses` : '—'}
        </span>
      </div>
      <div style={{ display: 'flex', gap: '4px' }}>
        {Array.from({ length: goal }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: '6px',
              borderRadius: '3px',
              background: i < filled ? 'var(--accent-cyan)' : 'var(--border-subtle)',
              transition: 'background 0.2s ease',
            }}
          />
        ))}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function NutritionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user!.id

  const [stats, days] = await Promise.all([
    getNutritionStats(uid),
    getNutritionByDate(uid),
  ])

  const accent = '#B8A83A'

  return (
    <div style={{ maxWidth: '1100px' }}>

      <FlowSwitcherStrip />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/flow"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            minHeight: '44px',
            padding: '0 8px',
            marginLeft: '-8px',
            marginBottom: '8px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            textDecoration: 'none',
            borderRadius: '8px',
            transition: 'color 0.15s ease',
          }}
        >
          <IconChevronLeft size={16} color="currentColor" />
          Flows
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'rgba(184,168,58,0.1)',
            border: '1px solid rgba(184,168,58,0.22)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <IconNutrition size={20} color={accent} />
          </div>
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.375rem, 2.5vw, 1.75rem)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              marginBottom: '3px',
            }}>
              Nutrition Flow
            </h1>
            <p style={{
              fontFamily: 'DM Mono, monospace',
              color: 'var(--text-tertiary)',
              fontSize: '0.75rem',
              letterSpacing: '0.04em',
            }}>
              Meals · Macros · Water
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────────── */}
      <div
        className="nutrition-kpi-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '28px' }}
      >
        <KpiCard
          label="Avg Daily Calories"
          value={`${stats.avgDailyCalories}`}
          accent={accent}
          sub={<span style={{ color: 'var(--text-tertiary)' }}>kcal / day</span>}
        />
        <KpiCard
          label="Avg Protein"
          value={`${stats.avgDailyProtein}g`}
          accent="var(--accent-teal)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>per day</span>}
        />
        <KpiCard
          label="Avg Water"
          value={`${stats.avgDailyWater}`}
          accent="var(--accent-cyan)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>glasses / day</span>}
        />
        <KpiCard
          label="Days Logged"
          value={`${stats.daysTracked}`}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>
            {stats.totalMealsLogged} meals total
          </span>}
        />
      </div>

      {/* ── Section label ───────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.625rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-tertiary)',
        }}>
          Daily Log
        </span>
        {days.length > 0 && (
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.5625rem',
            color: 'var(--text-tertiary)',
            letterSpacing: '0.06em',
          }}>
            {stats.daysTracked} day{stats.daysTracked !== 1 ? 's' : ''} tracked
          </span>
        )}
      </div>

      {/* ── Empty State ─────────────────────────────────────────────────────── */}
      {days.length === 0 ? (
        <div className="card" style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          minHeight: '180px', gap: '8px', textAlign: 'center',
        }}>
          <div style={{ opacity: 0.25, marginBottom: '4px' }}>
            <IconNutrition size={28} color={accent} />
          </div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            No nutrition logged yet
          </p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
            Use Brain Dump to log meals, macros, or water intake
          </p>
        </div>
      ) : (
        /* ── Day Cards ───────────────────────────────────────────────────── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {days.map(day => (
            <div key={day.date} className="nutrition-day-card">

              {/* Date row */}
              <div style={{
                display: 'flex', alignItems: 'baseline',
                justifyContent: 'space-between', marginBottom: '12px',
              }}>
                <span style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                  color: accent, letterSpacing: '0.06em', fontWeight: 500,
                }}>
                  {formatDate(day.date)}
                </span>
                <span style={{
                  fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                  color: 'var(--text-tertiary)', letterSpacing: '0.04em',
                }}>
                  {formatRelative(day.date)}
                </span>
              </div>

              {/* Meal breakdown */}
              {day.meals.length > 0 && (
                <div style={{
                  display: 'flex', flexDirection: 'column',
                  marginBottom: '12px',
                }}>
                  {day.meals.map((meal, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'baseline',
                      justifyContent: 'space-between',
                      padding: '4px 0',
                      borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        {meal.meal_type && (
                          <span style={{
                            fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
                            color: 'var(--text-tertiary)', letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                          }}>
                            {capitalize(meal.meal_type)}
                          </span>
                        )}
                        <span style={{
                          fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
                          color: 'var(--text-secondary)',
                        }}>
                          {meal.meal_name}
                        </span>
                      </div>
                      <span style={{
                        fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                        color: 'var(--text-tertiary)', letterSpacing: '0.03em',
                      }}>
                        {meal.calories > 0 ? `${meal.calories} kcal` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Macro progress bars */}
              <div style={{
                display: 'flex', gap: '10px',
                padding: '10px 0',
                borderTop: '1px solid var(--border-subtle)',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '2px',
              }}>
                <MacroBar
                  label="Protein"
                  value={day.totalProtein}
                  goal={MACRO_GOALS.protein}
                  color="var(--accent-teal)"
                />
                <MacroBar
                  label="Carbs"
                  value={day.totalCarbs}
                  goal={MACRO_GOALS.carbs}
                  color="var(--accent-cyan)"
                />
                <MacroBar
                  label="Fat"
                  value={day.totalFat}
                  goal={MACRO_GOALS.fat}
                  color="var(--accent-amber)"
                />
              </div>

              {/* Total calories */}
              <div style={{
                display: 'flex', justifyContent: 'flex-end', marginTop: '6px',
              }}>
                <span style={{
                  fontFamily: 'Cormorant Garamond, Georgia, serif',
                  fontSize: '1.0625rem', fontWeight: 500,
                  color: accent,
                  letterSpacing: '0.02em',
                }}>
                  {day.totalCalories.toLocaleString()}
                  <span style={{
                    fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                    color: 'var(--text-tertiary)', letterSpacing: '0.06em',
                    marginLeft: '4px', fontWeight: 400,
                  }}>
                    kcal
                  </span>
                </span>
              </div>

              {/* Water tracker */}
              <WaterTracker glasses={day.waterGlasses} />
            </div>
          ))}
        </div>
      )}

      <style>{`
        .nutrition-day-card {
          background:
            repeating-linear-gradient(
              0deg,
              rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
              rgba(200,184,154,0.018) 3px, rgba(200,184,154,0.018) 4px
            ),
            linear-gradient(160deg, rgba(255,255,255,0.02) 0%, transparent 60%),
            var(--surface);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 14px 16px;
          box-shadow: var(--shadow-card);
          transition: transform 0.2s var(--spring), border-color 0.15s ease;
        }
        .nutrition-day-card:hover {
          transform: translateY(-1px);
          border-color: rgba(184,168,58,0.3);
        }
        @media (max-width: 640px) {
          .nutrition-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 374px) {
          .nutrition-kpi-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
