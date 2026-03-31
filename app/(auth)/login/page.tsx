'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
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
        {/* Logo / wordmark */}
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
            Sign in
          </h2>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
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
              {loading ? 'Signing in…' : 'Sign in'}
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
          No account?{' '}
          <Link
            href="/signup"
            style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
