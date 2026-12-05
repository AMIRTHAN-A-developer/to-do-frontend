const TOKEN_KEY = 'access_token'
const USER_KEY = 'user'

export interface StoredUser {
  id: string
  name: string
  email: string
}

export const userStorage = {
  get: (): StoredUser | null => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? (JSON.parse(raw) as StoredUser) : null
    } catch {
      return null
    }
  },
  set: (user: StoredUser): void => localStorage.setItem(USER_KEY, JSON.stringify(user)),
}

// Kept in one place so the storage can be swapped later
// (e.g. to HttpOnly cookies) without touching the rest of the app.
export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  // Clears the whole session: token and user profile.
  clear: (): void => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}
