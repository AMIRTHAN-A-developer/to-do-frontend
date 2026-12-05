import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiCalendar, FiClock, FiEdit2, FiFolder, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import ConfirmModal from '../../components/ConfirmModal'
import { BusyOverlay, PageLoader } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import { playDeleteSound } from '../../utils/sound'
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
  type Project,
  type ProjectInput,
} from '../../services/projectService'
import ProjectModal from './ProjectModal'
import type { Priority } from '../../services/personalService'

const QUERY_KEY = ['projects']

type Filter = 'All' | Priority
const FILTERS: Filter[] = ['All', 'Urgent', 'High', 'Medium', 'Low']

const fmt = (d?: string) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export default function ProjectTasks() {
  const [filter, setFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)
  const queryClient = useQueryClient()
  const toast = useToast()

  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: getProjects,
  })

  const createMutation = useMutation({
    mutationFn: (payload: ProjectInput) => createProject(payload),
    // Awaiting the re-fetch keeps the mutation "pending" (and the overlay up) until the new list arrives.
    onSuccess: async () => {
      setAdding(false)
      toast.success('Project added')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not add the project. Please try again.'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ProjectInput }) => updateProject(id, payload),
    onSuccess: async () => {
      setEditing(null)
      toast.success('Project updated')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not update the project. Please try again.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: async () => {
      setDeleting(null)
      playDeleteSound()
      toast.success('Project deleted')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => {
      setDeleting(null)
      toast.error('Could not delete the project. Please try again.')
    },
  })

  if (isPending) {
    return <PageLoader label="Loading projects…" />
  }

  if (isError) {
    return (
      <div className="text-center py-4">
        <p className="text-danger small mb-2">Couldn’t load your projects.</p>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Try again
        </button>
      </div>
    )
  }

  const q = search.trim().toLowerCase()
  const visible = data.filter(
    (p) =>
      (filter === 'All' || p.priority === filter) &&
      (!q || p.projectName.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q)),
  )
  const countOf = (f: Filter) => (f === 'All' ? data.length : data.filter((p) => p.priority === f).length)

  return (
    <>
      <div className="panel-head">
        <div>
          <h2 className="panel-title">
            Projects
            {data.length > 0 && <span className="count-pill">{data.length}</span>}
          </h2>
          <p className="panel-sub">Track the projects you’re working on.</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-add d-flex align-items-center gap-1"
          onClick={() => setAdding(true)}
        >
          <FiPlus /> Add project
        </button>
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">
            <FiFolder />
          </div>
          <h3 className="h6 fw-semibold mb-1">No projects yet</h3>
          <p className="text-muted small mb-0">Use “Add project” to create your first one.</p>
        </div>
      ) : (
        <>
          <div className="task-toolbar">
            <div className="task-search">
              <FiSearch />
              <input
                type="search"
                placeholder="Search projects"
                aria-label="Search projects"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="task-filters" role="group" aria-label="Filter by priority">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`filter-chip ${filter === f ? 'active' : ''}`}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f} <span>{countOf(f)}</span>
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="text-muted text-center small py-4 mb-0">No projects match your filters.</p>
          ) : (
            <div className="task-grid">
              {visible.map((p) => (
                <article key={p._id} className="task-card">
                  <div className="task-card__top">
                    <span className={`priority priority--${p.priority.toLowerCase()}`}>
                      <span className="priority__dot" />
                      {p.priority}
                    </span>
                    <div className="d-flex align-items-center gap-2">
                      <span className={`status status--${p.status === 'Started' ? 'started' : 'pending'}`}>
                        {p.status}
                      </span>
                      <div className="task-card__actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Edit ${p.projectName}`}
                          onClick={() => setEditing(p)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Delete ${p.projectName}`}
                          onClick={() => setDeleting(p)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  </div>

                  <h3 className="task-card__title">{p.projectName}</h3>
                  <p className="task-desc">{p.description || 'No description'}</p>

                  <div className="task-card__footer">
                    <span className="task-meta">
                      {p.status === 'Started' ? (
                        <>
                          <FiCalendar /> Started {fmt(p.startDate)}
                        </>
                      ) : (
                        <>
                          <FiClock /> Not started yet
                        </>
                      )}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {adding && (
        <ProjectModal
          saving={createMutation.isPending}
          onSave={(payload) => createMutation.mutate(payload)}
          onCancel={() => setAdding(false)}
        />
      )}

      {editing && (
        <ProjectModal
          project={editing}
          saving={updateMutation.isPending}
          onSave={(payload) => updateMutation.mutate({ id: editing._id, payload })}
          onCancel={() => setEditing(null)}
        />
      )}

      <ConfirmModal
        open={deleting !== null}
        title="Delete project?"
        message={deleting ? `"${deleting.projectName}" will be permanently deleted.` : ''}
        confirmLabel={deleteMutation.isPending ? 'Deleting…' : 'Delete'}
        cancelLabel="Cancel"
        onConfirm={() => deleting && deleteMutation.mutate(deleting._id)}
        onCancel={() => !deleteMutation.isPending && setDeleting(null)}
      />

      <BusyOverlay
        show={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
        label={deleteMutation.isPending ? 'Deleting…' : 'Saving…'}
      />
    </>
  )
}
