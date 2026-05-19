export function SkeletonStatGrid() {
  return (
    <div className="stat-grid">
      {[0,1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 88, borderRadius: 10 }} />)}
    </div>
  )
}

export function SkeletonChart() {
  return <div className="skeleton" style={{ height: 340, borderRadius: 14, marginBottom: 20 }} />
}

export function SkeletonTable({ rows = 6 }) {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 52, borderRadius: 0, borderBottom: '1px solid var(--border)' }} />
      ))}
    </div>
  )
}

export function SkeletonHoldings() {
  return (
    <div className="holdings-grid">
      {[0,1,2].map(i => <div key={i} className="skeleton" style={{ height: 130, borderRadius: 10 }} />)}
    </div>
  )
}

export function DashboardSkeleton() {
  return <div className="fade-up"><SkeletonStatGrid /><SkeletonChart /><SkeletonTable /></div>
}

export function TradeSkeleton() {
  return (
    <div className="fade-up">
      <SkeletonChart />
      <div className="order-grid">
        <div className="skeleton" style={{ height: 380, borderRadius: 14 }} />
        <div className="skeleton" style={{ height: 380, borderRadius: 14 }} />
      </div>
    </div>
  )
}
