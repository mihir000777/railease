# 🚄 RailEase — Indian Railway Reservation System

> **BCS456F — Introduction to Java** | BMS Institute of Technology & Management, Bengaluru  
> **Student:** Nandi R | **USN:** 1BY24CB025

A complete railway reservation web application with live Indian Railways data integration.

---

## 🌐 Live Demo
<!-- Paste your Vercel URL here after deployment -->
**→ https://railease.vercel.app**

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 **Train Search** | Real-time trains between stations via indianrailapi.com |
| 📡 **Live Status** | Current station, delay, full route with auto-refresh |
| 🎫 **PNR Status** | Live PNR lookup with passenger-wise status |
| 📅 **Schedules** | Complete route with timings for any train |
| 💺 **Seat Selection** | Visual coach layout with color-coded berths |
| 💳 **Booking Flow** | Passengers → Payment → Printable Ticket |
| 📊 **Admin Dashboard** | Stats, Chart.js charts, bookings table |
| 🔐 **Auth** | Supabase login/register with session management |

---

## 🚀 Quick Start (Local)

```bash
# Clone / open the folder
cd railease

# Copy the config template
copy config.example.js config.js

# Edit config.js — add your API keys (see below)

# Start local server
python -m http.server 5500

# Open in browser
# → http://localhost:5500
```

> **Without API keys** the app runs in demo mode with sample data. Everything still works!

---

## 🔑 Getting Your API Keys

### 1. Indian Rail API (Free)
1. Go to **https://indianrailapi.com/**
2. Register a free account
3. Dashboard → **My API Keys** → copy your key
4. Paste into `config.js` → `RAIL_API_KEY`

### 2. Supabase (Free Database)
1. Go to **https://supabase.com/** → **Start your project**
2. Create new project → name it `railease`
3. Wait ~2 min for it to spin up
4. Go to **Settings ⚙️ → API**
5. Copy **Project URL** → paste as `SUPABASE_URL`
6. Copy **anon public** key → paste as `SUPABASE_KEY`
7. Go to **SQL Editor** → paste the contents of `supabase-schema.sql` → Run

---

## 📁 Project Structure

```
railease/
├── index.html          # Home — hero, search, popular routes
├── search.html         # Train search results (live API)
├── live-status.html    # Live train tracker (auto-refresh)
├── schedule.html       # Train route & schedule
├── seats.html          # Visual seat selector
├── passenger.html      # Passenger details form
├── payment.html        # Payment + success screen
├── ticket.html         # Printable IRCTC-style ticket
├── pnr.html            # PNR status checker
├── bookings.html       # My bookings (Supabase)
├── auth.html           # Login / Register
├── admin.html          # Admin dashboard + charts
├── styles.css          # Complete design system
├── config.js           # ← YOUR API KEYS (git-ignored)
├── config.example.js   # Template (safe to commit)
├── api.js              # All 6 API endpoints
├── ui.js               # Toast, modal, skeleton, etc.
├── auth.js             # Auth logic
├── booking.js          # Booking flow state machine
├── app.js              # Page-specific logic & router
├── vercel.json         # Vercel deployment config
└── supabase-schema.sql # Database schema
```

---

## 🌍 Deploy to Vercel

```bash
# Install Vercel CLI once
npm i -g vercel

# Login
vercel login

# Deploy (from project folder)
vercel --prod
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Live Data | indianrailapi.com (6 endpoints) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Charts | Chart.js |
| Hosting | Vercel |
| Course | BCS456F — Introduction to Java, BMSIT&M |

---

## 🔌 API Endpoints Used

| Endpoint | Purpose |
|---|---|
| `TrainBetweenStation` | Search trains between stations |
| `livetrainstatus` | Real-time running status |
| `TrainFare` | Actual IRCTC fare calculation |
| `PNRStatus` | Live PNR status check |
| `trainroute` | Complete train schedule |
| `livestation` | Arrivals/departures at a station |

---

## 🖥️ Demo Credentials

| Role | Email | Password |
|---|---|---|
| User | `user@railease.in` | `password123` |
| Admin | `admin@railease.in` | `admin123` |

---

*Built with ❤️ for BCS456F — Introduction to Java | BMSIT&M Bengaluru*
