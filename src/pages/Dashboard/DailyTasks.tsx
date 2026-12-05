import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiCheck, FiPlus, FiSun } from 'react-icons/fi'
import { BusyOverlay, PageLoader } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import { createDailyTask, deleteDailyTask, getDailyTasks } from '../../services/dailyService'
import { playDeleteSound } from '../../utils/sound'

const QUERY_KEY = ['daily-tasks']
const MAX_LENGTH = 300

export default function DailyTasks() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [task, setTask] = useState('')

  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: getDailyTasks,
  })

  const createMutation = useMutation({
    mutationFn: createDailyTask,
    // Awaiting the re-fetch keeps the mutation "pending" (and the overlay up) until the new list arrives.
    onSuccess: async () => {
      setTask('')
      toast.success('Daily task added')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not add the daily task. Please try again.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDailyTask(id),
    onSuccess: async () => {
      playDeleteSound()
      toast.success('Daily task completed')
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: () => toast.error('Could not complete the daily task. Please try again.'),
  })
  // Ticking the circle completes the task, which removes it (uses the delete API).
  const completing = deleteMutation.isPending ? deleteMutation.variables : null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const value = task.trim()
    if (!value) return
    createMutation.mutate({ Task: value })
  }

  if (isPending) {
    return <PageLoader label="Loading daily tasks…" />
  }

  if (isError) {
    return (
      <div className="text-center py-4">
        <p className="text-danger small mb-2">Couldn’t load your daily tasks.</p>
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

  return (
    <>
      <div className="panel-head">
        <div>
          <h2 className="panel-title">
            Daily tasks
            {data.length > 0 && <span className="count-pill">{data.length}</span>}
          </h2>
          <p className="panel-sub">Things you want to do every day.</p>
        </div>
      </div>

      <form className="d-flex gap-2 mb-3" onSubmit={handleSubmit}>
        <input
          type="text"
          className="form-control"
          placeholder="Add a daily task"
          aria-label="Daily task"
          maxLength={MAX_LENGTH}
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={createMutation.isPending}
        />
        <button
          type="submit"
          className="btn btn-sm btn-add d-flex align-items-center gap-1"
          disabled={createMutation.isPending || !task.trim()}
        >
          {createMutation.isPending ? (
            <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          ) : (
            <FiPlus />
          )}{' '}
          Add
        </button>
      </form>

      {data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">
            <FiSun />
          </div>
          <h3 className="h6 fw-semibold mb-1">No daily tasks yet</h3>
          <p className="text-muted small mb-0">Type a task above and press Add.</p>
        </div>
      ) : (
        <div className="task-grid">
          {data.map((t) => (
            <article
              key={t._id}
              className={`task-card ${completing === t._id ? 'task-card--completing' : ''}`}
            >
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className={`task-check ${completing === t._id ? 'is-checked' : ''}`}
                  role="checkbox"
                  aria-checked={completing === t._id}
                  aria-label={`Mark "${t.Task}" as done`}
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(t._id)}
                >
                  <FiCheck />
                </button>
                <h3 className="task-card__title mb-0">{t.Task}</h3>
              </div>
            </article>
          ))}
        </div>
      )}

      <BusyOverlay
        show={createMutation.isPending || deleteMutation.isPending}
        label={deleteMutation.isPending ? 'Completing…' : 'Saving…'}
      />
    </>
  )
}
