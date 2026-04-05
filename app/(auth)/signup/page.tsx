'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          first_name: name.trim().split(/\s+/)[0],
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setDone(true)
    setLoading(false)
  }

  if (done) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              background: 'rgba(61,158,140,0.15)',
              border: '1px solid var(--accent-teal)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <span style={{ color: 'var(--accent-teal)', fontSize: '1.5rem' }}>✓</span>
          </div>
          <h2 style={{ color: 'var(--text-primary)', fontWeight: 500, marginBottom: '8px' }}>
            Check your email
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.5 }}>
            We sent a confirmation link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>.
            Click it to activate your account.
          </p>
          <Link
            href="/login"
            style={{
              display: 'inline-block',
              marginTop: '24px',
              color: 'var(--accent-cyan)',
              fontSize: '0.875rem',
              textDecoration: 'none',
            }}
          >
            Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '400px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '48px',
              height: '48px',
              background: 'var(--accent-coral)',
              borderRadius: '12px',
              marginBottom: '16px',
            }}
          >
            <span style={{ color: '#fff', fontWeight: 600, fontSize: '1.25rem' }}>S</span>
          </div>
          <h1
            style={{
              color: 'var(--text-primary)',
              fontSize: '1.5rem',
              fontWeight: 500,
              marginBottom: '6px',
            }}
          >
            StructMind
          </h1>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
            From Scramble to Structure
          </p>
        </div>

        {/* Form card */}
        <div className="card" style={{ padding: '28px' }}>
          <h2
            style={{
              color: 'var(--text-primary)',
              fontSize: '1.125rem',
              fontWeight: 500,
              marginBottom: '24px',
            }}
          >
            Create account
          </h2>

          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="label" htmlFor="name">Name</label>
              <input
                className="input"
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>

            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                className="input"
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                className="input"
                id="password"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>

            {error && (
              <p
                style={{
                  color: 'var(--accent-coral)',
                  fontSize: '0.875rem',
                  padding: '10px 12px',
                  background: 'rgba(196,97,74,0.1)',
                  borderRadius: '8px',
                  border: '1px solid rgba(196,97,74,0.2)',
                }}
              >
                {error}
              </p>
            )}

            <button
              className="btn-primary"
              type="submit"
              disabled={loading}
              style={{ marginTop: '4px' }}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p
          style={{
            textAlign: 'center',
            marginTop: '20px',
            color: 'var(--text-tertiary)',
            fontSize: '0.875rem',
          }}
        >
          Already have an account?{' '}
          <Link
            href="/login"
            style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
