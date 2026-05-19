import { useState, useEffect, useRef, useCallback } from 'react'
import { ASSETS } from '../data/assets'
import { fetchSnapshots, fetchCryptoSnapshots } from '../lib/alpaca'

const POLL_MS = 10000 // Poll every 10s (Alpaca free tier friendly)

function extractPrice(snapshot) {
  // Try latestTrade first, then latestQuote midpoint
  if (snapshot?.latestTrade?.p) return snapshot.latestTrade.p
  const q = snapshot?.latestQuote
  if (q?.ap && q?.bp) return (q.ap + q.bp) / 2
  return null
}

export function usePrices() {
  const [prices, setPrices]     = useState({})
  const [prevPrices, setPrev]   = useState({})
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const intervalRef = useRef(null)

  const stocks  = ASSETS.filter(a => a.type === 'stock').map(a => a.alpacaSymbol)
  const cryptos = ASSETS.filter(a => a.type === 'crypto').map(a => a.alpacaSymbol)

  const fetchAll = useCallback(async () => {
    try {
      const [stockSnaps, cryptoSnaps] = await Promise.allSettled([
        fetchSnapshots(stocks),
        fetchCryptoSnapshots(cryptos),
      ])

      setPrices(prev => {
        setPrev({ ...prev })
        const next = { ...prev }

        // Stocks
        if (stockSnaps.status === 'fulfilled') {
          const data = stockSnaps.value
          ASSETS.filter(a => a.type === 'stock').forEach(a => {
            const snap = data[a.alpacaSymbol]
            const p    = extractPrice(snap)
            if (p) next[a.sym] = p
          })
        }

        // Crypto
        if (cryptoSnaps.status === 'fulfilled') {
          const data = cryptoSnaps.value?.snapshots || cryptoSnaps.value || {}
          ASSETS.filter(a => a.type === 'crypto').forEach(a => {
            const snap = data[a.alpacaSymbol]
            const p    = extractPrice(snap)
            if (p) next[a.sym] = p
          })
        }

        return next
      })

      setError(null)
    } catch (err) {
      console.error('Price fetch error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAll()
    intervalRef.current = setInterval(fetchAll, POLL_MS)
    return () => clearInterval(intervalRef.current)
  }, [fetchAll])

  // direction: +1 price went up, -1 down, 0 unchanged
  const direction = (sym) => {
    const cur  = prices[sym]
    const prev = prevPrices[sym]
    if (!cur || !prev) return 0
    return cur > prev ? 1 : cur < prev ? -1 : 0
  }

  return { prices, loading, error, direction }
}
