import axios from 'axios'
import { tokenStorage } from '../utils/tokenStorage'

// Shared Axios instance: every API call goes through this.
const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the JWT to every outgoing request.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// If the token is missing/expired, clear it and send the user to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      tokenStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api
