import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  FiAlertCircle,
  FiCalendar,
  FiCheck,
  FiClipboard,
  FiClock,
  FiEdit2,
  FiPlus,
  FiSearch,
  FiTrash2,
} from 'react-icons/fi'
import ConfirmModal from '../../components/ConfirmModal'
import { BusyOverlay, PageLoader } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import { playDeleteSound } from '../../utils/sound'
import {
  createPersonalTask,
  deletePersonalTask,
  getPersonalTasks,
  updatePersonalTask,
  type PersonalTask,
  type PersonalTaskInput,
  type Priority,
} from '../../services/personalService'
import TaskModal from './TaskModal'

const QUERY_KEY = ['personal-tasks']

type Filter = 'All' | Priority
const FILTERS: Filter[] = ['All', 'Urgent', 'High', 'Medium', 'Low']

const isOverdue = (t: PersonalTask) => {
  if (t.Deadline !== 'Yes' || !t.EndDate) return false
  const end = new Date(t.EndDate)
  end.setHours(23, 59, 59, 999)
  return end.getTime() < Date.now()
}

const fmt = (d?: string) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export default function PersonalTasks() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [editing, setEditing] = useState<PersonalTask | null>(null)
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<PersonalTask | null>(null)
  const [filter, setFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')

  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: getPersonalTasks,
  })

  const createMutation = useMutation({
    mutationFn: (payload: PersonalTaskInput) => createPersonalTask(payload),
    // Awaiting the re-fetch keeps the mutation "pending" (and the overlay up) until the new list arrives.
    onSuccess: async () => {
      setAdding(false)
      toast.success('Task added')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not add the task. Please try again.'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PersonalTaskInput }) =>
      updatePersonalTask(id, payload),
    onSuccess: async () => {
      setEditing(null)
      toast.success('Task updated')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not update the task. Please try again.'),
  })

  // Ticking the circle completes the task, which removes it (uses the delete API).
  const completeMutation = useMutation({
    mutationFn: (id: string) => deletePersonalTask(id),
    onSuccess: async () => {
      playDeleteSound()
      toast.success('Task completed Successfully')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not complete the task. Please try again.'),
  })
  const completing = completeMutation.isPending ? completeMutation.variables : null

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePersonalTask(id),
    onSuccess: async () => {
      setDeleting(null)
      playDeleteSound()
      toast.success('Task deleted')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => {
      setDeleting(null)
      toast.error('Could not delete the task. Please try again.')
    },
  })

  if (isPending) {
    return <PageLoader label="Loading tasks…" />
  }

  if (isError) {
    return (
      <div className="text-center py-4">
        <p className="text-danger small mb-2">Couldn’t load your personal tasks.</p>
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
    (t) =>
      (filter === 'All' || t.Priority === filter) &&
      (!q || t.Title.toLowerCase().includes(q) || t.Description.toLowerCase().includes(q)),
  )
  const countOf = (f: Filter) => (f === 'All' ? data.length : data.filter((t) => t.Priority === f).length)

  return (
    <>
      <div className="panel-head">
        <div>
          <h2 className="panel-title">
            Personal tasks
            {data.length > 0 && <span className="count-pill">{data.length}</span>}
          </h2>
          <p className="panel-sub">Things you want to get done, on your own schedule.</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-add d-flex align-items-center gap-1"
          onClick={() => setAdding(true)}
        >
          <FiPlus /> Add task
        </button>
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">
            <FiClipboard />
          </div>
          <h3 className="h6 fw-semibold mb-1">No personal tasks yet</h3>
          <p className="text-muted small mb-0">Use “Add task” to start planning your day.</p>
        </div>
      ) : (
        <>
          <div className="task-toolbar">
            <div className="task-search">
              <FiSearch />
              <input
                type="search"
                placeholder="Search tasks"
                aria-label="Search tasks"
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
            <p className="text-muted text-center small py-4 mb-0">No tasks match your filters.</p>
          ) : (
            <div className="task-grid">
              {visible.map((t) => (
                <article
                  key={t._id}
                  className={`task-card ${completing === t._id ? 'task-card--completing' : ''}`}
                >
                  <div className="task-card__top">
                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="button"
                        className={`task-check ${completing === t._id ? 'is-checked' : ''}`}
                        role="checkbox"
                        aria-checked={completing === t._id}
                        aria-label={`Mark "${t.Title}" as completed`}
                        disabled={completeMutation.isPending}
                        onClick={() => completeMutation.mutate(t._id)}
                      >
                        <FiCheck />
                      </button>
                      <span className={`priority priority--${t.Priority.toLowerCase()}`}>
                        <span className="priority__dot" />
                        {t.Priority}
                      </span>
                    </div>
                    <div className="task-card__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Edit ${t.Title}`}
                        onClick={() => setEditing(t)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Delete ${t.Title}`}
                        onClick={() => setDeleting(t)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>

                  <h3 className="task-card__title">{t.Title}</h3>
                  <p className="task-desc">{t.Description}</p>

                  <div className="task-card__footer">
                    {t.Deadline === 'Yes' ? (
                      <>
                        <span className="task-meta">
                          <FiCalendar />
                          {fmt(t.StartDate)}
                          {t.EndDate && <> → {fmt(t.EndDate)}</>}
                        </span>
                        {isOverdue(t) && (
                          <span className="overdue">
                            <FiAlertCircle /> Overdue
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="task-meta">
                        <FiClock /> No deadline
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {adding && (
        <TaskModal
          saving={createMutation.isPending}
          onSave={(payload) => createMutation.mutate(payload)}
          onCancel={() => setAdding(false)}
        />
      )}

      {editing && (
        <TaskModal
          task={editing}
          saving={updateMutation.isPending}
          onSave={(payload) => updateMutation.mutate({ id: editing._id, payload })}
          onCancel={() => setEditing(null)}
        />
      )}

      <ConfirmModal
        open={deleting !== null}
        title="Delete task?"
        message={deleting ? `"${deleting.Title}" will be permanently deleted.` : ''}
        confirmLabel={deleteMutation.isPending ? 'Deleting…' : 'Delete'}
        cancelLabel="Cancel"
        onConfirm={() => deleting && deleteMutation.mutate(deleting._id)}
        onCancel={() => !deleteMutation.isPending && setDeleting(null)}
      />

      <BusyOverlay
        show={
          createMutation.isPending ||
          updateMutation.isPending ||
          deleteMutation.isPending ||
          completeMutation.isPending
        }
        label={deleteMutation.isPending ? 'Deleting…' : completeMutation.isPending ? 'Completing…' : 'Saving…'}
      />
    </>
  )
}
