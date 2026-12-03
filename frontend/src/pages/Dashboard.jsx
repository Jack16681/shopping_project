
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card auth-card-centered">
        <div className="auth-card-body auth-card-body-cream text-center">
          <h2 className="auth-title mb-2">Welcome back!</h2>

          <p className="auth-subtitle mb-4">
            You are logged in. The product catalog, cart and checkout pages will live here next.
          </p>

          <button
            onClick={handleLogout}
            className="btn btn-outline-secondary"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  )
}
