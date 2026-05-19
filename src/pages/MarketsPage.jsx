import { ASSETS } from '../data/assets'

export default function MarketsPage({ prices, setSelectedAsset, setPage }) {
  return (
    <div className="fade-up">
      <div className="section-title">ALL MARKETS</div>
      <div className="card table-scroll">
        <table className="market-table">
          <thead>
            <tr><th>ASSET</th><th>PRICE</th><th>TYPE</th><th>SYMBOL</th></tr>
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
                    {price ? `$${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : <span style={{ color: 'var(--muted)' }}>Loading…</span>}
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
                  <td style={{ color: 'var(--muted)', fontSize: 11 }}>{a.alpacaSymbol}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
