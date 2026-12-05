import { useState, type InputHTMLAttributes } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import './PasswordInput.css'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  invalid?: boolean
  error?: string
}

export default function PasswordInput({ invalid, error, className = '', ...rest }: Props) {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <div className="password-field">
        <input
          {...rest}
          type={visible ? 'text' : 'password'}
          className={`form-control form-control-sm ${invalid ? 'is-invalid' : ''} ${className}`}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
      {invalid && error && <div className="invalid-feedback d-block">{error}</div>}
    </>
  )
}
