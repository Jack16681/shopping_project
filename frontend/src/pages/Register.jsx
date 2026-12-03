import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import Logo from '../components/Logo'
import AuthFormInput from '../components/AuthFormInput'
import BgMarks from '../components/BgMarks'
import loginBg from '../assets/auth/login-bg.png'
import { UserIcon, MailIcon, LockIcon } from '../components/AuthIcons'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    agree: false,
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email.'
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 8) next.password = 'Use at least 8 characters.'
    if (!form.agree) next.agree = 'You must agree to the Terms and Conditions.'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const next = validate()
    setErrors(next)

    if (Object.keys(next).length) return
    setLoading(true)

    try {
    const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      })
    if (!response.ok) {
      const body = await response.text()
  let message = 'Registration failed.'

  if (body) {
    try {
      const data = JSON.parse(body)
      message =
        data.message ||
        data.detail ||
        data.error ||
        message
    } catch {
      message = body
    }
  }

  throw new Error(message)
    }

    navigate('/login')
  } catch (error) {
    setErrors((prev) => ({
      ...prev,
      api: error.message || 'Unable to connect to the server.',
    }))
  } finally {
    setLoading(false)
  }
  }

  return (
    <div className="auth-shell auth-shell-register">
      <div className="auth-card auth-card-split">
        <BgMarks />

        <div className="auth-card-body auth-card-body-cream">
          <div className="mb-3">
            <Logo size={52} color="var(--sh-brown)" />
          </div>

          <h2 className="auth-title mb-1">Create your account</h2>
          <p className="auth-subtitle mb-4">Welcome to Wedibox, let's get started!</p>

          <form onSubmit={handleSubmit} noValidate>
            <AuthFormInput
              id="reg-name"
              label="Name"
              placeholder="Name"
              value={form.name}
              onChange={update('name')}
              icon={UserIcon}
              error={errors.name}
            />

            <AuthFormInput
              id="reg-email"
              label="Email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={update('email')}
              icon={MailIcon}
              error={errors.email}
            />

            <AuthFormInput
              id="reg-password"
              label="Password"
              placeholder="Password"
              value={form.password}
              onChange={update('password')}
              icon={LockIcon}
              showToggle
              error={errors.password}
            />

            <div className="form-check mb-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="agree"
                checked={form.agree}
                onChange={update('agree')}
              />
              <label className="form-check-label small" htmlFor="agree">
                I agree to the{' '}
                <Link to="/terms" className="fw-semibold" style={{ color: 'var(--sh-brown)' }}>
                  Terms and Conditions
                </Link>
              </label>
            </div>
            {errors.agree && (
              <div className="text-danger small mb-2">{errors.agree}</div>
            )}

            {errors.api && (
            <div className="text-danger small mb-3">
              {errors.api}
            </div>
            )}
            <button
              type="submit"
              className="btn w-100 fw-semibold mb-3"
              style={{ minHeight: '50px', background: 'var(--sh-brown)', color: '#fff', border: 'none' }}
              disabled={loading}
            >
              {loading ? 'Creating…' : 'Create account ↗'}
            </button>
          </form>

          <p className="text-center small" style={{ color: 'var(--sh-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="fw-semibold" style={{ color: 'var(--sh-brown)' }}>
              Sign in
            </Link>
          </p>
        </div>
        <div className="auth-card-photo" aria-hidden="true">
          <img src={loginBg} alt="" />
        </div>
      </div>
    </div>
  )
}