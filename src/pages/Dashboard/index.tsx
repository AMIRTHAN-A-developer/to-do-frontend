import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FiLogOut, FiCheckSquare } from 'react-icons/fi'
import ConfirmModal from '../../components/ConfirmModal'
import { logout } from '../../services/authService'
import DailyTasks from './DailyTasks'
import PersonalTasks from './PersonalTasks'
import ProjectTasks from './ProjectTasks'
import ScheduledTasks from './ScheduledTasks'
import { TABS, type TabKey } from './tabs'
import './index.css'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [params, setParams] = useSearchParams()
  const active: TabKey = TABS.find((t) => t.key === params.get('tab'))?.key ?? TABS[0].key
  const current = TABS.find((t) => t.key === active)!

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="d-flex align-items-center gap-2 fw-semibold">
          <FiCheckSquare className="text-primary" />
          <span>To-Do</span>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
          onClick={() => setConfirmOpen(true)}
        >
          <FiLogOut /> Logout
        </button>
      </header>

      <main className="dashboard-body">
        <nav className="dashboard-tabs" role="tablist" aria-label="Task categories">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              id={`tab-${key}`}
              type="button"
              role="tab"
              aria-selected={active === key}
              aria-controls={`panel-${key}`}
              tabIndex={active === key ? 0 : -1}
              className={`dashboard-tab ${active === key ? 'active' : ''}`}
              onClick={() => setParams({ tab: key }, { replace: true })}
            >
              <Icon /> {label}
            </button>
          ))}
        </nav>

        <section
          id={`panel-${active}`}
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          className="dashboard-panel"
        >
          {active === 'daily' ? (
            <DailyTasks />
          ) : active === 'personal' ? (
            <PersonalTasks />
          ) : active === 'projects' ? (
            <ProjectTasks />
          ) : active === 'scheduled' ? (
            <ScheduledTasks />
          ) : (
            <p className="text-muted text-center mb-0">No {current.label.toLowerCase()}s yet.</p>
          )}
        </section>
      </main>

      <ConfirmModal
        open={confirmOpen}
        title="Log out?"
        message="Are you sure you want to log out?"
        confirmLabel="Yes"
        cancelLabel="No"
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
