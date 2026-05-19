import { ASSETS } from '../data/assets'
import { DashboardSkeleton } from '../components/Skeleton'

export default function DashboardPage({
  prices, holdings, trades, wallet, totalValue, portfolioValue,
  priceLoading, setPage, setOrderAsset, setOrderSide, setSelectedAsset,
}) {
  if (priceLoading && Object.keys(prices).length === 0) return <DashboardSkeleton />

  const stats = [
    { label: 'TOTAL EQUITY',   value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,    change: null },
    { label: 'CASH BALANCE',   value: `$${(wallet ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, change: null },
    { label: 'INVESTED',       value: `$${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, change: null },
    { label: 'OPEN POSITIONS', value: Object.keys(holdings).length, change: `${trades.length} trades` },
  ]

  return (
    <div className="fade-up">
      {/* Stats */}
      <div className="stat-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            {s.change && <div className="stat-change up">{s.change}</div>}
          </div>
        ))}
      </div>

      {/* Market table */}
      <div className="section-title">LIVE MARKETS</div>
      <div className="card table-scroll">
        <table className="market-table">
          <thead>
            <tr><th>ASSET</th><th>PRICE</th><th>TYPE</th><th>ACTION</th></tr>
          </thead>
          <tbody>
            {ASSETS.map(a => {
              const price = prices[a.sym]
              return (
                <tr key={a.sym} onClick={() => { setSelectedAsset(a); setPage('trade') }}>
                  <td>
                    <div className="asset-name">
                      <div className="asset-icon" style={{ background: a.bg, color: a.color }}>{a.sym[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{a.sym}</div>
                        <div style={{ fontSize: 10, color: 'var(--muted)' }}>{a.name}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                    {price ? `$${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '—'}
                  </td>
                  <td>
                    <span style={{
                      fontSize: 10, padding: '2px 8px', borderRadius: 4,
                      background: a.type === 'crypto' ? 'rgba(124,58,237,.2)' : 'rgba(0,229,255,.1)',
                      color: a.type === 'crypto' ? '#a78bfa' : 'var(--accent)',
                    }}>
                      {a.type.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <button
                      className="ghost-btn"
                      style={{ padding: '4px 12px', fontSize: 10, borderColor: 'var(--green)', color: 'var(--green)' }}
                      onClick={e => { e.stopPropagation(); setOrderAsset(a.sym); setOrderSide('BUY'); setSelectedAsset(a); setPage('trade') }}
                    >
                      BUY
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
