import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { FiCheck, FiChevronDown } from 'react-icons/fi'
import './Select.css'

export interface SelectOption<T extends string> {
  value: T
  label: string
  /** Optional colour dot shown before the label. */
  color?: string
}

interface Props<T extends string> {
  id: string
  value: T
  options: SelectOption<T>[]
  onChange: (value: T) => void
}

// Custom dropdown (the native <select> list can't be styled).
export default function Select<T extends string>({ id, value, options, onChange }: Props<T>) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selected = options.find((o) => o.value === value) ?? options[0]

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const openMenu = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }

  const choose = (v: T) => {
    onChange(v)
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((i) => (i + 1) % options.length)
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((i) => (i - 1 + options.length) % options.length)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(options[active].value)
        break
      case 'Escape':
        e.stopPropagation() // don't close the surrounding modal
        setOpen(false)
        break
      case 'Tab':
        setOpen(false)
        break
    }
  }

  return (
    <div className="ui-select" ref={rootRef}>
      <button
        id={id}
        type="button"
        className={`ui-select__trigger ${open ? 'is-open' : ''}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className="ui-select__value">
          {selected.color && <span className="ui-select__dot" style={{ background: selected.color }} />}
          {selected.label}
        </span>
        <FiChevronDown className="ui-select__chevron" />
      </button>

      {open && (
        <ul id={listId} className="ui-select__menu" role="listbox" aria-labelledby={id}>
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`ui-select__option ${i === active ? 'is-active' : ''} ${o.value === value ? 'is-selected' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(o.value)}
            >
              <span className="ui-select__value">
                {o.color && <span className="ui-select__dot" style={{ background: o.color }} />}
                {o.label}
              </span>
              {o.value === value && <FiCheck />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
