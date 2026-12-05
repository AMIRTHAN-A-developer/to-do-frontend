import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiAlertCircle, FiCalendar, FiClock, FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import ConfirmModal from '../../components/ConfirmModal'
import { BusyOverlay, PageLoader } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import { playDeleteSound } from '../../utils/sound'
import type { Priority } from '../../services/personalService'
import {
  createScheduledTask,
  deleteScheduledTask,
  getScheduledTasks,
  updateScheduledTask,
  type ScheduledTask,
  type ScheduleInput,
} from '../../services/scheduleService'
import ScheduleModal from './ScheduleModal'

const QUERY_KEY = ['scheduled-tasks']

type Filter = 'All' | Priority
const FILTERS: Filter[] = ['All', 'Urgent', 'High', 'Medium', 'Low']

const fmt = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

export default function ScheduledTasks() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<ScheduledTask | null>(null)
  const [deleting, setDeleting] = useState<ScheduledTask | null>(null)
  const [filter, setFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')

  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: getScheduledTasks,
  })

  const createMutation = useMutation({
    mutationFn: (payload: ScheduleInput) => createScheduledTask(payload),
    // Awaiting the re-fetch keeps the mutation "pending" (and the overlay up) until the new list arrives.
    onSuccess: async () => {
      setAdding(false)
      toast.success('Scheduled task added')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not add the scheduled task. Please try again.'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ScheduleInput }) =>
      updateScheduledTask(id, payload),
    onSuccess: async () => {
      setEditing(null)
      toast.success('Scheduled task updated')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not update the scheduled task. Please try again.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteScheduledTask(id),
    onSuccess: async () => {
      setDeleting(null)
      playDeleteSound()
      toast.success('Scheduled task deleted')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => {
      setDeleting(null)
      toast.error('Could not delete the scheduled task. Please try again.')
    },
  })

  if (isPending) {
    return <PageLoader label="Loading scheduled tasks…" />
  }

  if (isError) {
    return (
      <div className="text-center py-4">
        <p className="text-danger small mb-2">Couldn’t load your scheduled tasks.</p>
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
  const visible = data
    .filter(
      (t) =>
        (filter === 'All' || t.Priority === filter) &&
        (!q || t.Title.toLowerCase().includes(q) || t.Description.toLowerCase().includes(q)),
    )
    // Soonest first.
    .sort((a, b) => new Date(a.ScheduledTime).getTime() - new Date(b.ScheduledTime).getTime())
  const countOf = (f: Filter) => (f === 'All' ? data.length : data.filter((t) => t.Priority === f).length)

  return (
    <>
      <div className="panel-head">
        <div>
          <h2 className="panel-title">
            Scheduled tasks
            {data.length > 0 && <span className="count-pill">{data.length}</span>}
          </h2>
          <p className="panel-sub">Tasks planned for a specific date and time.</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-add d-flex align-items-center gap-1"
          onClick={() => setAdding(true)}
        >
          <FiPlus /> Add scheduled task
        </button>
      </div>

      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">
            <FiCalendar />
          </div>
          <h3 className="h6 fw-semibold mb-1">No scheduled tasks yet</h3>
          <p className="text-muted small mb-0">Use “Add scheduled task” to plan something ahead.</p>
        </div>
      ) : (
        <>
          <div className="task-toolbar">
            <div className="task-search">
              <FiSearch />
              <input
                type="search"
                placeholder="Search scheduled tasks"
                aria-label="Search scheduled tasks"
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
            <p className="text-muted text-center small py-4 mb-0">No scheduled tasks match your filters.</p>
          ) : (
            <div className="task-grid">
              {visible.map((t) => (
                <article key={t._id} className="task-card">
                  <div className="task-card__top">
                    <span className={`priority priority--${t.Priority.toLowerCase()}`}>
                      <span className="priority__dot" />
                      {t.Priority}
                    </span>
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
                    <span className="task-meta">
                      <FiClock /> {fmt(t.ScheduledTime)}
                    </span>
                    {new Date(t.ScheduledTime).getTime() < Date.now() && (
                      <span className="overdue">
                        <FiAlertCircle /> Time passed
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
        <ScheduleModal
          saving={createMutation.isPending}
          onSave={(payload) => createMutation.mutate(payload)}
          onCancel={() => setAdding(false)}
        />
      )}

      {editing && (
        <ScheduleModal
          task={editing}
          saving={updateMutation.isPending}
          onSave={(payload) => updateMutation.mutate({ id: editing._id, payload })}
          onCancel={() => setEditing(null)}
        />
      )}

      <ConfirmModal
        open={deleting !== null}
        title="Delete scheduled task?"
        message={deleting ? `"${deleting.Title}" will be permanently deleted.` : ''}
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
