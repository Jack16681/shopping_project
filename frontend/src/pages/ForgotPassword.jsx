import React, { useState } from 'react'
import { Link } from 'react-router-dom'

import Logo from '../components/Logo'
import AuthFormInput from '../components/AuthFormInput'
import { MailIcon } from '../components/AuthIcons'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    setSent(true)
  }

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card-centered">
        <div className="auth-card-body auth-card-body-cream">
          <div className="mb-3">
            <Logo size={48} color="var(--sh-brown)" />
          </div>

          <h2 className="auth-title mb-1">Forgot password</h2>
          <p className="auth-subtitle mb-4">
            {sent
              ? 'Check your inbox for the reset link.'
              : 'Enter your email and we will send you a reset link.'}
          </p>

          {sent ? (
            <div className="alert alert-success small">
              If <strong>{email}</strong> is registered, a password reset link has been sent.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <AuthFormInput
                id="reset-email"
                label="Email"
                type="email"
                placeholder="Type your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={MailIcon}
              />

              <button
                type="submit"
                className="btn w-100 fw-semibold mb-3"
                style={{ minHeight: '46px', background: 'var(--sh-brown)', color: '#fff', border: 'none' }}
              >
                Send reset link
              </button>
            </form>
          )}

          <p className="text-center small mt-3" style={{ color: 'var(--sh-muted)' }}>
            <Link to="/login" className="fw-semibold" style={{ color: 'var(--sh-orange)' }}>
              ← Back to login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}