import { useState, type FormEvent } from 'react'
import Select, { type SelectOption } from '../../components/Select'
import type { PersonalTask, PersonalTaskInput, Priority } from '../../services/personalService'

interface Props {
  task?: PersonalTask // omit to add a new task
  saving: boolean
  onSave: (payload: PersonalTaskInput) => void
  onCancel: () => void
}

const PRIORITIES: SelectOption<Priority>[] = [
  { value: 'Low', label: 'Low', color: '#9ca3af' },
  { value: 'Medium', label: 'Medium', color: '#0dcaf0' },
  { value: 'High', label: 'High', color: '#ffc107' },
  { value: 'Urgent', label: 'Urgent', color: '#dc3545' },
]
const DEADLINES: SelectOption<'Yes' | 'No'>[] = [
  { value: 'Yes', label: 'Yes' },
  { value: 'No', label: 'No' },
]
const day = (iso?: string) => (iso ? iso.slice(0, 10) : '')

export default function TaskModal({ task, saving, onSave, onCancel }: Props) {
  const [form, setForm] = useState({
    Title: task?.Title ?? '',
    Description: task?.Description ?? '',
    Priority: task?.Priority ?? ('Medium' as Priority),
    Deadline: task?.Deadline ?? ('No' as 'Yes' | 'No'),
    StartDate: day(task?.StartDate),
    EndDate: day(task?.EndDate),
  })
  const [submitted, setSubmitted] = useState(false)

  // Mirrors the backend validation rules.
  const errors = {
    Title: form.Title.trim() ? '' : 'Title is required.',
    Description: form.Description.trim() ? '' : 'Description is required.',
    // Dates apply only when Deadline is Yes. Start date is required, end date is optional.
    StartDate: form.Deadline === 'Yes' && !form.StartDate ? 'Start date is required.' : '',
    EndDate:
      form.Deadline === 'Yes' && form.EndDate && form.EndDate < form.StartDate
        ? 'End date cannot be before start date.'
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
      Title: form.Title.trim(),
      Description: form.Description.trim(),
      Priority: form.Priority,
      Deadline: form.Deadline,
      StartDate: form.Deadline === 'Yes' ? form.StartDate : undefined,
      EndDate: form.Deadline === 'Yes' && form.EndDate ? form.EndDate : undefined,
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
        aria-labelledby="task-modal-title"
        onClick={onCancel}
        onKeyDown={(e) => e.key === 'Escape' && onCancel()}
      >
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <form className="modal-content border-0 shadow" onSubmit={handleSubmit} noValidate>
            <div className="modal-header border-0 pb-0">
              <h2 id="task-modal-title" className="h6 fw-semibold mb-0">
                {task ? 'Edit task' : 'Add task'}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} />
            </div>

            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="task-title" className="form-label small fw-medium mb-1">
                  Title
                </label>
                <input
                  id="task-title"
                  autoFocus
                  maxLength={250}
                  className={`form-control form-control-sm ${bad('Title') ? 'is-invalid' : ''}`}
                  value={form.Title}
                  onChange={(e) => set('Title', e.target.value)}
                />
                <div className="invalid-feedback">{errors.Title}</div>
              </div>

              <div className="mb-3">
                <label htmlFor="task-desc" className="form-label small fw-medium mb-1">
                  Description
                </label>
                <textarea
                  id="task-desc"
                  rows={3}
                  maxLength={2000}
                  className={`form-control form-control-sm ${bad('Description') ? 'is-invalid' : ''}`}
                  value={form.Description}
                  onChange={(e) => set('Description', e.target.value)}
                />
                <div className="invalid-feedback">{errors.Description}</div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="task-priority" className="form-label small fw-medium mb-1">
                    Priority
                  </label>
                  <Select
                    id="task-priority"
                    value={form.Priority}
                    options={PRIORITIES}
                    onChange={(v) => set('Priority', v)}
                  />
                </div>
                <div className="col-6">
                  <label htmlFor="task-deadline" className="form-label small fw-medium mb-1">
                    Deadline
                  </label>
                  <Select
                    id="task-deadline"
                    value={form.Deadline}
                    options={DEADLINES}
                    onChange={(v) => set('Deadline', v)}
                  />
                </div>
              </div>

              {form.Deadline === 'Yes' && (
                <div className="row g-3">
                  <div className="col-6">
                    <label htmlFor="task-start" className="form-label small fw-medium mb-1">
                      Start date
                    </label>
                    <input
                      id="task-start"
                      type="date"
                      className={`form-control form-control-sm ${bad('StartDate') ? 'is-invalid' : ''}`}
                      value={form.StartDate}
                      onChange={(e) => set('StartDate', e.target.value)}
                    />
                    <div className="invalid-feedback">{errors.StartDate}</div>
                  </div>
                  <div className="col-6">
                    <label htmlFor="task-end" className="form-label small fw-medium mb-1">
                      End date <span className="text-muted fw-normal">(optional)</span>
                    </label>
                    <input
                      id="task-end"
                      type="date"
                      min={form.StartDate || undefined}
                      className={`form-control form-control-sm ${bad('EndDate') ? 'is-invalid' : ''}`}
                      value={form.EndDate}
                      onChange={(e) => set('EndDate', e.target.value)}
                    />
                    <div className="invalid-feedback">{errors.EndDate}</div>
                  </div>
                </div>
              )}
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
