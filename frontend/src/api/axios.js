
import axios from 'axios'
import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from './tokenstore'

// Main API instance
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Separate instance for authentication requests
// This prevents refresh requests from triggering the interceptor again.
export const authApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach access JWT to normal API requests
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken()

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((request) => {
    if (error) {
      request.reject(error)
    } else {
      request.resolve(token)
    }
  })

  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/v1/auth/')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    // If another request is already refreshing the token,
    // wait for that refresh to finish.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      })
    }

    isRefreshing = true

    try {
      const response = await authApi.post('/v1/auth/refresh')

      const newAccessToken = response.data.accessToken

      if (!newAccessToken) {
        throw new Error('Access token missing from refresh response')
      }

      setAccessToken(newAccessToken)

      processQueue(null, newAccessToken)

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`

      return api(originalRequest)

    } catch (refreshError) {
      processQueue(refreshError, null)
      clearAccessToken()

      // Notify the authentication layer that the session has expired.
      window.dispatchEvent(new Event('auth:session-expired'))

      return Promise.reject(refreshError)

    } finally {
      isRefreshing = false
    }
  }
)

export default api
