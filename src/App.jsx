import { useState, useEffect, useCallback } from 'react'
import { useAuth }   from './hooks/useAuth'
import { usePrices } from './hooks/usePrices'
import { useToast }  from './hooks/useToast'
import { ASSETS }    from './data/assets'
import { getHoldings, getTrades, executeOrder } from './lib/db'

import Sidebar       from './components/Sidebar'
import Topbar        from './components/Topbar'
import Toast         from './components/Toast'
import AuthPage      from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import MarketsPage   from './pages/MarketsPage'
import TradePage     from './pages/TradePage'
import PortfolioPage from './pages/PortfolioPage'
import HistoryPage   from './pages/HistoryPage'

export default function App() {
  const { user, profile, loading: authLoading, signIn, signUp, signOut, refreshProfile } = useAuth()
  const { prices, loading: priceLoading } = usePrices()
  const { toasts, addToast } = useToast()

  const [page,    setPage]    = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)

  // App data
  const [holdings,      setHoldings]      = useState({})
  const [trades,        setTrades]        = useState([])
  const [dataLoading,   setDataLoading]   = useState(false)

  // Order state
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0])
  const [orderSide,     setOrderSide]     = useState('BUY')
  const [orderAsset,    setOrderAsset]    = useState('BTC')

  // Load user data from Supabase
  const loadData = useCallback(async () => {
    if (!user) return
    setDataLoading(true)
    try {
      const [h, t] = await Promise.all([
        getHoldings(user.id),
        getTrades(user.id),
      ])
      setHoldings(h)
      setTrades(t)
    } catch (err) {
      addToast('Failed to load account data', 'error')
    } finally {
      setDataLoading(false)
    }
  }, [user])

  useEffect(() => { loadData() }, [loadData])

  // Derived values
  const wallet = profile?.cash_balance ?? 0
  const portfolioValue = Object.entries(holdings).reduce(
    (sum, [sym, h]) => sum + h.qty * (prices[sym] || h.avgPrice), 0
  )
  const totalValue = wallet + portfolioValue

  // Execute order
  const handlePlaceOrder = async ({ side, asset, qty, price, orderType }) => {
    if (!qty || qty <= 0) return addToast('Enter a valid quantity', 'error')
    if (!price)           return addToast('Price unavailable', 'error')

    try {
      await executeOrder(user.id, profile, holdings, {
        symbol: asset, side, qty, price, orderType,
      })
      await Promise.all([loadData(), refreshProfile()])
      addToast(`✓ ${side} ${qty} ${asset} @ $${price.toLocaleString()}`)
    } catch (err) {
      addToast(err.message || 'Order failed', 'error')
    }
  }

  // Auth loading screen
  if (authLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div className="spinner" />
      </div>
    )
  }

  // Not logged in
  if (!user) return <AuthPage onSignIn={signIn} onSignUp={signUp} />

  const sharedProps = { prices, holdings, trades, wallet, totalValue, portfolioValue, priceLoading }

  return (
    <div className="app-shell">
      <Sidebar
        page={page} setPage={setPage}
        profile={profile} onSignOut={signOut}
        mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}
      />

      <div className="main">
        <Topbar page={page} wallet={wallet} onMenuClick={() => setMobileOpen(true)} />

        <div className="page">
          {page === 'dashboard' && (
            <DashboardPage
              {...sharedProps}
              setPage={setPage}
              setOrderAsset={setOrderAsset}
              setOrderSide={setOrderSide}
              setSelectedAsset={setSelectedAsset}
            />
          )}
          {page === 'markets' && (
            <MarketsPage prices={prices} setSelectedAsset={setSelectedAsset} setPage={setPage} />
          )}
          {page === 'trade' && (
            <TradePage
              {...sharedProps}
              selectedAsset={selectedAsset} setSelectedAsset={setSelectedAsset}
              orderSide={orderSide}   setOrderSide={setOrderSide}
              orderAsset={orderAsset} setOrderAsset={setOrderAsset}
              onPlaceOrder={handlePlaceOrder}
            />
          )}
          {page === 'portfolio' && (
            <PortfolioPage {...sharedProps} setPage={setPage} />
          )}
          {page === 'history' && (
            <HistoryPage trades={trades} loading={dataLoading} />
          )}
        </div>
      </div>

      <Toast toasts={toasts} />
    </div>
  )
}
