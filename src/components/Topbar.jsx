import { NAV_ITEMS } from '../data/assets'

export default function Topbar({ page, wallet, onMenuClick }) {
  const label = NAV_ITEMS.find(n => n.id === page)?.label ?? ''

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="hamburger" onClick={onMenuClick} aria-label="Open menu">
          <span /><span /><span />
        </button>
        <div className="topbar-title">{label}</div>
      </div>
      <div className="topbar-right">
        <span className="live-badge">
          <span className="live-dot" />
          <span className="live-text">LIVE</span>
        </span>
        <div className="wallet-chip">
          💳 ${(wallet ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>
    </header>
  )
}
