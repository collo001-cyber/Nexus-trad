import { useState } from 'react'
import TradingViewChart from '../components/TradingViewChart'
import { ASSETS } from '../data/assets'

export default function TradePage({
  prices, holdings, wallet,
  selectedAsset, setSelectedAsset,
  orderSide, setOrderSide,
  orderAsset, setOrderAsset,
  onPlaceOrder,
}) {
  const [orderType, setOrderType] = useState('market')
  const [orderQty,  setOrderQty]  = useState('')
  const [submitting, setSubmitting] = useState(false)

  const price    = prices[orderAsset] || 0
  const estTotal = parseFloat(orderQty || 0) * price
  const held     = (holdings[orderAsset] || {}).qty || 0

  const handleSubmit = async () => {
    setSubmitting(true)
    await onPlaceOrder({ side: orderSide, asset: orderAsset, qty: parseFloat(orderQty), price, orderType })
    setOrderQty('')
    setSubmitting(false)
  }

  return (
    <div className="fade-up">
      {/* Real TradingView chart */}
      <TradingViewChart
        asset={selectedAsset}
        onPriceUpdate={() => {}}
      />

      <div className="order-grid" style={{ marginTop: 20 }}>
        {/* ── Order Form ── */}
        <div className="card order-card">
          <div className="order-title">PLACE ORDER</div>

          <div className="order-tabs">
            <div className={`order-tab buy${orderSide === 'BUY' ? ' active' : ''}`}  onClick={() => setOrderSide('BUY')}>BUY</div>
            <div className={`order-tab sell${orderSide === 'SELL' ? ' active' : ''}`} onClick={() => setOrderSide('SELL')}>SELL</div>
          </div>

          <div className="field-wrap">
            <label className="field-label">ASSET</label>
            <select className="field-input select-input" value={orderAsset}
              onChange={e => { setOrderAsset(e.target.value); setSelectedAsset(ASSETS.find(a => a.sym === e.target.value)) }}>
              {ASSETS.map(a => <option key={a.sym} value={a.sym}>{a.sym} — {a.name}</option>)}
            </select>
          </div>

          <div className="field-wrap">
            <label className="field-label">ORDER TYPE</label>
            <select className="field-input select-input" value={orderType} onChange={e => setOrderType(e.target.value)}>
              <option value="market">Market Order</option>
              <option value="limit">Limit Order</option>
              <option value="stop">Stop Order</option>
            </select>
          </div>

          <div className="field-wrap">
            <label className="field-label">QUANTITY</label>
            <input className="field-input" type="number" value={orderQty}
              onChange={e => setOrderQty(e.target.value)}
              placeholder="0.00" step="0.0001" min="0" />
          </div>

          {/* Market price display */}
          <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)' }}>
              <span>Market Price</span>
              <span style={{ color: 'var(--text)', fontWeight: 600 }}>
                {price ? `$${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '—'}
              </span>
            </div>
            {orderQty && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)', marginTop: 4 }}>
                <span>Est. Total</span>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  ${estTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            )}
            {orderSide === 'SELL' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)', marginTop: 4 }}>
                <span>Available</span>
                <span>{held.toFixed(4)} {orderAsset}</span>
              </div>
            )}
            {orderSide === 'BUY' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)', marginTop: 4 }}>
                <span>Cash Available</span>
                <span>${(wallet ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              </div>
            )}
          </div>

          <button
            className={`submit-btn ${orderSide === 'BUY' ? 'buy' : 'sell'}`}
            onClick={handleSubmit}
            disabled={!orderQty || submitting || !price}
          >
            {submitting ? 'Placing…' : `${orderSide} ${orderAsset}`}
          </button>
        </div>

        {/* ── Order Book (live from prices) ── */}
        <div className="card order-card">
          <div className="order-title">ORDER BOOK</div>
          <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
            <span>PRICE (USD)</span><span>SIZE</span><span>TOTAL</span>
          </div>

          {/* Asks */}
          {Array.from({ length: 7 }, (_, i) => {
            const p  = price * (1 + (7 - i) * 0.0008)
            const sz = +(Math.random() * 2 + 0.05).toFixed(4)
            return (
              <div key={`a${i}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, padding: '3px 0', color: 'var(--red)', position: 'relative' }}>
                <span>${p.toFixed(2)}</span>
                <span style={{ color: 'var(--muted)' }}>{sz}</span>
                <span style={{ color: 'var(--muted)' }}>${(p * sz).toFixed(0)}</span>
                <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${20 + Math.random() * 50}%`, background: 'rgba(255,61,90,.05)', zIndex: -1 }} />
              </div>
            )
          })}

          <div style={{ textAlign: 'center', padding: '8px 0', fontWeight: 700, fontSize: 14, color: 'var(--accent)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', margin: '4px 0' }}>
            ${price ? price.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
          </div>

          {/* Bids */}
          {Array.from({ length: 7 }, (_, i) => {
            const p  = price * (1 - (i + 1) * 0.0008)
            const sz = +(Math.random() * 2 + 0.05).toFixed(4)
            return (
              <div key={`b${i}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, padding: '3px 0', color: 'var(--green)', position: 'relative' }}>
                <span>${p.toFixed(2)}</span>
                <span style={{ color: 'var(--muted)' }}>{sz}</span>
                <span style={{ color: 'var(--muted)' }}>${(p * sz).toFixed(0)}</span>
                <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${20 + Math.random() * 50}%`, background: 'rgba(0,230,118,.05)', zIndex: -1 }} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
