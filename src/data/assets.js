// ── Tradeable assets ──────────────────────────────────────────
// type: 'stock' | 'crypto'
// alpacaSymbol: symbol used with Alpaca API
// cryptoPair:   used for crypto bars endpoint (BTC/USD format)
export const ASSETS = [
  { sym: 'BTC',  name: 'Bitcoin',  type: 'crypto', alpacaSymbol: 'BTC/USD', color: '#f7931a', bg: 'rgba(247,147,26,.15)' },
  { sym: 'ETH',  name: 'Ethereum', type: 'crypto', alpacaSymbol: 'ETH/USD', color: '#627eea', bg: 'rgba(98,126,234,.15)'  },
  { sym: 'SOL',  name: 'Solana',   type: 'crypto', alpacaSymbol: 'SOL/USD', color: '#9945ff', bg: 'rgba(153,69,255,.15)'  },
  { sym: 'AAPL', name: 'Apple',    type: 'stock',  alpacaSymbol: 'AAPL',    color: '#a8d8a8', bg: 'rgba(168,216,168,.15)' },
  { sym: 'NVDA', name: 'NVIDIA',   type: 'stock',  alpacaSymbol: 'NVDA',    color: '#76b900', bg: 'rgba(118,185,0,.15)'   },
  { sym: 'TSLA', name: 'Tesla',    type: 'stock',  alpacaSymbol: 'TSLA',    color: '#cc0000', bg: 'rgba(204,0,0,.15)'     },
]

export const ASSET_MAP = Object.fromEntries(ASSETS.map(a => [a.sym, a]))

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'markets',   label: 'Markets',   icon: '◉' },
  { id: 'trade',     label: 'Trade',     icon: '⇄' },
  { id: 'portfolio', label: 'Portfolio', icon: '▦' },
  { id: 'history',   label: 'History',   icon: '≡' },
]
