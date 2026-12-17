
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'

import { authApi } from '../api/axios'
import {
  setAccessToken,
  clearAccessToken,
  getAccessTokenSubject,
} from '../api/tokenstore'

const AuthContext = createContext(null)

// Prevent duplicate initial refresh requests during React StrictMode.
let restorePromise = null

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session using the HttpOnly refresh-token cookie
  const restoreSession = useCallback(async () => {
    if (!restorePromise) {
      restorePromise = authApi
        .post('/v1/auth/refresh')
        .then((response) => {
          const token = response.data.accessToken

          if (!token) {
            throw new Error('Access token missing')
          }

          const userId = getAccessTokenSubject(token)
          setAccessToken(token)
          setUser({ id: userId })
          setIsAuthenticated(true)

          return true
        })
        .catch(() => {
          clearAccessToken()
          setUser(null)
          setIsAuthenticated(false)

          return false
        })
        .finally(() => {
          restorePromise = null
        })
    }

    return restorePromise
  }, [])

  // Login
  const login = useCallback(async (credentials) => {

  const payload = {
    identifier: credentials.identifier,
    password: credentials.password,
    rememberMe: credentials.rememberMe,
  }


  const response = await authApi.post(
    '/v1/auth/login',
    payload
  )

  const token = response.data.accessToken

  if (!token) {
    throw new Error('Access token missing from login response')
  }

  const userId = getAccessTokenSubject(token)
  setAccessToken(token)
  setUser({ id: userId })
  setIsAuthenticated(true)

  return response.data
}, [])

  // Logout
  const logout = useCallback(async () => {
    try {
      await authApi.post('/v1/auth/logout')
    } finally {
      clearAccessToken()
      setUser(null)
      setIsAuthenticated(false)
    }
  }, [])

  // Handle refresh failure reported by Axios
  useEffect(() => {
    const handleSessionExpired = () => {
      clearAccessToken()
      setUser(null)
      setIsAuthenticated(false)
    }

    window.addEventListener(
      'auth:session-expired',
      handleSessionExpired
    )

    return () => {
      window.removeEventListener(
        'auth:session-expired',
        handleSessionExpired
      )
    }
  }, [])

  // Restore authentication when application starts
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await restoreSession()
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [restoreSession])

  const value = {
    user,
    setUser,
    isAuthenticated,
    isLoading,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
