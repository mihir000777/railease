// ============================================================
// RailEase — config.example.js
// !! TEMPLATE FILE — safe to commit to git !!
// !! Copy this to config.js and fill in your real keys !!
// ============================================================
//
// HOW TO GET YOUR KEYS:
// ─────────────────────────────────────────────────────────────
//
// 1. INDIAN RAIL API KEY (RapidAPI)
//    → Go to: https://rapidapi.com/IRCTCAPI/api/indian-railway-irctc
//    → Subscribe to the API (Free tier provides 500 requests/month)
//    → Copy your "x-rapidapi-key" from the header code snippets
//    → Paste it as RAPIDAPI_KEY below
//
// 2. SUPABASE URL + ANON KEY
//    → Go to: https://supabase.com/
//    → Click "Start your project" → Sign up free
//    → Create new project (name it "railease", pick any region)
//    → Wait ~2 min for project to spin up
//    → Go to: Settings (⚙️) → API
//    → Copy "Project URL"  → paste as SUPABASE_URL
//    → Copy "anon public"  → paste as SUPABASE_KEY
//    → Then run supabase-schema.sql in SQL Editor
//
// ─────────────────────────────────────────────────────────────

const CONFIG = {
  // ── Indian Rail API (RapidAPI) ──────────────────────────────
  RAPIDAPI_KEY:  'YOUR_RAPIDAPI_KEY_HERE',
  RAPIDAPI_HOST: 'irctc1.p.rapidapi.com',
  RAPIDAPI_BASE: 'https://irctc1.p.rapidapi.com',

  // ── Supabase ────────────────────────────────────────────────
  SUPABASE_URL:  'YOUR_SUPABASE_URL',
  SUPABASE_KEY:  'YOUR_SUPABASE_ANON_KEY',

  // ── App ─────────────────────────────────────────────────────
  APP_NAME:    'RailEase',
  VERSION:     '1.0.0',
  COLLEGE:     'BMS Institute of Technology & Management',
  COURSE:      'BCS456F — Introduction to Java',
  LIVE_REFRESH_MS: 60000,

  POPULAR_ROUTES: [
    { from: 'NDLS', to: 'SBC',  label: 'Delhi → Bengaluru' },
    { from: 'NDLS', to: 'MMCT', label: 'Delhi → Mumbai' },
    { from: 'MAS',  to: 'NDLS', label: 'Chennai → Delhi' },
    { from: 'HWH',  to: 'NDLS', label: 'Kolkata → Delhi' },
    { from: 'PUNE', to: 'MMCT', label: 'Pune → Mumbai' },
    { from: 'SBC',  to: 'MAS',  label: 'Bengaluru → Chennai' },
  ],

  QUOTAS: [
    { code: 'GN', label: 'General (GN)' },
    { code: 'TQ', label: 'Tatkal (TQ)' },
    { code: 'LD', label: 'Ladies (LD)' },
    { code: 'PT', label: 'Premium Tatkal (PT)' },
  ],

  CLASSES: [
    { code: 'SL', label: 'Sleeper (SL)',    icon: '🛏️' },
    { code: '3A', label: 'AC 3-Tier (3A)',  icon: '❄️' },
    { code: '2A', label: 'AC 2-Tier (2A)',  icon: '❄️❄️' },
    { code: '1A', label: 'AC First (1A)',   icon: '👑' },
    { code: 'CC', label: 'Chair Car (CC)',  icon: '💺' },
    { code: '2S', label: 'Second Sitting', icon: '🪑' },
  ],
};
