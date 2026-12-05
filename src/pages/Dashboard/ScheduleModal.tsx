import { useState, type FormEvent } from 'react'
import Select, { type SelectOption } from '../../components/Select'
import type { Priority } from '../../services/personalService'
import type { ScheduledTask, ScheduleInput } from '../../services/scheduleService'

interface Props {
  task?: ScheduledTask // omit to add a new scheduled task
  saving: boolean
  onSave: (payload: ScheduleInput) => void
  onCancel: () => void
}

const PRIORITIES: SelectOption<Priority>[] = [
  { value: 'Low', label: 'Low', color: '#9ca3af' },
  { value: 'Medium', label: 'Medium', color: '#0dcaf0' },
  { value: 'High', label: 'High', color: '#ffc107' },
  { value: 'Urgent', label: 'Urgent', color: '#dc3545' },
]

const pad = (n: number) => String(n).padStart(2, '0')

// ISO string -> value for <input type="datetime-local"> (local time, no seconds).
const toLocalInput = (iso?: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function ScheduleModal({ task, saving, onSave, onCancel }: Props) {
  const [form, setForm] = useState({
    title: task?.Title ?? '',
    description: task?.Description ?? '',
    priority: task?.Priority ?? ('Medium' as Priority),
    scheduledTime: toLocalInput(task?.ScheduledTime),
  })
  const [submitted, setSubmitted] = useState(false)

  // Mirrors the backend rules: everything required, and the time must be in the future.
  const errors = {
    title: form.title.trim() ? '' : 'Title is required.',
    description: form.description.trim() ? '' : 'Description is required.',
    scheduledTime: !form.scheduledTime
      ? 'Date and time are required.'
      : new Date(form.scheduledTime).getTime() <= Date.now()
        ? 'Pick a time in the future.'
        : '',
  }
  type ErrorKey = keyof typeof errors

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }))
  const bad = (key: ErrorKey) => submitted && errors[key] !== ''

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean)) return
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      // Backend requires an ISO 8601 UTC string.
      scheduledTime: new Date(form.scheduledTime).toISOString(),
    })
  }

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-modal-title"
        onClick={onCancel}
        onKeyDown={(e) => e.key === 'Escape' && onCancel()}
      >
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <form className="modal-content border-0 shadow" onSubmit={handleSubmit} noValidate>
            <div className="modal-header border-0 pb-0">
              <h2 id="schedule-modal-title" className="h6 fw-semibold mb-0">
                {task ? 'Edit scheduled task' : 'Add scheduled task'}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} />
            </div>

            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="schedule-title" className="form-label small fw-medium mb-1">
                  Title
                </label>
                <input
                  id="schedule-title"
                  autoFocus
                  maxLength={2500}
                  className={`form-control form-control-sm ${bad('title') ? 'is-invalid' : ''}`}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                />
                <div className="invalid-feedback">{errors.title}</div>
              </div>

              <div className="mb-3">
                <label htmlFor="schedule-desc" className="form-label small fw-medium mb-1">
                  Description
                </label>
                <textarea
                  id="schedule-desc"
                  rows={3}
                  maxLength={3000}
                  className={`form-control form-control-sm ${bad('description') ? 'is-invalid' : ''}`}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
                <div className="invalid-feedback">{errors.description}</div>
              </div>

              <div className="row g-3">
                <div className="col-5">
                  <label htmlFor="schedule-priority" className="form-label small fw-medium mb-1">
                    Priority
                  </label>
                  <Select
                    id="schedule-priority"
                    value={form.priority}
                    options={PRIORITIES}
                    onChange={(v) => set('priority', v)}
                  />
                </div>
                <div className="col-7">
                  <label htmlFor="schedule-time" className="form-label small fw-medium mb-1">
                    Date &amp; time
                  </label>
                  <input
                    id="schedule-time"
                    type="datetime-local"
                    min={toLocalInput(new Date().toISOString())}
                    className={`form-control form-control-sm ${bad('scheduledTime') ? 'is-invalid' : ''}`}
                    value={form.scheduledTime}
                    onChange={(e) => set('scheduledTime', e.target.value)}
                  />
                  <div className="invalid-feedback">{errors.scheduledTime}</div>
                </div>
              </div>
            </div>

            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving && <span className="spinner-border spinner-border-sm me-2" />}
                {task ? 'Save changes' : 'Add task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
