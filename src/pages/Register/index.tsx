import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../../services/authService'
import { useToast } from '../../components/Toast'
import PasswordInput from '../../components/PasswordInput'
import '../Login/index.css'

const EMAIL_RE = /^\S+@\S+\.\S+$/

type Field = 'name' | 'email' | 'password' | 'confirmPassword'

export default function RegisterPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Mirrors the backend zod rules.
  const errors: Record<Field, string> = {
    name:
      form.name.trim().length < 2 || form.name.trim().length > 30
        ? 'Name must be 2–30 characters.'
        : '',
    email: EMAIL_RE.test(form.email) ? '' : 'Enter a valid email address.',
    password:
      form.password.length < 8
        ? 'At least 8 characters.'
        : !/[A-Za-z]/.test(form.password)
          ? 'Must contain a letter.'
          : !/[0-9]/.test(form.password)
            ? 'Must contain a number.'
            : '',
    confirmPassword: form.confirmPassword === form.password ? '' : 'Passwords do not match.',
  }

  const set = (field: Field) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({
      ...f,
      [field]: field === 'email' ? e.target.value.toLowerCase() : e.target.value,
    }))
  const blur = (field: Field) => () => setTouched((t) => ({ ...t, [field]: true }))
  const invalid = (field: Field) => touched[field] && errors[field] !== ''

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ name: true, email: true, password: true, confirmPassword: true })
    if (Object.values(errors).some(Boolean)) return
    setError('')
    setLoading(true)
    try {
      await register({ ...form, name: form.name.trim() })
      toast.success('Account created successfully. Please sign in.')
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card auth-card--wide" onSubmit={handleSubmit} noValidate>
        <h1 className="h5 fw-semibold mb-1 text-center">Create account</h1>
        <p className="text-muted small text-center mb-4">Fill in your details to get started</p>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="name" className="form-label small fw-medium mb-1">
            Name
          </label>
          <input
            id="name"
            autoComplete="name"
            placeholder="Enter your name"
            className={`form-control form-control-sm ${invalid('name') ? 'is-invalid' : ''}`}
            value={form.name}
            onChange={set('name')}
            onBlur={blur('name')}
          />
          <div className="invalid-feedback">{errors.name}</div>
        </div>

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
            className={`form-control form-control-sm ${invalid('email') ? 'is-invalid' : ''}`}
            value={form.email}
            onChange={set('email')}
            onBlur={blur('email')}
          />
          <div className="invalid-feedback">{errors.email}</div>
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label small fw-medium mb-1">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={set('password')}
            onBlur={blur('password')}
            invalid={invalid('password')}
            error={errors.password}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="confirmPassword" className="form-label small fw-medium mb-1">
            Confirm password
          </label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChange={set('confirmPassword')}
            onBlur={blur('confirmPassword')}
            invalid={invalid('confirmPassword')}
            error={errors.confirmPassword}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-sm w-100 py-2" disabled={loading}>
          {loading && <span className="spinner-border spinner-border-sm me-2" />}
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-center text-muted small mt-3 mb-0">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  )
}
