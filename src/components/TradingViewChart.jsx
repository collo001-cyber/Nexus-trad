import { useEffect, useRef, useState, useCallback } from 'react'
import { createChart, CrosshairMode, LineStyle } from 'lightweight-charts'
import { fetchBars, fetchCryptoBars, TF_MAP } from '../lib/alpaca'
import { ASSET_MAP } from '../data/assets'

const TFS = ['1H', '4H', '1D', '1W', '1M']

export default function TradingViewChart({ asset, onPriceUpdate }) {
  const containerRef = useRef(null)
  const chartRef     = useRef(null)
  const seriesRef    = useRef(null)
  const [tf, setTf]         = useState('1D')
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  // Init chart once
  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      layout: {
        background:   { color: '#0e1420' },
        textColor:    '#56657e',
        fontFamily:   "'JetBrains Mono', monospace",
        fontSize:     11,
      },
      grid: {
        vertLines:   { color: '#1e2a3d', style: LineStyle.Dotted },
        horzLines:   { color: '#1e2a3d', style: LineStyle.Dotted },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#00e5ff', labelBackgroundColor: '#0e1420' },
        horzLine: { color: '#00e5ff', labelBackgroundColor: '#0e1420' },
      },
      rightPriceScale: {
        borderColor: '#1e2a3d',
        textColor:   '#56657e',
      },
      timeScale: {
        borderColor:     '#1e2a3d',
        timeVisible:     true,
        secondsVisible:  false,
        rightOffset:     5,
        barSpacing:      8,
        fixLeftEdge:     true,
      },
      handleScroll:   true,
      handleScale:    true,
    })

    // Responsive resize
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width })
      }
    })
    ro.observe(containerRef.current)

    const series = chart.addCandlestickSeries({
      upColor:          '#00e676',
      downColor:        '#ff3d5a',
      borderUpColor:    '#00e676',
      borderDownColor:  '#ff3d5a',
      wickUpColor:      '#00e676',
      wickDownColor:    '#ff3d5a',
    })

    chartRef.current  = chart
    seriesRef.current = series

    return () => {
      ro.disconnect()
      chart.remove()
    }
  }, [])

  // Load bars when asset or tf changes
  const loadBars = useCallback(async () => {
    if (!seriesRef.current) return
    setLoading(true)
    setError(null)
    try {
      const { tf: alpacaTf, limit, crypto: cryptoTf } = TF_MAP[tf]
      const meta = ASSET_MAP[asset.sym]

      let bars
      if (meta.type === 'crypto') {
        bars = await fetchCryptoBars(meta.alpacaSymbol, cryptoTf, limit)
      } else {
        bars = await fetchBars(meta.alpacaSymbol, alpacaTf, limit)
      }

      if (bars.length === 0) throw new Error('No data returned from Alpaca')

      seriesRef.current.setData(bars)
      chartRef.current?.timeScale().fitContent()

      // Report last close price to parent
      const last = bars[bars.length - 1]
      if (last && onPriceUpdate) onPriceUpdate(asset.sym, last.close)
    } catch (err) {
      console.error('Chart load error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [asset, tf, onPriceUpdate])

  useEffect(() => { loadBars() }, [loadBars])

  return (
    <div className="card chart-wrap">
      {/* Header */}
      <div className="chart-header">
        <div>
          <div className="chart-title">
            <span style={{ color: asset.color }}>{asset.sym}</span>
            {' '}/{' '}USD
          </div>
          <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 3 }}>
            <span className="live-dot" style={{ marginRight: 6 }} />
            LIVE · Alpaca Markets
          </div>
        </div>
        <div className="timeframes">
          {TFS.map(t => (
            <button
              key={t}
              className={`tf-btn${tf === t ? ' active' : ''}`}
              onClick={() => setTf(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container */}
      <div style={{ position: 'relative' }}>
        <div ref={containerRef} style={{ width: '100%', height: 280 }} />

        {loading && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(14,20,32,.7)', borderRadius: 8,
          }}>
            <div className="spinner" />
          </div>
        )}

        {error && !loading && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(14,20,32,.9)', gap: 8,
          }}>
            <span style={{ color: 'var(--red)', fontSize: 12 }}>Chart unavailable</span>
            <span style={{ color: 'var(--muted)', fontSize: 10 }}>{error}</span>
            <button className="ghost-btn" style={{ fontSize: 10, padding: '4px 12px' }} onClick={loadBars}>
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
