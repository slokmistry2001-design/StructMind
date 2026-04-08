import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getNutritionStats, getNutritionByDate } from '@/lib/supabase/nutrition'
import KpiCard from '@/components/dashboard/KpiCard'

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

// ── Icon ─────────────────────────────────────────────────────────────────────

function IconNutrition({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a9 9 0 0 0-9 9c0 4.17 2.84 7.67 6.69 8.69L12 22l2.31-2.31C18.16 18.67 21 15.17 21 11A9 9 0 0 0 12 2z"/>
      <path d="M12 6v6l3 3"/>
    </svg>
  )
}

// ── Water bar ────────────────────────────────────────────────────────────────

function WaterBar({ glasses }: { glasses: number }) {
  const goal = 8
  const pct = Math.min(100, Math.round((glasses / goal) * 100))
  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '5px',
      }}>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color: 'var(--text-tertiary)', letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>
          Water
        </span>
        <span style={{
          fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
          color: glasses > 0 ? 'var(--accent-cyan)' : 'var(--text-tertiary)',
          letterSpacing: '0.04em',
        }}>
          {glasses > 0 ? `${glasses} / ${goal} glasses` : 'Log via Brain Dump'}
        </span>
      </div>
      <div style={{
        height: '4px', borderRadius: '2px',
        background: 'var(--border-subtle)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: '2px',
          background: glasses > 0 ? 'var(--accent-cyan)' : 'transparent',
          transition: 'width 0.3s ease',
        }} />
      </div>
    </div>
  )
}

// ── Macro chip ───────────────────────────────────────────────────────────────

function MacroChip({
  label, value, unit, color,
}: {
  label: string; value: number; unit?: string; color: string
}) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '5px 10px',
      background: 'var(--surface-elevated)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '6px',
      minWidth: '56px',
    }}>
      <span style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '1rem', fontWeight: 500,
        color,
        lineHeight: 1.1,
      }}>
        {value}{unit ?? ''}
      </span>
      <span style={{
        fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
        color: 'var(--text-tertiary)', letterSpacing: '0.08em',
        textTransform: 'uppercase', marginTop: '2px',
      }}>
        {label}
      </span>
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

  const accent = 'var(--accent-grass)'

  return (
    <div style={{ maxWidth: '1100px' }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/"
          style={{
            fontFamily: 'DM Mono, monospace',
            color: 'var(--text-tertiary)',
            fontSize: '0.6875rem',
            letterSpacing: '0.06em',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '16px',
            textTransform: 'uppercase',
          }}
        >
          ← Dashboard
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'rgba(138,170,90,0.1)',
            border: '1px solid rgba(138,170,90,0.22)',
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
          accent="var(--accent-coral)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>daily avg</span>}
        />
        <KpiCard
          label="Avg Protein"
          value={`${stats.avgDailyProtein}g`}
          accent="var(--accent-teal)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>per day</span>}
        />
        <KpiCard
          label="Avg Carbs"
          value={`${stats.avgDailyCarbs}g`}
          accent="var(--accent-cyan)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>per day</span>}
        />
        <KpiCard
          label="Avg Fat"
          value={`${stats.avgDailyFat}g`}
          accent="var(--accent-amber)"
          sub={<span style={{ color: 'var(--text-tertiary)' }}>per day</span>}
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
            {stats.daysTracked} day{stats.daysTracked !== 1 ? 's' : ''} tracked · {stats.totalMealsLogged} meals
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
            Start with a Brain Dump — mention meals, macros, or water intake
          </p>
        </div>
      ) : (
        /* ── Day Cards ───────────────────────────────────────────────────── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {days.map(day => (
            <div key={day.date} className="nutrition-day-card">

              {/* Date row */}
              <div style={{
                display: 'flex', alignItems: 'baseline',
                justifyContent: 'space-between', marginBottom: '10px',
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

              {/* Macro chips */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <MacroChip label="Cal"     value={day.totalCalories}            color="var(--accent-coral)" />
                <MacroChip label="Protein" value={Math.round(day.totalProtein)} unit="g" color="var(--accent-teal)" />
                <MacroChip label="Carbs"   value={Math.round(day.totalCarbs)}   unit="g" color="var(--accent-cyan)" />
                <MacroChip label="Fat"     value={Math.round(day.totalFat)}     unit="g" color="var(--accent-amber)" />
              </div>

              {/* Meal count */}
              <p style={{
                fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
                color: 'var(--text-tertiary)', letterSpacing: '0.04em',
                marginTop: '8px',
              }}>
                {day.mealCount} meal{day.mealCount !== 1 ? 's' : ''} logged
              </p>

              {/* Water bar */}
              <WaterBar glasses={day.waterGlasses} />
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
          padding: 12px 14px;
          box-shadow: var(--shadow-card);
          transition: transform 0.2s var(--spring), border-color 0.15s ease;
        }
        .nutrition-day-card:hover {
          transform: translateY(-1px);
          border-color: rgba(138,170,90,0.3);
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
