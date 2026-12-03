
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import Logo from '../components/Logo'
import AuthFormInput from '../components/AuthFormInput'
import GoogleButton from '../components/GoogleButton'
import { MailIcon, LockIcon } from '../components/AuthIcons'
import loginBg from '../assets/auth/login-bg.png'
import { useAuth } from '../context/AuthContext'

export default function Login() {

  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {

      e.preventDefault()
      setError('Email and password are required.')
      return
    }

    setLoading(true)

    try {
      const credentials = {
        identifier: email.trim(),
        password,
        rememberMe: Boolean(remember),
      }

      await login(credentials)

      navigate('/dashboard', { replace: true })

    } catch (err) {
      const responseData = err.response?.data

      const message =
        responseData?.detail ||
        responseData?.message ||
        (typeof responseData === 'string' ? responseData : null) ||
        err.message ||
        'Unable to connect to the server.'

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card-split">

        {/* Left: login form */}
        <div className="auth-card-body auth-card-form">

          <div className="mb-4">
            <Logo size={40} color="var(--sh-brown)" />
          </div>

          <h2 className="auth-title mb-1">Login</h2>
          <p className="auth-subtitle mb-4">
            Sign in to your account
          </p>

          <form onSubmit={handleSubmit} noValidate>

            <AuthFormInput
              id="login-email"
              label="Email"
              type="email"
              placeholder="Type your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={MailIcon}
            />

            <AuthFormInput
              id="login-password"
              label="Password"
              placeholder="Type your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={LockIcon}
              showToggle
            />

            <div className="d-flex justify-content-between align-items-center mb-3">

              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="remember"
                  checked={remember}
                  onChange={(e) => {
                    setRemember(e.target.checked)
                  }}
                />    

                <label className="form-check-label small" htmlFor="remember">
                  Remember me
                </label>

              </div>

              <Link
                to="/forgot-password"
                className="small fw-medium"
                style={{ color: 'var(--sh-orange)' }}
              >
                Forgot password?
              </Link>

            </div>

            {error && (
              <div
                className="alert alert-danger py-2 small mb-3"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100 fw-semibold mb-3"
              style={{
                minHeight: '46px',
                background: 'var(--sh-orange)',
                borderColor: 'var(--sh-orange)',
              }}
              disabled={loading}
            >
              {loading ? 'Logging in…' : 'Log in'}
            </button>

          </form>

          <div className="auth-divider">
            <span>Or</span>
          </div>

          <GoogleButton onClick={() => {}} />

          <p
            className="text-center small mt-4"
            style={{ color: 'var(--sh-muted)' }}
          >
            Don't have an account?{' '}
            <Link
              to="/register"
              className="fw-semibold"
              style={{ color: 'var(--sh-orange)' }}
            >
              Sign up
            </Link>
          </p>

        </div>

        {/* Right: photo panel */}
        <div className="auth-card-photo" aria-hidden="true">
          <img src={loginBg} alt="" />
        </div>

      </div>
    </div>
  )
}
