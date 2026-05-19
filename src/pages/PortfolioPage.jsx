import { ASSETS } from '../data/assets'

export default function PortfolioPage({ wallet, holdings, prices, totalValue, portfolioValue, setPage }) {
  const stats = [
    { label: 'TOTAL VALUE', value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: 'CASH',        value: `$${(wallet ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: 'INVESTED',    value: `$${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: 'POSITIONS',   value: Object.keys(holdings).length },
  ]

  const holdingEntries = Object.entries(holdings).filter(([, h]) => h.qty > 0)

  return (
    <div className="fade-up">
      <div className="stat-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {holdingEntries.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">◈</div>
          <div className="empty-title">No positions yet</div>
          <div className="empty-sub">Place your first trade to see your portfolio here</div>
          <button className="ghost-btn" style={{ marginTop: 16 }} onClick={() => setPage('trade')}>
            GO TO TRADE →
          </button>
        </div>
      ) : (
        <>
          <div className="section-title">YOUR HOLDINGS</div>
          <div className="holdings-grid">
            {holdingEntries.map(([sym, h]) => {
              const asset  = ASSETS.find(a => a.sym === sym)
              const price  = prices[sym] || h.avgPrice
              const value  = h.qty * price
              const pnl    = (price - h.avgPrice) * h.qty
              const pnlPct = ((price - h.avgPrice) / h.avgPrice * 100)
              const up     = pnl >= 0

              return (
                <div key={sym} className="holding-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div className="holding-sym" style={{ color: asset?.color }}>{sym}</div>
                    <div className={`trade-badge ${up ? 'BUY' : 'SELL'}`}>
                      {up ? '+' : ''}{pnlPct.toFixed(2)}%
                    </div>
                  </div>
                  <div className="holding-name">{asset?.name}</div>
                  <div className="holding-value">
                    ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                    {h.qty.toFixed(4)} {sym} · avg ${h.avgPrice.toFixed(2)}
                  </div>
                  <div className={`stat-change ${up ? 'up' : 'down'}`} style={{ marginTop: 4 }}>
                    {up ? '+' : ''}${pnl.toFixed(2)} P&amp;L
                  </div>
                  <div className="pnl-bar">
                    <div className="pnl-fill" style={{
                      width: `${Math.min(100, Math.abs(pnlPct) * 5)}%`,
                      background: up ? 'var(--green)' : 'var(--red)',
                    }} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
