// Temporary page that confirms the build and the shared VB2 styles work.
// Replaced by the site shell in the next step.

export function App() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--page)',
      }}
    >
      <div
        style={{
          padding: 'var(--sp-6)',
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 16,
          textAlign: 'center',
        }}
      >
        <h1 style={{ margin: 0, color: 'var(--green-action)' }}>SuperTracker2</h1>
        <p style={{ margin: 'var(--sp-2) 0 0', color: 'var(--text-muted)' }}>Website setup is working.</p>
      </div>
    </main>
  )
}