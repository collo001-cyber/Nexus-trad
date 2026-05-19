export default function HistoryPage({ trades, loading }) {
  if (loading) {
    return (
      <div className="fade-up">
        <div className="section-title">TRADE HISTORY</div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 44, borderRadius: 0, borderBottom: '1px solid var(--border)' }} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="fade-up">
      <div className="section-title">TRADE HISTORY</div>
      {!trades.length ? (
        <div className="card empty-state">
          <div className="empty-icon">≡</div>
          <div className="empty-title">No trades yet</div>
          <div className="empty-sub">Your executed trades will appear here</div>
        </div>
      ) : (
        <div className="card table-scroll">
          <table className="history-table">
            <thead>
              <tr><th>TIME</th><th>SIDE</th><th>ASSET</th><th>QTY</th><th>PRICE</th><th>TOTAL</th></tr>
            </thead>
            <tbody>
              {trades.map(t => (
                <tr key={t.id}>
                  <td style={{ color: 'var(--muted)' }}>
                    {new Date(t.executed_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td><span className={`trade-badge ${t.side}`}>{t.side}</span></td>
                  <td style={{ fontWeight: 600 }}>{t.symbol}</td>
                  <td>{parseFloat(t.qty).toFixed(4)}</td>
                  <td>${parseFloat(t.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td style={{ fontWeight: 600 }}>${parseFloat(t.total).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
