import Link from 'next/link'

// ── Types ─────────────────────────────────────────────────────────────────────

interface FlowDoc {
  name: string
  accent: string
  desc: string
  triggers: string[]
  example: string
}

// ── Data ──────────────────────────────────────────────────────────────────────

const FLOWS: FlowDoc[] = [
  {
    name: 'Health',
    accent: '#B84A4A',
    desc: 'Gym sessions, workouts, sleep, body stats.',
    triggers: ['bench press', 'squats', 'deadlift', 'slept 7 hours', 'gym session', 'ran 3 miles'],
    example: '"Hit the gym — bench 185×3, squats 225×4, slept 8 hours last night"',
  },
  {
    name: 'Sports',
    accent: '#C4753A',
    desc: 'Basketball, cricket, soccer, and any recreational sport.',
    triggers: ['played basketball', 'cricket match', 'went for a run', 'tennis for 90 minutes', 'cycling'],
    example: '"Played basketball with the guys for 90 minutes — we won"',
  },
  {
    name: 'Nutrition',
    accent: '#B8A83A',
    desc: 'Meals, macros, calories, water intake.',
    triggers: ['had oatmeal', 'lunch was', 'protein shake', 'drank 8 glasses of water', 'ate dinner'],
    example: '"Breakfast: eggs and oatmeal, 40g protein. Drank 6 glasses of water today."',
  },
  {
    name: 'Reading',
    accent: '#8AAA5A',
    desc: 'Books — currently reading, finished, want to read.',
    triggers: ['reading X by Y', 'finished Z', 'want to read A', 'started a book called', 'rated it 4 stars'],
    example: '"Started reading Atomic Habits by James Clear — 3 chapters in"',
  },
  {
    name: 'Music',
    accent: '#3D6B45',
    desc: 'Songs, artists, albums — what you\'re listening to.',
    triggers: ['listening to', 'discovered a song', 'new track by', 'obsessed with this album'],
    example: '"Been listening to Circles by Post Malone on repeat"',
  },
  {
    name: 'Academic',
    accent: '#3A8A8A',
    desc: 'Courses, assignments, study notes, academic progress.',
    triggers: ['studying for', 'finished assignment', 'lecture today', 'quiz on', 'course notes'],
    example: '"Finished the econ problem set, studying for the stats midterm tomorrow"',
  },
  {
    name: 'Work',
    accent: '#3A5F8A',
    desc: 'Daily work logs, wins, and blockers.',
    triggers: ['at work today', 'shipped', 'blocked by', 'finished the', 'meeting with', 'won a deal'],
    example: '"Good day at work — shipped the new feature, blocked by API keys from the vendor"',
  },
  {
    name: 'Projects',
    accent: '#7A4A8A',
    desc: 'Side projects, milestones, build progress.',
    triggers: ['working on', 'milestone for', 'pushed to GitHub', 'deployed', 'project update'],
    example: '"Made progress on StructMind — finished the Work Flow page today"',
  },
  {
    name: 'People',
    accent: '#8A4A6A',
    desc: 'People in your life — conversations, context, notes.',
    triggers: ['met with', 'called', 'texted', 'had dinner with', 'ran into'],
    example: '"Had coffee with Rahul today — he\'s moving to NYC next month"',
  },
  {
    name: 'Money',
    accent: '#7A8AAA',
    desc: 'Expenses, purchases, spending categories.',
    triggers: ['spent $', 'bought', 'paid for', 'subscribed to', 'cost me'],
    example: '"Spent $45 on groceries and $12 on lunch with James"',
  },
]

// ── Sub-components ─────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontFamily: 'DM Mono, monospace',
      fontSize: '0.5625rem',
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--text-tertiary)',
      display: 'block',
      marginBottom: '16px',
    }}>
      {children}
    </span>
  )
}

function FeatureCard({
  title, accent, children,
}: {
  title: string; accent: string; children: React.ReactNode
}) {
  return (
    <div style={{
      background: `
        repeating-linear-gradient(
          0deg,
          rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
          rgba(200,184,154,0.018) 3px, rgba(200,184,154,0.018) 4px
        ),
        linear-gradient(160deg, rgba(255,255,255,0.02) 0%, transparent 60%),
        var(--surface)
      `,
      border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${accent}`,
      borderRadius: '10px',
      padding: '18px 20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)',
      marginBottom: '12px',
    }}>
      <h3 style={{
        fontFamily: 'Cormorant Garamond, Georgia, serif',
        fontSize: '1.1875rem',
        fontWeight: 500,
        color: accent,
        marginBottom: '10px',
        lineHeight: 1.2,
      }}>
        {title}
      </h3>
      {children}
    </div>
  )
}

function Chip({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span style={{
      fontFamily: 'DM Mono, monospace',
      fontSize: '0.5625rem',
      letterSpacing: '0.05em',
      color,
      border: `1px solid ${color}`,
      borderRadius: '4px',
      padding: '2px 7px',
      opacity: 0.8,
      display: 'inline-block',
    }}>
      {children}
    </span>
  )
}

function Body({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      fontFamily: 'DM Sans, sans-serif',
      fontSize: '0.875rem',
      color: 'var(--text-secondary)',
      lineHeight: 1.65,
    }}>
      {children}
    </p>
  )
}

function StepRow({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: '14px', marginBottom: '10px' }}>
      <div style={{
        width: '22px', height: '22px', borderRadius: '50%',
        background: 'var(--accent-coral)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, marginTop: '1px',
      }}>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem', color: '#fff', fontWeight: 600 }}>
          {n}
        </span>
      </div>
      <Body>{children}</Body>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HowToUsePage() {
  return (
    <div style={{ maxWidth: '780px' }}>

      {/* Header */}
      <div style={{ marginBottom: '36px' }}>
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
            marginBottom: '20px',
            textTransform: 'uppercase',
          }}
        >
          ← Dashboard
        </Link>

        <h1 style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          lineHeight: 1.1,
          marginBottom: '8px',
        }}>
          How to Use StructMind
        </h1>
        <p style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '0.9375rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
        }}>
          One Brain Dump. Ten flows. Your whole life, structured.
        </p>
      </div>

      {/* ── Brain Dump ────────────────────────────────────────────────────── */}
      <SectionLabel>Core Feature</SectionLabel>

      <FeatureCard title="Brain Dump" accent="var(--accent-coral)">
        <Body>
          The Brain Dump is the heart of StructMind. Speak or type anything that happened
          today — workouts, meals, books, expenses, people you met — and Claude categorizes
          it across all 10 flows automatically.
        </Body>

        <div style={{ margin: '16px 0 10px' }}>
          <StepRow n={1}>
            Press the <strong style={{ color: 'var(--text-primary)' }}>Brain Dump</strong> button on the dashboard (or the mic icon on mobile).
          </StepRow>
          <StepRow n={2}>
            Speak freely or type. Mention anything — there&apos;s no format required.
          </StepRow>
          <StepRow n={3}>
            Review the parsed entries on the confirm screen. Add context via the Q&amp;A cards.
          </StepRow>
          <StepRow n={4}>
            Hit <strong style={{ color: 'var(--text-primary)' }}>Confirm &amp; Save</strong>. Everything lands in the right flows.
          </StepRow>
        </div>

        <div style={{
          background: 'var(--bg-base)', borderRadius: '8px',
          padding: '12px 14px', marginTop: '14px',
          border: '1px solid var(--border-subtle)',
        }}>
          <span style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.5rem',
            color: 'var(--text-tertiary)', letterSpacing: '0.1em',
            textTransform: 'uppercase', display: 'block', marginBottom: '6px',
          }}>
            Example dump
          </span>
          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
            color: 'var(--accent-amber)', lineHeight: 1.7, letterSpacing: '0.02em',
          }}>
            &ldquo;Hit the gym — bench 185×3. Lunch was chicken and rice, 50g protein.
            Started reading Atomic Habits. Spent $12 on lunch with Rahul — he&apos;s moving to NYC.
            Note to self: review the Q4 plan this week.&rdquo;
          </p>
        </div>

        <div style={{ marginTop: '14px', display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.5rem', color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginRight: '2px' }}>
            Tip
          </span>
          <Body>
            Say <em>&ldquo;note to self: …&rdquo;</em> to pin something to the Focus Note widget.
            Use <em>&ldquo;I want to…&rdquo;</em> or <em>&ldquo;my goal is…&rdquo;</em> to create a goal.
            Say <em>&ldquo;remind me to…&rdquo;</em> to add a to-do.
          </Body>
        </div>
      </FeatureCard>

      {/* ── EOD Sign-off ──────────────────────────────────────────────────── */}
      <FeatureCard title="EOD Sign-off" accent="var(--accent-amber)">
        <Body>
          The End-of-Day Sign-off is your nightly ritual. Each day at the end of your session,
          StructMind prompts you to reflect on the day — you can log a mood, note what you want
          to remember, and check off recurring tasks.
        </Body>

        <div style={{ margin: '16px 0 10px' }}>
          <StepRow n={1}>
            The EOD panel slides in automatically when you have unsigned days.
          </StepRow>
          <StepRow n={2}>
            Review that day&apos;s Brain Dump entries — workouts, meals, people, expenses.
          </StepRow>
          <StepRow n={3}>
            Answer reflective prompts, rate your mood, and mark recurring tasks done.
          </StepRow>
          <StepRow n={4}>
            Add memory notes for things you want to carry forward.
          </StepRow>
        </div>

        <Body>
          Days you&apos;ve signed off appear with a gold checkmark badge on the activity calendar.
        </Body>
      </FeatureCard>

      {/* ── Flows ─────────────────────────────────────────────────────────── */}
      <div style={{ marginTop: '32px', marginBottom: '16px' }}>
        <SectionLabel>The 10 Flows</SectionLabel>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
          color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px',
        }}>
          Each flow is a structured view of one area of your life. All data comes from
          Brain Dump — you never fill out a form. Below are the trigger phrases Claude
          listens for in each flow.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {FLOWS.map(flow => (
          <div key={flow.name} style={{
            background: `
              repeating-linear-gradient(
                0deg,
                rgba(200,184,154,0) 0px, rgba(200,184,154,0) 3px,
                rgba(200,184,154,0.018) 3px, rgba(200,184,154,0.018) 4px
              ),
              linear-gradient(160deg, rgba(255,255,255,0.02) 0%, transparent 60%),
              var(--surface)
            `,
            border: '1px solid var(--border-subtle)',
            borderLeft: `3px solid ${flow.accent}`,
            borderRadius: '10px',
            padding: '16px 18px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)',
          }}>
            {/* Flow name + link */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, Georgia, serif',
                fontSize: '1.125rem', fontWeight: 500,
                color: flow.accent,
              }}>
                {flow.name} Flow
              </h3>
              <Link
                href={`/flow/${flow.name.toLowerCase()}`}
                style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.5rem',
                  color: 'var(--text-tertiary)',
                  textDecoration: 'none',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  padding: '3px 7px',
                  transition: 'border-color 0.15s ease, color 0.15s ease',
                }}
              >
                Open →
              </Link>
            </div>

            {/* Description */}
            <p style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
              color: 'var(--text-secondary)', lineHeight: 1.5,
              marginBottom: '12px',
            }}>
              {flow.desc}
            </p>

            {/* Trigger chips */}
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '10px' }}>
              {flow.triggers.map(t => (
                <Chip key={t} color={flow.accent}>{t}</Chip>
              ))}
            </div>

            {/* Example */}
            <div style={{
              background: 'var(--bg-base)', borderRadius: '6px',
              padding: '8px 12px',
              border: '1px solid var(--border-subtle)',
            }}>
              <p style={{
                fontFamily: 'DM Mono, monospace', fontSize: '0.6875rem',
                color: 'var(--text-tertiary)', lineHeight: 1.6,
                letterSpacing: '0.02em',
              }}>
                {flow.example}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Keyboard / Tips ───────────────────────────────────────────────── */}
      <div style={{ marginTop: '36px', marginBottom: '12px' }}>
        <SectionLabel>Quick Tips</SectionLabel>
      </div>

      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '10px',
        padding: '16px 20px',
        marginBottom: '48px',
      }}>
        {[
          ['Streak',        'Log a Brain Dump every day to build your global streak. It resets at midnight.'],
          ['Focus Note',    'Say "note to self: …" in any Brain Dump to pin a note to the dashboard widget.'],
          ['Goals',         'Say "I want to…" or "my goal is…" to create a goal in the relevant flow.'],
          ['To-Do',         'Say "remind me to…" or "I need to…" to add a task to your to-do list.'],
          ['Voice',         'Tap the mic on the Brain Dump modal — StructMind transcribes and learns your corrections.'],
          ['EOD badge',     'Complete an EOD sign-off to earn a gold badge on the activity calendar for that day.'],
          ['Quick Glance',  'The Quick Glance section on the dashboard shows the latest entry from each active flow.'],
        ].map(([label, tip]) => (
          <div key={label} style={{
            display: 'flex', gap: '14px', alignItems: 'baseline',
            padding: '8px 0',
            borderBottom: '1px solid var(--border-subtle)',
          }}>
            <span style={{
              fontFamily: 'DM Mono, monospace', fontSize: '0.5625rem',
              color: 'var(--accent-amber)', letterSpacing: '0.08em',
              textTransform: 'uppercase', width: '88px', flexShrink: 0,
            }}>
              {label}
            </span>
            <p style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.8125rem',
              color: 'var(--text-secondary)', lineHeight: 1.55,
            }}>
              {tip}
            </p>
          </div>
        ))}
      </div>

    </div>
  )
}
