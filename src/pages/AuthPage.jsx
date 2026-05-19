import { useState } from 'react'

export default function AuthPage({ onSignIn, onSignUp }) {
  const [tab,     setTab]     = useState('login')
  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [name,    setName]    = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const handle = async () => {
    setError('')
    if (!email || !pass) return setError('Email and password are required')
    if (tab === 'register' && !name.trim()) return setError('Full name is required')

    setLoading(true)
    try {
      if (tab === 'login') {
        await onSignIn(email, pass)
      } else {
        await onSignUp(email, pass, name.trim())
        setError('') // show confirmation message
        setTab('confirm')
      }
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const onKey = e => e.key === 'Enter' && handle()

  if (tab === 'confirm') {
    return (
      <div className="auth-shell">
        <div className="auth-bg" /><div className="auth-grid" />
        <div className="auth-card fade-up" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>✉️</div>
          <div className="auth-logo">Check your email</div>
          <div className="auth-sub" style={{ marginTop: 8 }}>
            We sent a confirmation link to <strong>{email}</strong>.
            Click it to activate your account, then sign in.
          </div>
          <button className="auth-btn" style={{ marginTop: 24 }} onClick={() => setTab('login')}>
            Back to Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-shell">
      <div className="auth-bg" />
      <div className="auth-grid" />

      <div className="auth-card fade-up">
        <div className="auth-logo">NEXUS<span>.</span>TRADE</div>
        <div className="auth-sub">Next-generation trading infrastructure</div>

        <div className="auth-tabs">
          <button className={`auth-tab${tab === 'login' ? ' active' : ''}`} onClick={() => setTab('login')}>
            Sign In
          </button>
          <button className={`auth-tab${tab === 'register' ? ' active' : ''}`} onClick={() => setTab('register')}>
            Register
          </button>
        </div>

        {tab === 'register' && (
          <div className="field-wrap">
            <label className="field-label">FULL NAME</label>
            <input className="field-input" value={name} onChange={e => setName(e.target.value)} onKeyDown={onKey} placeholder="Your name" autoFocus />
          </div>
        )}

        <div className="field-wrap">
          <label className="field-label">EMAIL</label>
          <input className="field-input" type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={onKey} placeholder="you@email.com" autoFocus={tab === 'login'} />
        </div>

        <div className="field-wrap">
          <label className="field-label">PASSWORD</label>
          <input className="field-input" type="password" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={onKey} placeholder="••••••••" />
        </div>

        {error && (
          <div style={{ background: 'rgba(255,61,90,.1)', border: '1px solid rgba(255,61,90,.3)', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: 'var(--red)', marginBottom: 12 }}>
            {error}
          </div>
        )}

        <button className="auth-btn" onClick={handle} disabled={loading}>
          {loading ? 'Please wait…' : tab === 'login' ? 'Access Platform →' : 'Create Account →'}
        </button>

        <p className="auth-note">
          {tab === 'login'
            ? 'Paper trading · No real money at risk'
            : 'Free account · $25,000 paper balance to start'}
        </p>
      </div>
    </div>
  )
}
