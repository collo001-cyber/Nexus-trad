import { NAV_ITEMS } from '../data/assets'

export default function Sidebar({ page, setPage, profile, onSignOut, mobileOpen, setMobileOpen }) {
  const name     = profile?.full_name || 'Trader'
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const handleNav = (id) => {
    setPage(id)
    setMobileOpen(false) // close drawer on mobile
  }

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`sidebar${mobileOpen ? ' sidebar--open' : ''}`}>
        <div className="logo">
          NEXUS<span>.</span>
          <button
            className="sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >✕</button>
        </div>

        <nav>
          {NAV_ITEMS.map(n => (
            <div
              key={n.id}
              className={`nav-item${page === n.id ? ' active' : ''}`}
              onClick={() => handleNav(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, color: 'var(--text)', fontWeight: 600, truncate: true }}>
                {name}
              </div>
              <div className="user-name">PRO ACCOUNT</div>
            </div>
          </div>
          <button className="sign-out-btn" onClick={onSignOut}>Sign Out</button>
        </div>
      </aside>
    </>
  )
}
