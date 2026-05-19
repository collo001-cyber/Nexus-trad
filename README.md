# NEXUS.TRADE v3

Full-stack trading platform — Supabase auth + DB, Alpaca real prices, TradingView charts, mobile responsive.

## Stack
- **Frontend**: React + Vite
- **Auth + DB**: Supabase (PostgreSQL)
- **Prices**: Alpaca Markets API (paper trading)
- **Charts**: TradingView Lightweight Charts v4
- **Responsive**: CSS breakpoints (768px, 480px)

---

## Setup (do this in order)

### 1. Supabase setup
1. Create a free project at https://supabase.com
2. Go to **SQL Editor** → paste contents of `supabase/schema.sql` → Run
3. Go to **Project Settings → API** → copy URL and anon key

### 2. Alpaca setup
1. Create a free account at https://alpaca.markets
2. Go to **Paper Trading → API Keys** → generate keys
3. Use paper keys for development (no real money)

### 3. Environment variables
```bash
cp .env.example .env
# Fill in your keys:
# VITE_SUPABASE_URL
# VITE_SUPABASE_ANON_KEY
# VITE_ALPACA_API_KEY
# VITE_ALPACA_API_SECRET
```

### 4. Run locally
```bash
npm install
npm run dev
# → http://localhost:5173
```

---

## Deploy to Vercel
```bash
# Add env vars in Vercel dashboard under Settings → Environment Variables
npm i -g vercel
vercel
```
Or: push to GitHub → vercel.com → Import → Deploy (add env vars in dashboard)

## Deploy to Netlify
```bash
npm run build
# Add env vars in Netlify: Site Settings → Environment Variables
```

---

## Project Structure
```
src/
├── main.jsx
├── App.jsx                     # Root: auth, routing, order logic
├── data/assets.js              # Asset config
├── lib/
│   ├── supabase.js             # Supabase client
│   ├── alpaca.js               # Alpaca API calls
│   └── db.js                   # DB operations (profiles, trades, holdings)
├── hooks/
│   ├── useAuth.js              # Supabase auth state
│   ├── usePrices.js            # Real-time Alpaca price polling
│   └── useToast.js             # Toast notifications
├── components/
│   ├── Sidebar.jsx             # Nav + mobile drawer
│   ├── Topbar.jsx              # Header + hamburger
│   ├── TradingViewChart.jsx    # Candlestick chart (Lightweight Charts)
│   ├── Toast.jsx
│   └── Skeleton.jsx
├── pages/
│   ├── AuthPage.jsx            # Sign in / Register (real Supabase auth)
│   ├── DashboardPage.jsx
│   ├── MarketsPage.jsx
│   ├── TradePage.jsx           # Real chart + order form
│   ├── PortfolioPage.jsx
│   └── HistoryPage.jsx
└── styles/
    ├── global.css              # Variables, reset
    ├── animations.css          # Keyframes
    ├── components.css          # All component styles
    └── responsive.css          # Mobile breakpoints (768px, 480px)
```

## Supabase Email Confirmation
By default Supabase requires email confirmation. To disable for testing:
Supabase Dashboard → Authentication → Providers → Email → disable "Confirm email"

## Going Live (real trading)
Change in `.env`:
```
VITE_ALPACA_BASE_URL=https://api.alpaca.markets
```
⚠️ This uses real money. Only do this with live Alpaca keys.
# Nexus-trad
# Nexus-trad
