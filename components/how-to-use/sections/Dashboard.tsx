import ComponentPreview from '../ComponentPreview'
import FeatureCard from '../FeatureCard'

interface WidgetDocProps {
  title: string
  accent: string
  what: string
  how: string
  why: string
  tip?: string
  imgSrc?: string
  imgCaption?: string
}

function WidgetDoc({ title, accent, what, how, why, tip, imgSrc, imgCaption }: WidgetDocProps) {
  return (
    <div style={{
      background: `
        repeating-linear-gradient(
          0deg,
          rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
          rgba(200,184,154,0.016) 3px, rgba(200,184,154,0.016) 4px
        ),
        var(--surface)
      `,
      border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${accent}`,
      borderRadius: '10px',
      padding: '20px 22px',
      marginBottom: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
    }}>
      <h3 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '1.25rem', fontWeight: 500,
        color: accent, marginBottom: '14px',
      }}>
        {title}
      </h3>

      {imgSrc !== undefined && (
        <div style={{ marginBottom: '16px' }}>
          <ComponentPreview src={imgSrc || undefined} caption={imgCaption} aspectRatio="16/7" />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {[
          { label: 'What it shows', body: what },
          { label: 'How to use it', body: how },
          { label: 'Why it matters', body: why },
          ...(tip ? [{ label: 'Tip', body: tip }] : []),
        ].map(({ label, body }) => (
          <div key={label} style={{ display: 'flex', gap: '12px' }}>
            <span style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
              letterSpacing: '0.09em', textTransform: 'uppercase',
              color: accent, width: '76px', flexShrink: 0, paddingTop: '3px',
            }}>
              {label}
            </span>
            <p style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
              color: 'var(--text-secondary)', lineHeight: 1.6,
            }}>
              {body}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard() {
  return (
    <div>
      <h2 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
        fontWeight: 500, color: 'var(--text-primary)',
        lineHeight: 1.1, marginBottom: '8px',
      }}>
        Your dashboard is Home Base.
      </h2>
      <p style={{
        fontFamily: 'Caveat, cursive', fontSize: '1.125rem',
        color: 'var(--text-tertiary)', marginBottom: '32px',
      }}>
        Every widget has a purpose. Here&apos;s what each one does.
      </p>

      {/* Full dashboard screenshot */}
      <div style={{ marginBottom: '40px' }}>
        <ComponentPreview
          src="/how-to-use/dashboard-full.png"
          alt="StructMind dashboard"
          caption="Your dashboard — everything at a glance"
        />
      </div>

      <WidgetDoc
        title="KPI Strip"
        accent="var(--accent-coral)"
        imgSrc=""
        imgCaption="KPI Strip — 4 cards at the top of the dashboard"
        what="Your streak (consecutive active days), weekly activity, active flows, and money spent this month."
        how="Just glance. If your streak drops or spending jumps, you'll spot it immediately."
        why="A quick pulse check. One number per life area, always visible."
        tip="Hover any card on desktop to see a mini-progress indicator."
      />

      <WidgetDoc
        title="Focus Note"
        accent="var(--accent-amber)"
        what="One thing you want to remember today or this week. Your intention, a reminder, a quote — whatever."
        how={'Use Brain Dump and say "note to self: keep it simple" or "pinned note: chest day today". It updates automatically.'}
        why="Everything else is data. This is a vibe."
      />

      <WidgetDoc
        title="To-Do"
        accent="var(--accent-teal)"
        imgSrc=""
        imgCaption="To-Do widget — tasks from Brain Dump"
        what="Things you need to do — from Brain Dump mentions of 'don't forget' or 'remind me to'."
        how={'Just say it. "Remind me to pay rent Friday" → it shows up here with a due date.'}
        why="Tasks live in the same place as your life log. No switching apps."
      />

      <WidgetDoc
        title="Goals"
        accent="var(--accent-grass)"
        imgSrc=""
        imgCaption="Goals widget — your bigger-picture targets"
        what="Bigger-picture targets — 'read 12 books this year', 'hit 180g protein by June', 'run a 10k by summer'."
        how={'Say "my goal is..." or "I want to..." during a Brain Dump. We detect it and route it to the right flow.'}
        why="Keeps the north star visible while you're in the weeds."
      />

      <WidgetDoc
        title="Activity Calendar"
        accent="var(--accent-amber)"
        imgSrc=""
        imgCaption="Activity Calendar — your month at a glance"
        what="Last 28 days at a glance. Each day is colored by how much you logged — coral (light), amber (decent), green (strong)."
        how="Just look. Tap any day to see everything logged that day."
        why="Consistency is the whole game. This shows you the shape of your month."
        tip="Gold checkmark = EOD Sign-off done that night. Aim for a row of gold."
      />

      <WidgetDoc
        title="Quick Glance"
        accent="var(--accent-cyan)"
        imgSrc=""
        imgCaption="Quick Glance — latest from every active flow"
        what="Latest entry across key flows — your current book, last workout, last meal, top expense."
        how="No action needed — it updates automatically after every Brain Dump."
        why="Fast memory check. 'Did I work out this week? What was that book I started?'"
      />

      <WidgetDoc
        title="All Flows Grid"
        accent="var(--accent-purple)"
        imgSrc=""
        imgCaption="All 10 flows — click any for its deep-dive page"
        what="All 10 life areas we track. Each card shows its accent color and flow name."
        how="Click any to go to that flow's deep-dive page — full history, stats, and detail."
        why="Your whole life in one grid. No app-switching."
      />
    </div>
  )
}
