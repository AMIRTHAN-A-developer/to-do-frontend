import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiCheckSquare } from 'react-icons/fi'
import { login } from '../../services/authService'
import { useToast } from '../../components/Toast'
import PasswordInput from '../../components/PasswordInput'
import './index.css'

const EMAIL_RE = /^\S+@\S+\.\S+$/

export default function LoginPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const emailInvalid = touched.email && !EMAIL_RE.test(email)
  const passwordInvalid = touched.password && password.length === 0

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    if (!EMAIL_RE.test(email) || !password) return
    setError('')
    setLoading(true)
    try {
      await login({ email, password })
      toast.success('Signed in successfully')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div className="auth-brand" aria-hidden="true">
          <FiCheckSquare />
        </div>
        <h1 className="auth-title mb-1 text-center">Sign in</h1>
        <p className="text-muted text-center mb-4">Enter your credentials to continue</p>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="email" className="form-label small fw-medium mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Enter your email"
            className={`form-control form-control-sm ${emailInvalid ? 'is-invalid' : ''}`}
            value={email}
            onChange={(e) => setEmail(e.target.value.toLowerCase())}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          />
          <div className="invalid-feedback">Enter a valid email address.</div>
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label small fw-medium mb-1">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            invalid={passwordInvalid}
            error="Password is required."
          />
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading && <span className="spinner-border spinner-border-sm me-2" />}
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="text-center text-muted small mt-3 mb-0">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  )
}
