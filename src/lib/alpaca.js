// ── Alpaca Markets API client ─────────────────────────────────
// Docs: https://docs.alpaca.markets/reference/

const BASE  = import.meta.env.VITE_ALPACA_BASE_URL  || 'https://paper-api.alpaca.markets'
const DATA  = import.meta.env.VITE_ALPACA_DATA_URL  || 'https://data.alpaca.markets'
const KEY   = import.meta.env.VITE_ALPACA_API_KEY   || ''
const SEC   = import.meta.env.VITE_ALPACA_API_SECRET || ''

const headers = {
  'APCA-API-KEY-ID':     KEY,
  'APCA-API-SECRET-KEY': SEC,
  'Content-Type':        'application/json',
}

// ── Latest quotes (snapshot) for multiple symbols ─────────────
// Returns: { [symbol]: { latestTrade: { p: price }, ... } }
export async function fetchSnapshots(symbols) {
  if (!symbols.length) return {}
  const syms = symbols.join(',')
  const res  = await fetch(
    `${DATA}/v2/stocks/snapshots?symbols=${syms}&feed=iex`,
    { headers }
  )
  if (!res.ok) throw new Error(`Alpaca snapshots error: ${res.status}`)
  return res.json()
}

// ── Historical bars for a single symbol ──────────────────────
// timeframe: '1Min' | '5Min' | '1Hour' | '1Day'
export async function fetchBars(symbol, timeframe = '1Hour', limit = 100) {
  const res = await fetch(
    `${DATA}/v2/stocks/${symbol}/bars?timeframe=${timeframe}&limit=${limit}&feed=iex`,
    { headers }
  )
  if (!res.ok) throw new Error(`Alpaca bars error: ${res.status}`)
  const data = await res.json()
  // Return array of { time, open, high, low, close, volume }
  return (data.bars || []).map(b => ({
    time:   Math.floor(new Date(b.t).getTime() / 1000), // Unix seconds for TradingView
    open:   b.o,
    high:   b.h,
    low:    b.l,
    close:  b.c,
    volume: b.v,
  }))
}

// ── Account info (paper) ──────────────────────────────────────
export async function fetchAccount() {
  const res = await fetch(`${BASE}/v2/account`, { headers })
  if (!res.ok) throw new Error(`Alpaca account error: ${res.status}`)
  return res.json()
}

// ── Crypto bars (Alpaca crypto feed) ─────────────────────────
// symbol format: 'BTC/USD'
export async function fetchCryptoBars(symbol, timeframe = '1Hour', limit = 100) {
  const encoded = encodeURIComponent(symbol)
  const res = await fetch(
    `${DATA}/v1beta3/crypto/us/bars?symbols=${encoded}&timeframe=${timeframe}&limit=${limit}`,
    { headers }
  )
  if (!res.ok) throw new Error(`Alpaca crypto bars error: ${res.status}`)
  const data = await res.json()
  const bars  = data.bars?.[symbol] || []
  return bars.map(b => ({
    time:   Math.floor(new Date(b.t).getTime() / 1000),
    open:   b.o,
    high:   b.h,
    low:    b.l,
    close:  b.c,
    volume: b.v,
  }))
}

// ── Latest crypto snapshot ────────────────────────────────────
export async function fetchCryptoSnapshots(symbols) {
  // symbols: ['BTC/USD', 'ETH/USD']
  const syms = symbols.map(encodeURIComponent).join(',')
  const res  = await fetch(
    `${DATA}/v1beta3/crypto/us/snapshots?symbols=${syms}`,
    { headers }
  )
  if (!res.ok) throw new Error(`Alpaca crypto snapshot error: ${res.status}`)
  return res.json()
}

// ── Timeframe mapping ─────────────────────────────────────────
// Maps UI labels to Alpaca timeframe strings
export const TF_MAP = {
  '1H':  { tf: '5Min',  limit: 60,  crypto: '5Min'  },
  '4H':  { tf: '15Min', limit: 64,  crypto: '15Min' },
  '1D':  { tf: '1Hour', limit: 24,  crypto: '1Hour' },
  '1W':  { tf: '1Day',  limit: 7,   crypto: '1Day'  },
  '1M':  { tf: '1Day',  limit: 30,  crypto: '1Day'  },
}
