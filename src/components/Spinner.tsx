import './Spinner.css'

// Centered loader for a tab's first load.
export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="spinner-border text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

// Full-screen overlay for POST / PUT / DELETE and the list refresh after them.
export function BusyOverlay({ show, label = 'Please wait…' }: { show: boolean; label?: string }) {
  if (!show) return null
  return (
    <div className="busy-overlay" role="status" aria-live="assertive" aria-busy="true">
      <div className="busy-overlay__card">
        <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  )
}
