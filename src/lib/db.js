import { supabase } from './supabase'

// ── Profile ───────────────────────────────────────────────────
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}

export async function updateCashBalance(userId, newBalance) {
  const { error } = await supabase
    .from('profiles')
    .update({ cash_balance: newBalance })
    .eq('id', userId)
  if (error) throw error
}

// ── Holdings ──────────────────────────────────────────────────
export async function getHoldings(userId) {
  const { data, error } = await supabase
    .from('holdings')
    .select('*')
    .eq('user_id', userId)
    .gt('qty', 0)
  if (error) throw error
  // Return as { symbol: { qty, avgPrice } }
  return Object.fromEntries(
    data.map(h => [h.symbol, { qty: +h.qty, avgPrice: +h.avg_price }])
  )
}

export async function upsertHolding(userId, symbol, qty, avgPrice) {
  if (qty <= 0) {
    // Remove holding if qty reaches 0
    const { error } = await supabase
      .from('holdings')
      .delete()
      .eq('user_id', userId)
      .eq('symbol', symbol)
    if (error) throw error
    return
  }
  const { error } = await supabase
    .from('holdings')
    .upsert({
      user_id:   userId,
      symbol,
      qty,
      avg_price: avgPrice,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,symbol' })
  if (error) throw error
}

// ── Trades ────────────────────────────────────────────────────
export async function getTrades(userId, limit = 50) {
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .eq('user_id', userId)
    .order('executed_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

export async function insertTrade(userId, { symbol, side, qty, price, total, orderType }) {
  const { error } = await supabase
    .from('trades')
    .insert({
      user_id:    userId,
      symbol,
      side,
      qty,
      price,
      total,
      order_type: orderType,
    })
  if (error) throw error
}

// ── Execute order (atomic: trade + holding + balance) ─────────
export async function executeOrder(userId, profile, holdings, order) {
  const { symbol, side, qty, price, orderType = 'market' } = order
  const total = qty * price

  if (side === 'BUY') {
    if (total > profile.cash_balance) throw new Error('Insufficient balance')

    const newBalance = +(profile.cash_balance - total).toFixed(2)
    const prev       = holdings[symbol] || { qty: 0, avgPrice: 0 }
    const newQty     = +(prev.qty + qty).toFixed(8)
    const newAvg     = +((prev.qty * prev.avgPrice + qty * price) / newQty).toFixed(2)

    await Promise.all([
      updateCashBalance(userId, newBalance),
      upsertHolding(userId, symbol, newQty, newAvg),
      insertTrade(userId, { symbol, side: 'BUY', qty, price, total, orderType }),
    ])
    return { newBalance, newHolding: { qty: newQty, avgPrice: newAvg } }
  }

  if (side === 'SELL') {
    const held = (holdings[symbol] || {}).qty || 0
    if (qty > held) throw new Error('Insufficient holdings')

    const newBalance = +(profile.cash_balance + total).toFixed(2)
    const prev       = holdings[symbol]
    const newQty     = +(prev.qty - qty).toFixed(8)
    const newAvg     = newQty <= 0 ? 0 : prev.avgPrice

    await Promise.all([
      updateCashBalance(userId, newBalance),
      upsertHolding(userId, symbol, newQty, newAvg),
      insertTrade(userId, { symbol, side: 'SELL', qty, price, total, orderType }),
    ])
    return { newBalance, newQty }
  }

  throw new Error('Invalid order side')
}
