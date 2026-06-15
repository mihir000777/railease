-- ============================================================
-- RailEase — Supabase PostgreSQL Schema
-- BCS456F | Introduction to Java | BMSIT&M Bengaluru
-- ============================================================
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── Extensions ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Users (extended profile beyond Supabase auth) ───────────
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text        not null,
  email       text        not null unique,
  phone       text,
  dob         date,
  role        text        not null default 'user' check (role in ('user','admin')),
  created_at  timestamptz not null default now()
);

-- ── Bookings ─────────────────────────────────────────────────
create table if not exists public.bookings (
  id            uuid        primary key default uuid_generate_v4(),
  user_id       uuid        references public.users(id) on delete set null,
  pnr           text        not null unique,
  train_no      text        not null,
  train_name    text,
  journey_date  date        not null,
  from_stn      text        not null,
  to_stn        text        not null,
  class         text        not null,
  quota         text        not null default 'GN',
  status        text        not null default 'CONFIRMED'
                            check (status in ('CONFIRMED','CANCELLED','WAITLIST','RAC')),
  total_fare    numeric(10,2) not null default 0,
  booked_at     timestamptz not null default now()
);

-- ── Passengers ───────────────────────────────────────────────
create table if not exists public.passengers (
  id          uuid  primary key default uuid_generate_v4(),
  booking_id  uuid  references public.bookings(id) on delete cascade,
  name        text  not null,
  age         int   not null check (age between 1 and 120),
  gender      text  check (gender in ('Male','Female','Other')),
  berth_pref  text,
  seat_no     text,
  status      text  not null default 'CNF'
              check (status in ('CNF','RAC','WL','CAN')),
  id_type     text,
  id_no       text,
  created_at  timestamptz not null default now()
);

-- ── Payments ─────────────────────────────────────────────────
create table if not exists public.payments (
  id              uuid    primary key default uuid_generate_v4(),
  booking_id      uuid    references public.bookings(id) on delete cascade,
  amount          numeric(10,2) not null,
  method          text    not null check (method in ('UPI','CARD','NETBANKING','WALLET')),
  transaction_id  text    unique,
  status          text    not null default 'SUCCESS'
                  check (status in ('SUCCESS','FAILED','PENDING','REFUNDED')),
  paid_at         timestamptz not null default now()
);

-- ── Row Level Security ───────────────────────────────────────
alter table public.users      enable row level security;
alter table public.bookings   enable row level security;
alter table public.passengers enable row level security;
alter table public.payments   enable row level security;

-- Users: can read/update own profile
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Bookings: user owns their bookings
create policy "Users can view own bookings"
  on public.bookings for select
  using (auth.uid() = user_id);

create policy "Users can insert own bookings"
  on public.bookings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own bookings"
  on public.bookings for update
  using (auth.uid() = user_id);

-- Passengers: accessible through booking ownership
create policy "Users can view own passengers"
  on public.passengers for select
  using (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

create policy "Users can insert passengers for own bookings"
  on public.passengers for insert
  with check (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

-- Payments: user can view own payments
create policy "Users can view own payments"
  on public.payments for select
  using (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

create policy "Users can insert payments for own bookings"
  on public.payments for insert
  with check (
    booking_id in (
      select id from public.bookings where user_id = auth.uid()
    )
  );

-- Admin: service role bypasses RLS (set in Supabase dashboard)

-- ── Indexes ──────────────────────────────────────────────────
create index if not exists idx_bookings_user_id    on public.bookings(user_id);
create index if not exists idx_bookings_pnr        on public.bookings(pnr);
create index if not exists idx_bookings_date       on public.bookings(journey_date);
create index if not exists idx_passengers_booking  on public.passengers(booking_id);
create index if not exists idx_payments_booking    on public.payments(booking_id);

-- ── Sample data (optional, for testing) ─────────────────────
-- Uncomment to insert demo data after setting up auth users:
/*
insert into public.bookings (user_id, pnr, train_no, train_name, journey_date, from_stn, to_stn, class, quota, status, total_fare)
values
  (auth.uid(), '4521036789', '12628', 'KARNATAKA EXPRESS', current_date + 5, 'NDLS', 'SBC', 'SL', 'GN', 'CONFIRMED', 1230.00),
  (auth.uid(), '6234018956', '22692', 'RAJDHANI EXPRESS',  current_date - 10,'SBC',  'NDLS','2A', 'GN', 'CONFIRMED', 3800.00);
*/

-- ============================================================
-- Setup complete. 
-- Next steps:
--   1. Copy SUPABASE_URL and SUPABASE_ANON_KEY from
--      Supabase Dashboard → Settings → API
--   2. Paste into config.js
--   3. Enable Email auth in Authentication → Providers
-- ============================================================
