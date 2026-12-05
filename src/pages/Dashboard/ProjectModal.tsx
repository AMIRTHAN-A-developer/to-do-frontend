import { useState, type FormEvent } from 'react'
import Select, { type SelectOption } from '../../components/Select'
import type { Priority } from '../../services/personalService'
import type { Project, ProjectInput, ProjectStatus } from '../../services/projectService'

interface Props {
  project?: Project // omit to add a new project
  saving: boolean
  onSave: (payload: ProjectInput) => void
  onCancel: () => void
}

const PRIORITIES: SelectOption<Priority>[] = [
  { value: 'Low', label: 'Low', color: '#9ca3af' },
  { value: 'Medium', label: 'Medium', color: '#0dcaf0' },
  { value: 'High', label: 'High', color: '#ffc107' },
  { value: 'Urgent', label: 'Urgent', color: '#dc3545' },
]
const STATUSES: SelectOption<ProjectStatus>[] = [
  { value: 'Not Started', label: 'Not Started' },
  { value: 'Started', label: 'Started' },
]
const day = (iso?: string) => (iso ? iso.slice(0, 10) : '')

export default function ProjectModal({ project, saving, onSave, onCancel }: Props) {
  const [form, setForm] = useState({
    projectName: project?.projectName ?? '',
    description: project?.description ?? '',
    priority: project?.priority ?? ('Medium' as Priority),
    status: project?.status ?? ('Not Started' as ProjectStatus),
    startDate: day(project?.startDate),
  })
  const [submitted, setSubmitted] = useState(false)

  // Mirrors the backend rules: start date is required only when status is Started.
  const errors = {
    projectName: form.projectName.trim() ? '' : 'Project name is required.',
    startDate: form.status === 'Started' && !form.startDate ? 'Start date is required.' : '',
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
      projectName: form.projectName.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      startDate: form.status === 'Started' ? form.startDate : undefined,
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
        aria-labelledby="project-modal-title"
        onClick={onCancel}
        onKeyDown={(e) => e.key === 'Escape' && onCancel()}
      >
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <form className="modal-content border-0 shadow" onSubmit={handleSubmit} noValidate>
            <div className="modal-header border-0 pb-0">
              <h2 id="project-modal-title" className="h6 fw-semibold mb-0">
                {project ? 'Edit project' : 'Add project'}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} />
            </div>

            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="project-name" className="form-label small fw-medium mb-1">
                  Project name
                </label>
                <input
                  id="project-name"
                  autoFocus
                  maxLength={150}
                  className={`form-control form-control-sm ${bad('projectName') ? 'is-invalid' : ''}`}
                  value={form.projectName}
                  onChange={(e) => set('projectName', e.target.value)}
                />
                <div className="invalid-feedback">{errors.projectName}</div>
              </div>

              <div className="mb-3">
                <label htmlFor="project-desc" className="form-label small fw-medium mb-1">
                  Description <span className="text-muted fw-normal">(optional)</span>
                </label>
                <textarea
                  id="project-desc"
                  rows={3}
                  maxLength={2000}
                  className="form-control form-control-sm"
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="project-priority" className="form-label small fw-medium mb-1">
                    Priority
                  </label>
                  <Select
                    id="project-priority"
                    value={form.priority}
                    options={PRIORITIES}
                    onChange={(v) => set('priority', v)}
                  />
                </div>
                <div className="col-6">
                  <label htmlFor="project-status" className="form-label small fw-medium mb-1">
                    Status
                  </label>
                  <Select
                    id="project-status"
                    value={form.status}
                    options={STATUSES}
                    onChange={(v) => set('status', v)}
                  />
                </div>
              </div>

              {form.status === 'Started' && (
                <div>
                  <label htmlFor="project-start" className="form-label small fw-medium mb-1">
                    Start date
                  </label>
                  <input
                    id="project-start"
                    type="date"
                    className={`form-control form-control-sm ${bad('startDate') ? 'is-invalid' : ''}`}
                    value={form.startDate}
                    onChange={(e) => set('startDate', e.target.value)}
                  />
                  <div className="invalid-feedback">{errors.startDate}</div>
                </div>
              )}
            </div>

            <div className="modal-footer border-0 pt-0">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving && <span className="spinner-border spinner-border-sm me-2" />}
                {project ? 'Save changes' : 'Add project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
