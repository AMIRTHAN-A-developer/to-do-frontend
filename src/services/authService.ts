import { isAxiosError } from 'axios'
import api from '../networking/api'
import { tokenStorage, userStorage, type StoredUser } from '../utils/tokenStorage'

export interface LoginPayload {
  email: string
  password: string
}

// Backend responds with { message, token, data: { id, name, email } }.
interface LoginResponse {
  token: string
  data: StoredUser
}

export async function login(payload: LoginPayload): Promise<void> {
  try {
    const { data: res } = await api.post<LoginResponse>('/api/v1-route/login', payload)
    tokenStorage.set(res.token)
    userStorage.set({ id: res.data.id, name: res.data.name, email: res.data.email })
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 401) {
      throw new Error('Invalid email or password')
    }
    throw new Error('Unable to sign in. Please try again.')
  }
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export async function register(payload: RegisterPayload): Promise<void> {
  try {
    await api.post('/api/v1-route/register', payload)
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 409) {
      throw new Error('This email is already registered')
    }
    throw new Error('Unable to create account. Please try again.')
  }
}

export function logout(): void {
  tokenStorage.clear()
}
