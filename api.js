// ============================================================
// RailEase — API Integration Layer
// RapidAPI Indian Railway IRCTC integration + normalization
// ============================================================

const API = {
  // ── Internal: generic fetch to RapidAPI (direct client CORS) ──
  async _get(url) {
    const headers = {
      'x-rapidapi-key': CONFIG.RAPIDAPI_KEY,
      'x-rapidapi-host': CONFIG.RAPIDAPI_HOST,
      'x-rapidapi-api': 'rapid-api-database',
      'Content-Type': 'application/json'
    };

    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return { ok: true, data };
    } catch (err) {
      console.error('RapidAPI fetch failed:', err);
      return { ok: false, error: err.message || 'Network error' };
    }
  },

  // ── 1. Trains Between Stations ──────────────────────────────
  async trainsBetween(from, to, date) {
    // Check DB cache first to avoid rate limiting
    try {
      const cached = await DB.getTrainCache(from, to, date);
      if (cached && cached.length > 0) {
        console.log('Serving train search results from DB cache');
        return { ok: true, data: { Trains: cached } };
      }
    } catch (e) {
      console.warn('Error reading search cache, falling back to API:', e);
    }

    if (!CONFIG.RAPIDAPI_KEY || CONFIG.RAPIDAPI_KEY === 'YOUR_API_KEY_HERE') {
      return { ok: false, error: 'RapidAPI key not set' };
    }
    const cleanDate = String(date).replace(/-/g, '');
    const url = `${CONFIG.RAPIDAPI_BASE}/api/v3/trainBetweenStations?fromStationCode=${from}&toStationCode=${to}&dateOfJourney=${cleanDate}`;
    const res = await this._get(url);
    if (!res.ok) {
      // Best effort check for expired cache if the API returns 429 / offline
      try {
        const cached = await DB.getTrainCache(from, to, date);
        if (cached && cached.length > 0) {
          console.warn('API error, returning cached results as fallback');
          return { ok: true, data: { Trains: cached }, cachedFallback: true };
        }
      } catch (e) {}
      return res;
    }

    try {
      const trainList = res.data.data || [];
      const results = trainList.map(t => {
        const daysMap = { 'Mon':0, 'Tue':1, 'Wed':2, 'Thu':3, 'Fri':4, 'Sat':5, 'Sun':6 };
        let runsOnArr = ['N','N','N','N','N','N','N'];
        if (t.run_days) {
          t.run_days.forEach(d => {
            const idx = daysMap[d];
            if (idx !== undefined) runsOnArr[idx] = 'Y';
          });
        }
        const runsOn = runsOnArr.join('');

        return {
          TrainNo: t.train_number,
          TrainName: t.train_name,
          DepartureTime: t.from_std || '—',
          ArrivalTime: t.to_sta || '—',
          Duration: t.duration ? t.duration.replace(':', 'h ') + 'm' : '—',
          Distance: String(t.distance || '0'),
          AvailablClasses: t.class_type || ['SL','3A','2A','1A'],
          TrainRunsOn: runsOn,
          StationFrom: t.from || from,
          StationTo: t.to || to
        };
      });

      // Write results to database cache for future searches
      await DB.setTrainCache(from, to, date, results);

      return { ok: true, data: { Trains: results } };
    } catch (err) {
      console.error('Normalization error in trainsBetween:', err);
      return { ok: false, error: 'Failed to process search results format' };
    }
  },

  // ── 2. Live Train Status ────────────────────────────────────
  async liveStatus(trainNo, date) {
    if (!CONFIG.RAPIDAPI_KEY || CONFIG.RAPIDAPI_KEY === 'YOUR_API_KEY_HERE') {
      return { ok: false, error: 'RapidAPI key not set' };
    }
    
    // Compute startDay relative offset (1 = today, 2 = yesterday, 0 = tomorrow)
    let startDay = 1;
    try {
      const cleanJourneyDate = String(date).includes('-') ? date : `${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6,8)}`;
      const reqDate = new Date(cleanJourneyDate);
      const today = new Date();
      reqDate.setHours(0,0,0,0);
      today.setHours(0,0,0,0);
      const diffDays = Math.round((today - reqDate) / (1000 * 60 * 60 * 24));
      if (diffDays === 0) startDay = 1; // Today
      else if (diffDays === 1) startDay = 2; // Yesterday
      else if (diffDays === -1) startDay = 0; // Tomorrow
      else if (diffDays > 1) startDay = diffDays + 1; // E.g., 2 days ago = 3
    } catch (e) {
      console.warn('Error computing startDay:', e);
    }

    const url = `${CONFIG.RAPIDAPI_BASE}/api/v1/liveTrainStatus?trainNo=${trainNo}&startDay=${startDay}`;
    const res = await this._get(url);
    if (!res.ok) return res;

    try {
      const body = res.data.data;
      if (!body) {
        return { ok: false, error: 'No live status details returned by API' };
      }

      const prevStns = (body.previous_stations || []).map(s => ({
        StationName: s.station_name || '',
        StationCode: s.station_code || '',
        ArrivalTime: s.sta || '—',
        DepartureTime: s.std || '—',
        Distance: String(s.distance_from_source || '0'),
        Day: String(s.day || '1'),
        Platform: String(s.platform_number || '—'),
        ActualArrival: s.eta || '—',
        ActualDeparture: s.etd || '—',
        Status: 'departed'
      }));

      const upcStns = (body.upcoming_stations || [])
        .filter(s => s.station_code)
        .map(s => ({
          StationName: s.station_name || '',
          StationCode: s.station_code || '',
          ArrivalTime: s.sta || '—',
          DepartureTime: s.std || '—',
          Distance: String(s.distance_from_source || '0'),
          Day: String(s.day || '1'),
          Platform: String(s.platform_number || '—'),
          ActualArrival: s.eta || '—',
          ActualDeparture: s.etd || '—',
          Status: 'upcoming'
        }));

      const routeDetails = [...prevStns, ...upcStns];

      // Mark the current station
      const currentStationCode = body.current_station_code;
      if (currentStationCode) {
        let curFound = false;
        routeDetails.forEach(s => {
          if (s.StationCode === currentStationCode) {
            s.Status = 'current';
            curFound = true;
          }
        });
        if (!curFound && routeDetails.length > 0) {
          const lastDep = routeDetails.filter(s => s.Status === 'departed').pop();
          if (lastDep) lastDep.Status = 'current';
        }
      }

      const normalized = {
        TrainName: body.train_name || ('TRAIN ' + trainNo),
        TrainNumber: trainNo,
        StartingStation: body.source || '',
        TerminatingStation: body.destination || '',
        CurrentStation: currentStationCode || body.current_station_name || '',
        Delay: body.delay || 0,
        TrainRouteDetails: routeDetails
      };

      return { ok: true, data: normalized };
    } catch (err) {
      console.error('Normalization error in liveStatus:', err);
      return { ok: false, error: 'Failed to process live status data format' };
    }
  },

  // ── 3. Train Fare ───────────────────────────────────────────
  async fare(trainNo, from, to, quota = 'GN') {
    const baseFares = { SL: 450, '3A': 1200, '2A': 1800, '1A': 3200, CC: 800, '2S': 250 };
    const classes = ['SL', '3A', '2A', '1A', 'CC', '2S'];
    const fares = classes.map(c => ({
      ClassType: c,
      Fare: String(baseFares[c] || 500)
    }));
    return { ok: true, data: { Fares: fares } };
  },

  // ── 4. PNR Status ───────────────────────────────────────────
  async pnr(pnrNumber) {
    return { ok: false, error: 'Live PNR check not supported by API. Using database fallback.' };
  },

  // ── 5. Train Route / Schedule ───────────────────────────────
  async route(trainNo) {
    if (!CONFIG.RAPIDAPI_KEY || CONFIG.RAPIDAPI_KEY === 'YOUR_API_KEY_HERE') {
      return { ok: false, error: 'RapidAPI key not set' };
    }
    const url = `${CONFIG.RAPIDAPI_BASE}/api/v1/getTrainSchedule?trainNo=${trainNo}`;
    const res = await this._get(url);
    if (!res.ok) return res;

    try {
      const body = res.data.data;
      if (!body || !body.route) {
        return { ok: false, error: 'Train schedule not found' };
      }

      const minsToTime = (mins) => {
        if (mins === undefined || mins === null || mins === '--' || isNaN(mins)) return '—';
        const m = parseInt(mins);
        if (m < 0) return '—';
        const h = Math.floor(m / 60) % 24;
        const minsRemaining = m % 60;
        return `${String(h).padStart(2, '0')}:${String(minsRemaining).padStart(2, '0')}`;
      };

      const haltStops = (body.route || []).filter(s => s.stop === true);

      const routeDetails = haltStops.map(s => ({
        StationName: s.station_name || '',
        StationCode: s.station_code || '',
        ArrivalTime: s.sta !== undefined ? minsToTime(s.sta) : '—',
        DepartureTime: s.std_min !== undefined ? minsToTime(s.std_min) : '—',
        Distance: String(Math.round(parseFloat(s.distance_from_source || '0'))),
        Day: String(s.day || '1'),
        Platform: String(s.platform_number || '—')
      }));

      let runsOn = '1111111';
      if (body.runDays) {
        const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        runsOn = days.map(d => body.runDays[d] ? '1' : '0').join('');
      }

      const normalized = {
        TrainName: body.trainName || ('TRAIN ' + trainNo),
        TrainNumber: trainNo,
        TrainRunsOn: runsOn,
        TrainRouteDetails: routeDetails
      };

      return { ok: true, data: normalized };
    } catch (err) {
      console.error('Normalization error in route:', err);
      return { ok: false, error: 'Failed to process train schedule data format' };
    }
  },

  // ── 6. Live Station Status ──────────────────────────────────
  async station(stationCode, hours = 2) {
    return { ok: false, error: 'Live station status not supported by API.' };
  },
};

// ── Supabase Client ─────────────────────────────────────────
// Loaded lazily to avoid breaking pages before credentials set
const DB = {
  _client: null,

  _init() {
    if (this._client) return this._client;
    if (!window.supabase) { console.warn('Supabase SDK not loaded'); return null; }
    if (CONFIG.SUPABASE_URL === 'YOUR_SUPABASE_URL') {
      console.warn('Supabase not configured. DB features disabled.');
      return null;
    }
    this._client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
    return this._client;
  },

  get() { return this._init(); },

  // ── Auth ────────────────────────────────────────────────────
  async signUp(email, password, meta) {
    const c = this.get(); if (!c) return { error: 'DB not configured' };
    const { data, error } = await c.auth.signUp({ email, password, options: { data: meta } });
    if (!error && data?.user) {
      await c.from('users').insert({
        id: data.user.id, email,
        name: meta.name, phone: meta.phone, dob: meta.dob
      });
    }
    return { data, error };
  },

  async signIn(email, password) {
    const c = this.get(); if (!c) return { error: 'DB not configured' };
    return c.auth.signInWithPassword({ email, password });
  },

  async signOut() {
    const c = this.get(); if (!c) return;
    return c.auth.signOut();
  },

  async getUser() {
    const c = this.get(); if (!c) return null;
    const { data } = await c.auth.getUser();
    return data?.user || null;
  },

  // ── Bookings ────────────────────────────────────────────────
  async saveBooking(booking) {
    const c = this.get(); if (!c) return { error: 'DB not configured' };
    return c.from('bookings').insert(booking).select().single();
  },

  async savePassengers(passengers) {
    const c = this.get(); if (!c) return { error: 'DB not configured' };
    return c.from('passengers').insert(passengers);
  },

  async savePayment(payment) {
    const c = this.get(); if (!c) return { error: 'DB not configured' };
    return c.from('payments').insert(payment).select().single();
  },

  async getUserBookings(userId) {
    const c = this.get(); if (!c) return { data: [], error: 'DB not configured' };
    return c.from('bookings')
      .select('*, passengers(*), payments(*)')
      .eq('user_id', userId)
      .order('booked_at', { ascending: false });
  },

  async getBookingByPNR(pnr) {
    const c = this.get(); if (!c) return { data: null };
    const { data } = await c.from('bookings')
      .select('*, passengers(*), payments(*)')
      .eq('pnr', pnr).single();
    return { data };
  },

  async cancelBooking(bookingId) {
    const c = this.get(); if (!c) return { error: 'DB not configured' };
    return c.from('bookings').update({ status: 'CANCELLED' }).eq('id', bookingId);
  },

  // ── Admin ───────────────────────────────────────────────────
  async getAllBookings() {
    const c = this.get(); if (!c) return { data: [] };
    return c.from('bookings').select('*, passengers(*), payments(*)')
      .order('booked_at', { ascending: false });
  },

  async getStats() {
    const c = this.get(); if (!c) return null;
    const today = new Date().toISOString().split('T')[0];
    const [b, u, rev] = await Promise.all([
      c.from('bookings').select('id', { count: 'exact', head: true }).gte('booked_at', today),
      c.from('users').select('id', { count: 'exact', head: true }),
      c.from('payments').select('amount').eq('status', 'SUCCESS'),
    ]);
    return {
      todayBookings: b.count || 0,
      totalUsers:    u.count || 0,
      totalRevenue:  (rev.data || []).reduce((s, r) => s + (r.amount || 0), 0),
    };
  },

  // ── Train Search Cache ──────────────────────────────────────
  async getTrainCache(from, to, date) {
    const c = this.get(); if (!c) return null;
    try {
      const { data } = await c.from('train_cache')
        .select('results')
        .eq('from_stn', from.toUpperCase())
        .eq('to_stn', to.toUpperCase())
        .eq('date', String(date))
        .maybeSingle();
      return data?.results || null;
    } catch (e) {
      console.warn('Failed to fetch train search cache:', e);
      return null;
    }
  },

  async setTrainCache(from, to, date, results) {
    const c = this.get(); if (!c) return;
    try {
      await c.from('train_cache').upsert({
        from_stn: from.toUpperCase(),
        to_stn: to.toUpperCase(),
        date: String(date),
        results: results,
        created_at: new Date().toISOString()
      }, { onConflict: 'from_stn,to_stn,date' });
    } catch (e) {
      console.warn('Failed to write train search cache:', e);
    }
  },
};

// ── Helpers ─────────────────────────────────────────────────
const Helpers = {
  // Format date to yyyymmdd for API
  dateToApi(dateStr) {
    // dateStr: yyyy-mm-dd  →  yyyymmdd
    return dateStr.replace(/-/g, '');
  },

  // Format date for display
  displayDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  },

  // Generate a 10-digit PNR
  generatePNR() {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
  },

  // Format INR currency
  inr(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0 });
  },

  // Duration from two HH:MM strings
  duration(dep, arr) {
    const [dh, dm] = dep.split(':').map(Number);
    const [ah, am] = arr.split(':').map(Number);
    let mins = (ah * 60 + am) - (dh * 60 + dm);
    if (mins < 0) mins += 24 * 60;
    const h = Math.floor(mins / 60), m = mins % 60;
    return `${h}h ${m}m`;
  },

  // Today's date as yyyy-mm-dd
  today() {
    return new Date().toISOString().split('T')[0];
  },

  // Get URL param
  param(name) {
    return new URLSearchParams(window.location.search).get(name);
  },

  // Availability color class
  availClass(avail) {
    if (!avail || avail === 'NA') return 'avail-na';
    const s = String(avail).toUpperCase();
    if (s.startsWith('AVAIL') || /^\d+$/.test(s) && parseInt(s) > 0) return 'avail-green';
    if (s.startsWith('WL') || s.startsWith('PQWL')) return 'avail-red';
    if (s.startsWith('RAC')) return 'avail-yellow';
    return 'avail-na';
  },

  // Sample / fallback train data for when API key not set
  sampleTrains(from, to) {
    return [
      { TrainNo:'12628', TrainName:'KARNATAKA EXP',   DepartureTime:'21:30', ArrivalTime:'05:15', Duration:'31h 45m', Distance:'2444 km', AvailablClasses:['SL','3A','2A','1A'] },
      { TrainNo:'22692', TrainName:'RAJDHANI EXP',    DepartureTime:'20:00', ArrivalTime:'08:00', Duration:'36h 0m',  Distance:'3100 km', AvailablClasses:['3A','2A','1A'] },
      { TrainNo:'12649', TrainName:'SAMPARK KRANTI',  DepartureTime:'06:05', ArrivalTime:'11:50', Duration:'29h 45m', Distance:'2444 km', AvailablClasses:['SL','3A','2A'] },
      { TrainNo:'12026', TrainName:'SHATABDI EXP',    DepartureTime:'06:00', ArrivalTime:'11:00', Duration:'5h 0m',   Distance:'350 km',  AvailablClasses:['CC','EC'] },
      { TrainNo:'16591', TrainName:'HAMPI EXP',       DepartureTime:'22:00', ArrivalTime:'06:30', Duration:'32h 30m', Distance:'1400 km', AvailablClasses:['SL','3A','2A'] },
    ];
  },
};
