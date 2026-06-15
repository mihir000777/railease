// ============================================================
// RailEase — app.js
// Page-specific initialisation functions
// ============================================================

// ─── Shared nav markup (injected by each page) ───────────────
function getNavHTML(active = '') {
  const user = Auth.getUser();
  const isLoggedIn = Auth.isLoggedIn();
  const showUserMenu = isLoggedIn && user;
  
  const links = [
    { href:'index.html',       label:'Home',       nav:'home'     },
    { href:'search.html',      label:'Trains',     nav:'search'   },
    { href:'live-status.html', label:'Live Status',nav:'live'     },
    { href:'pnr.html',         label:'PNR Status', nav:'pnr'      },
    { href:'bookings.html',    label:'My Bookings',nav:'bookings' },
  ];
  return `
  <nav class="navbar">
    <div class="nav-inner">
      <a href="index.html" class="nav-logo">
        <span class="logo-icon">🚄</span>Rail<span>Ease</span>
      </a>
      <div class="nav-links">
        ${links.map(l=>`<a href="${l.href}" class="nav-link${active===l.nav?' active':''}" data-nav="${l.nav}">${l.label}</a>`).join('')}
      </div>
      <div class="nav-right">
        ${showUserMenu
          ? `<div class="nav-user-menu" id="nav-user-menu">
               <div class="nav-avatar">${user.name[0].toUpperCase()}</div>
               <span class="text-sm fw-600" style="color:#fff" id="nav-user-name">${user.name.split(' ')[0]}</span>
               <button class="btn btn-ghost-white btn-sm" id="nav-logout-btn">Logout</button>
             </div>`
          : `<a href="auth.html" class="btn btn-ghost-white btn-sm" id="nav-login-btn">Login</a>`
        }
        <button class="hamburger" id="hamburger-btn" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </nav>
  <div class="mobile-nav-drawer" id="mobile-drawer">
    <div class="drawer-overlay" id="drawer-overlay"></div>
    <div class="drawer-panel">
      <button class="drawer-close" id="drawer-close">×</button>
      <a href="index.html" class="nav-logo" style="justify-content:flex-start">
        <span class="logo-icon">🚄</span>Rail<span style="color:var(--accent)">Ease</span>
      </a>
      <div class="drawer-links">
        ${links.map(l=>`<a href="${l.href}" class="drawer-link">${l.label}</a>`).join('')}
        ${showUserMenu
          ? `<a href="#" class="drawer-link" id="drawer-logout">Logout</a>`
          : `<a href="auth.html" class="drawer-link">Login / Register</a>`
        }
      </div>
    </div>
  </div>
  <nav class="bottom-nav" aria-label="Mobile navigation">
    <a href="index.html"       class="bottom-nav-item${active==='home'   ?' active':''}" data-nav="home"><span class="bn-icon">🏠</span>Home</a>
    <a href="search.html"      class="bottom-nav-item${active==='search' ?' active':''}" data-nav="search"><span class="bn-icon">🔍</span>Search</a>
    <a href="pnr.html"         class="bottom-nav-item${active==='pnr'    ?' active':''}" data-nav="pnr"><span class="bn-icon">🎫</span>PNR</a>
    <a href="bookings.html"    class="bottom-nav-item${active==='bookings'?' active':''}" data-nav="bookings"><span class="bn-icon">📋</span>Bookings</a>
    <a href="${showUserMenu?'#':'auth.html'}" class="bottom-nav-item${active==='profile'?' active':''}" id="bn-profile" data-nav="profile"><span class="bn-icon">👤</span>${showUserMenu?user.name.split(' ')[0]:'Login'}</a>
  </nav>`;
}

function initHamburger() {
  const btn   = document.getElementById('hamburger-btn');
  const drawer= document.getElementById('mobile-drawer');
  const close = document.getElementById('drawer-close');
  const overlay=document.getElementById('drawer-overlay');
  const logout = document.getElementById('nav-logout-btn') || document.getElementById('drawer-logout');
  if (btn)    btn.onclick    = () => drawer.classList.add('open');
  if (close)  close.onclick  = () => drawer.classList.remove('open');
  if (overlay)overlay.onclick= () => drawer.classList.remove('open');
  if (logout) logout.onclick = (e) => { e.preventDefault(); Auth.logout(); };
  const bnProfile = document.getElementById('bn-profile');
  if (bnProfile && Auth.isLoggedIn()) {
    bnProfile.addEventListener('click', e => {
      e.preventDefault();
      UI.modal({ title:'Account', body: `<p>Logged in as <b>${Auth.getUser()?.name}</b></p><p style="margin-top:.5rem">Email: ${Auth.getUser()?.email}</p>`,
        confirmText:'Go to Bookings', cancelText:'Close',
        onConfirm: () => window.location.href='bookings.html' });
    });
  }
}

// ═══════════════════════════════════════════════════════════════
// HOME PAGE
// ═══════════════════════════════════════════════════════════════
function initHome() {
  // Populate popular routes
  const popularEl = document.getElementById('popular-routes');
  if (popularEl) {
    popularEl.innerHTML = CONFIG.POPULAR_ROUTES.map(r =>
      `<button class="route-pill" data-from="${r.from}" data-to="${r.to}">
        🚂 ${r.label}
      </button>`
    ).join('');
    popularEl.querySelectorAll('.route-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('from-station').value = btn.dataset.from;
        document.getElementById('to-station').value   = btn.dataset.to;
        document.getElementById('journey-date').value = Helpers.today();
      });
    });
  }

  // Set today as default date
  const dateEl = document.getElementById('journey-date');
  if (dateEl) {
    dateEl.value = Helpers.today();
    dateEl.min   = Helpers.today();
  }

  // Initialize Station Autocomplete
  const fStationEl = document.getElementById('from-station');
  const tStationEl = document.getElementById('to-station');
  if (fStationEl) UI.initStationAutocomplete(fStationEl);
  if (tStationEl) UI.initStationAutocomplete(tStationEl);

  // Swap button
  document.getElementById('swap-btn')?.addEventListener('click', () => {
    const f = document.getElementById('from-station');
    const t = document.getElementById('to-station');
    if (f && t) [f.value, t.value] = [t.value, f.value];
  });

  const parseStationCode = val => val ? val.split(' - ')[0].trim().toUpperCase() : '';

  // Search form submit
  document.getElementById('search-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const from  = parseStationCode(document.getElementById('from-station').value);
    const to    = parseStationCode(document.getElementById('to-station').value);
    const date  = document.getElementById('journey-date').value;
    const cls   = document.getElementById('travel-class').value;
    const quota = document.getElementById('travel-quota').value;
    if (!from || !to || !date) { UI.toast('Please fill all fields', 'warning'); return; }
    if (from === to) { UI.toast('From and To stations cannot be same', 'error'); return; }
    window.location.href = `search.html?from=${from}&to=${to}&date=${date}&class=${cls}&quota=${quota}`;
  });
}

// ═══════════════════════════════════════════════════════════════
// SEARCH RESULTS PAGE
// ═══════════════════════════════════════════════════════════════
async function initSearch() {
  const from  = Helpers.param('from')  || '';
  const to    = Helpers.param('to')    || '';
  const date  = Helpers.param('date')  || Helpers.today();
  const cls   = Helpers.param('class') || 'SL';
  const quota = Helpers.param('quota') || 'GN';

  // Populate header & form
  document.getElementById('sr-from')?.setTextContent && document.getElementById('sr-from')?.setAttribute('value', from);
  const headerEl = document.getElementById('search-header');
  if (headerEl) headerEl.textContent = `${from} → ${to}`;
  const dateEl = document.getElementById('search-date-label');
  if (dateEl) dateEl.textContent = Helpers.displayDate(date);

  // Pre-fill form
  document.getElementById('s-from')  && (document.getElementById('s-from').value  = from);
  document.getElementById('s-to')    && (document.getElementById('s-to').value    = to);
  document.getElementById('s-date')  && (document.getElementById('s-date').value  = date);
  document.getElementById('s-class') && (document.getElementById('s-class').value = cls);
  document.getElementById('s-quota') && (document.getElementById('s-quota').value = quota);
  document.getElementById('s-date')  && (document.getElementById('s-date').min    = Helpers.today());

  // Initialize Station Autocomplete for Inline Search
  const sfEl = document.getElementById('s-from');
  const stEl = document.getElementById('s-to');
  if (sfEl) UI.initStationAutocomplete(sfEl);
  if (stEl) UI.initStationAutocomplete(stEl);

  // Swap
  document.getElementById('s-swap')?.addEventListener('click', () => {
    const f = document.getElementById('s-from'), t = document.getElementById('s-to');
    if (f && t) [f.value, t.value] = [t.value, f.value];
  });

  const parseStationCode = val => val ? val.split(' - ')[0].trim().toUpperCase() : '';

  // Re-search
  document.getElementById('search-form-inline')?.addEventListener('submit', e => {
    e.preventDefault();
    const nf = parseStationCode(document.getElementById('s-from').value);
    const nt = parseStationCode(document.getElementById('s-to').value);
    const nd = document.getElementById('s-date').value;
    const nc = document.getElementById('s-class').value;
    const nq = document.getElementById('s-quota').value;
    window.location.href = `search.html?from=${nf}&to=${nt}&date=${nd}&class=${nc}&quota=${nq}`;
  });

  if (!from || !to) { UI.emptyState('results-container', { icon:'🔍', title:'Enter station codes', message:'Use the form above to search for trains.' }); return; }

  // Fetch
  UI.showSkeleton('results-container', 4);
  const apiDate = Helpers.dateToApi(date);
  const res = await API.trainsBetween(from, to, apiDate);
  let trains = [];

  if (res.ok && res.data?.Trains?.length) {
    trains = res.data.Trains;
  } else {
    if (CONFIG.RAIL_API_KEY === 'YOUR_API_KEY_HERE') {
      UI.toast('Using sample data — add your API key in config.js', 'info', 6000);
    } else {
      UI.toast(res.error || 'API unavailable, showing sample data', 'warning');
    }
    trains = Helpers.sampleTrains(from, to);
  }

  const countEl = document.getElementById('results-count');
  if (countEl) countEl.textContent = `${trains.length} train${trains.length !== 1 ? 's' : ''} found`;

  renderTrains(trains, from, to, date, cls, quota);

  // Filters
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const sort = chip.dataset.sort;
      let sorted = [...trains];
      if (sort === 'dep')  sorted.sort((a,b) => a.DepartureTime?.localeCompare(b.DepartureTime));
      if (sort === 'dur')  sorted.sort((a,b) => a.Duration?.localeCompare(b.Duration));
      if (sort === 'arr')  sorted.sort((a,b) => a.ArrivalTime?.localeCompare(b.ArrivalTime));
      renderTrains(sorted, from, to, date, cls, quota);
    });
  });
}

function renderTrains(trains, from, to, date, selectedCls, quota) {
  const container = document.getElementById('results-container');
  if (!container) return;
  if (!trains.length) { UI.emptyState('results-container', { icon:'🚫', title:'No trains found', message:'Try different dates or stations.' }); return; }

  container.innerHTML = trains.map(t => {
    const classes = t.AvailablClasses || t.AvailableClasses || ['SL','3A','2A'];
    const classChips = classes.map(c =>
      `<div class="class-chip${c===selectedCls?' selected':''}" data-class="${c}" title="Class ${c}">
        <span class="cc-name">${c}</span>
        <span class="cc-avail">${UI.availBadge('AVAIL')}</span>
      </div>`
    ).join('');

    return `
    <div class="train-card" data-train-no="${t.TrainNo}">
      <div class="train-card-top">
        <div class="train-name-badge">
          <span class="train-no">${t.TrainNo}</span>
          <span class="train-name">${t.TrainName || 'Express'}</span>
        </div>
        ${UI.badge('RUNS ' + (t.TrainRunsOn || 'Daily'))}
      </div>
      <div class="train-times">
        <div class="time-point">
          <div class="time">${t.DepartureTime || '—'}</div>
          <div class="stn">${from}</div>
        </div>
        <div class="time-middle">
          <span class="time-arrow">
            ── ${t.Duration || '—'} ──▶
            <span class="duration-label">${t.Distance ? t.Distance + ' km' : ''}</span>
          </span>
        </div>
        <div class="time-point" style="text-align:right">
          <div class="time">${t.ArrivalTime || '—'}</div>
          <div class="stn">${to}</div>
        </div>
      </div>
      <div class="classes-row">${classChips}</div>
      <div class="train-card-footer">
        <div class="flex gap-1 flex-wrap">
          <a href="schedule.html?train=${t.TrainNo}" class="btn btn-ghost btn-sm">📅 Schedule</a>
          <a href="live-status.html?train=${t.TrainNo}&date=${date}" class="btn btn-ghost btn-sm">📡 Live</a>
        </div>
        <button class="btn btn-accent btn-sm book-btn"
          data-train='${JSON.stringify({TrainNo:t.TrainNo,TrainName:t.TrainName})}'>
          Book Now →
        </button>
      </div>
    </div>`;
  }).join('');

  // Book buttons
  container.querySelectorAll('.book-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const train = JSON.parse(btn.dataset.train);
      const cls   = btn.closest('.train-card').querySelector('.class-chip.selected')?.dataset.class || selectedCls;
      Booking.start(train, from, to, date, cls, quota);
    });
  });

  // Class chip selection
  container.querySelectorAll('.class-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chip.closest('.classes-row').querySelectorAll('.class-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// LIVE STATUS PAGE
// ═══════════════════════════════════════════════════════════════
let liveRefreshTimer = null;

async function initLiveStatus() {
  const trainNo = Helpers.param('train') || '';
  const date    = Helpers.param('date')  || Helpers.today();

  if (document.getElementById('ls-train')) document.getElementById('ls-train').value = trainNo;
  if (document.getElementById('ls-date'))  { document.getElementById('ls-date').value = date; document.getElementById('ls-date').max = Helpers.today(); }

  if (trainNo) await fetchLiveStatus(trainNo, date);

  document.getElementById('ls-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const tn = document.getElementById('ls-train').value.trim();
    const dt = document.getElementById('ls-date').value;
    if (!tn) { UI.toast('Enter train number', 'warning'); return; }
    window.history.pushState({}, '', `?train=${tn}&date=${dt}`);
    await fetchLiveStatus(tn, dt);
  });

  // Auto refresh toggle
  document.getElementById('auto-refresh-toggle')?.addEventListener('change', e => {
    if (e.target.checked) {
      const tn = Helpers.param('train') || document.getElementById('ls-train')?.value;
      const dt = Helpers.param('date')  || document.getElementById('ls-date')?.value;
      if (tn) {
        liveRefreshTimer = setInterval(() => fetchLiveStatus(tn, dt, true), CONFIG.LIVE_REFRESH_MS);
        UI.toast('Auto-refresh every 60s enabled', 'info');
      }
    } else {
      clearInterval(liveRefreshTimer);
    }
  });

  // Share
  document.getElementById('share-btn')?.addEventListener('click', () => {
    navigator.clipboard.writeText(window.location.href);
    UI.toast('Link copied!', 'success');
  });
}

async function fetchLiveStatus(trainNo, date, silent = false) {
  if (!silent) UI.showSkeleton('live-results', 3, 'row');
  const res = await API.liveStatus(trainNo, date);
  const updated = document.getElementById('last-updated');
  if (updated) updated.textContent = 'Last updated: ' + new Date().toLocaleTimeString('en-IN');

  let data = res.ok ? res.data : null;

  // Demo data if API not configured
  if (!data) {
    if (!silent) UI.toast(res.error || 'Using demo data', 'warning');
    data = getDemoLiveStatus(trainNo);
  }

  renderLiveStatus(data);
}

function getDemoLiveStatus(trainNo) {
  return {
    TrainName: 'RAJDHANI EXPRESS',
    TrainNumber: trainNo || '12302',
    StartingStation: 'NDLS',
    TerminatingStation: 'HWH',
    CurrentStation: 'PRYJ',
    Delay: 15,
    TrainRouteDetails: [
      { StationName:'NEW DELHI',     StationCode:'NDLS', ArrivalTime:'—',    DepartureTime:'17:00', Distance:'0',    Day:'1', Platform:'1', ActualArrival:'—',    ActualDeparture:'17:05', Status:'departed' },
      { StationName:'KANPUR CTRL',   StationCode:'CNB',  ArrivalTime:'22:00',DepartureTime:'22:05', Distance:'440',  Day:'1', Platform:'1', ActualArrival:'22:10',ActualDeparture:'22:15', Status:'departed' },
      { StationName:'PRAYAGRAJ JN',  StationCode:'PRYJ', ArrivalTime:'00:45',DepartureTime:'00:50', Distance:'632',  Day:'2', Platform:'3', ActualArrival:'01:00',ActualDeparture:null,    Status:'current'  },
      { StationName:'MUGHAL SARAI',  StationCode:'MGS',  ArrivalTime:'01:50',DepartureTime:'01:53', Distance:'779',  Day:'2', Platform:'2', ActualArrival:null,   ActualDeparture:null,    Status:'upcoming' },
      { StationName:'HOWRAH JN',     StationCode:'HWH',  ArrivalTime:'09:55',DepartureTime:'—',     Distance:'1450', Day:'2', Platform:'9', ActualArrival:null,   ActualDeparture:null,    Status:'upcoming' },
    ]
  };
}

function renderLiveStatus(data) {
  const container = document.getElementById('live-results');
  if (!container) return;
  if (!data) { UI.errorState('live-results', 'Could not fetch live status'); return; }

  const stops   = data.TrainRouteDetails || [];
  const current = stops.find(s => s.Status === 'current') || stops[0];
  const total   = stops.length;
  const done    = stops.filter(s => s.Status === 'departed').length;
  const pct     = total > 1 ? Math.round((done / (total - 1)) * 100) : 0;

  container.innerHTML = `
    <div class="live-header">
      <div class="flex-between flex-wrap gap-2">
        <div>
          <div class="live-train-name">${data.TrainName || 'Train'}</div>
          <div class="live-train-no">${data.TrainNumber || ''} &nbsp;·&nbsp; ${data.StartingStation || '—'} → ${data.TerminatingStation || '—'}</div>
        </div>
        ${UI.delayBadge(data.Delay || 0)}
      </div>
      <div style="margin-top:1rem">
        ${UI.progressBar(pct)}
        <div class="flex-between text-sm mt-1" style="color:rgba(255,255,255,.7)">
          <span>${data.StartingStation}</span>
          <span>${pct}% complete</span>
          <span>${data.TerminatingStation}</span>
        </div>
      </div>
    </div>

    ${current ? `
    <div class="current-station-card">
      <div class="label">Currently At</div>
      <div class="station-name">${current.StationName}</div>
      <div class="flex gap-2 mt-1 flex-wrap">
        <span class="text-sm text-muted">Platform ${current.Platform || '—'}</span>
        <span class="text-sm text-muted">Sched Dep: ${current.DepartureTime || '—'}</span>
        ${data.Delay ? `<span class="delay-badge delay-late">+${data.Delay} min</span>` : '<span class="delay-badge delay-ok">On Time</span>'}
      </div>
    </div>` : ''}

    <div class="card">
      <div class="card-header">
        <span class="card-title">Route & Schedule</span>
        <span class="text-sm text-muted">${stops.length} stations</span>
      </div>
      <div class="route-progress">
        ${stops.map((s, i) => {
          const status = s.Status || (i < done ? 'departed' : i === done ? 'current' : 'upcoming');
          const isDone = status === 'departed';
          const isCur  = status === 'current';
          return `
          <div class="route-stop">
            ${i < stops.length - 1 ? `<div class="stop-connector${isDone?' done':''}"></div>` : ''}
            <div class="stop-dot ${isDone?'done':isCur?'current':'upcoming'}"></div>
            <div class="stop-name${isDone?' done':isCur?' current':''}">${isDone?'✓ ':''} ${s.StationName} <span class="text-xs text-muted">(${s.StationCode})</span></div>
            <div class="stop-time">${s.ArrivalTime !== '—' ? 'Arr: '+s.ArrivalTime : ''}</div>
            <div class="stop-time">${s.DepartureTime !== '—' ? 'Dep: '+s.DepartureTime : ''}</div>
            <div class="stop-actual text-muted">${s.ActualArrival && !isDone ? 'Actual: '+s.ActualArrival : ''}</div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

// ═══════════════════════════════════════════════════════════════
// SCHEDULE PAGE
// ═══════════════════════════════════════════════════════════════
async function initSchedule() {
  const trainNo = Helpers.param('train') || '';
  if (document.getElementById('sch-train')) document.getElementById('sch-train').value = trainNo;
  if (trainNo) await fetchSchedule(trainNo);

  document.getElementById('sch-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const tn = document.getElementById('sch-train').value.trim();
    if (!tn) { UI.toast('Enter train number', 'warning'); return; }
    window.history.pushState({}, '', `?train=${tn}`);
    await fetchSchedule(tn);
  });
}

async function fetchSchedule(trainNo) {
  UI.showSkeleton('schedule-results', 3, 'row');
  const res = await API.route(trainNo);
  let data = res.ok ? res.data : null;

  if (!data) {
    UI.toast(res.error || 'Using demo data', 'warning');
    data = getDemoSchedule(trainNo);
  }

  renderSchedule(data);
}

function getDemoSchedule(trainNo) {
  return {
    TrainName: 'KARNATAKA EXPRESS',
    TrainNumber: trainNo || '12628',
    TrainRunsOn: '1111111',
    TrainRouteDetails: [
      { StationName:'NEW DELHI',      StationCode:'NDLS', ArrivalTime:'—',    DepartureTime:'21:30', Distance:'0',   Day:'1', Platform:'2' },
      { StationName:'MATHURA JN',     StationCode:'MTJ',  ArrivalTime:'23:05',DepartureTime:'23:10', Distance:'141', Day:'1', Platform:'1' },
      { StationName:'AGRA CANTT',     StationCode:'AGC',  ArrivalTime:'23:50',DepartureTime:'23:55', Distance:'188', Day:'1', Platform:'4' },
      { StationName:'JHANSI JN',      StationCode:'JHS',  ArrivalTime:'02:10',DepartureTime:'02:20', Distance:'403', Day:'2', Platform:'1' },
      { StationName:'BHOPAL JN',      StationCode:'BPL',  ArrivalTime:'05:15',DepartureTime:'05:25', Distance:'703', Day:'2', Platform:'1' },
      { StationName:'NAGPUR',         StationCode:'NGP',  ArrivalTime:'10:25',DepartureTime:'10:35', Distance:'1092',Day:'2', Platform:'5' },
      { StationName:'SECUNDERABAD',   StationCode:'SC',   ArrivalTime:'17:50',DepartureTime:'18:00', Distance:'1661',Day:'2', Platform:'7' },
      { StationName:'KSR BENGALURU',  StationCode:'SBC',  ArrivalTime:'05:15',DepartureTime:'—',     Distance:'2444',Day:'3', Platform:'1' },
    ]
  };
}

function renderSchedule(data) {
  const container = document.getElementById('schedule-results');
  if (!container) return;
  const stops = data?.TrainRouteDetails || [];

  container.innerHTML = `
    <div class="card mb-2">
      <div class="card-header">
        <div>
          <h3>${data.TrainName || '—'}</h3>
          <span class="text-sm text-muted">${data.TrainNumber}</span>
        </div>
        <div style="text-align:right">
          <div class="text-sm text-muted mb-1">Runs on:</div>
          <div>${UI.runDays(data.TrainRunsOn)}</div>
        </div>
      </div>
      <div class="flex gap-2 flex-wrap">
        <span class="badge badge-blue">${stops.length} stations</span>
        <span class="badge badge-green">${stops[stops.length-1]?.Distance || '—'} km</span>
      </div>
    </div>

    <div class="card" style="overflow-x:auto">
      <table class="schedule-table" style="min-width:520px">
        <thead>
          <tr>
            <th>#</th><th>Station</th><th>Code</th>
            <th>Day</th><th>Arrival</th><th>Departure</th>
            <th>Distance</th><th>Platform</th>
          </tr>
        </thead>
        <tbody>
          ${stops.map((s, i) => `
          <tr class="${i===0?'origin-row':i===stops.length-1?'dest-row':''}">
            <td>${i+1}</td>
            <td><b>${s.StationName}</b></td>
            <td><span class="badge badge-grey">${s.StationCode}</span></td>
            <td>Day ${s.Day}</td>
            <td>${i===0?'—':s.ArrivalTime}</td>
            <td>${i===stops.length-1?'—':s.DepartureTime}</td>
            <td>${s.Distance} km</td>
            <td>PF ${s.Platform || '—'}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

// ═══════════════════════════════════════════════════════════════
// SEAT SELECTION PAGE
// ═══════════════════════════════════════════════════════════════
async function initSeats() {
  const state   = Booking.load();
  const trainNo = Helpers.param('train')  || state.train?.TrainNo;
  const from    = Helpers.param('from')   || state.from;
  const to      = Helpers.param('to')     || state.to;
  const date    = Helpers.param('date')   || state.date;
  const cls     = Helpers.param('class')  || state.cls || 'SL';
  const quota   = Helpers.param('quota')  || state.quota || 'GN';

  // Update header
  const hdrEl = document.getElementById('seats-header');
  if (hdrEl) hdrEl.textContent = `${state.train?.TrainName || trainNo} — ${cls} Class`;

  // Fetch fare
  let baseFare = getDefaultFare(cls);
  if (trainNo && from && to) {
    const res = await API.fare(trainNo, from, to, quota);
    if (res.ok && res.data?.Fares) {
      const fare = res.data.Fares.find(f => f.ClassType === cls);
      if (fare) baseFare = parseInt(fare.Fare) || baseFare;
    }
  }
  Booking.save({ fare: { base: baseFare } });

  // Generate coaches
  generateCoachUI(cls);
  updateFareSummary(0, baseFare);
}

function getDefaultFare(cls) {
  const fares = { SL:450, '3A':1200, '2A':1800, '1A':3200, CC:800, '2S':250 };
  return fares[cls] || 500;
}

function generateCoachUI(cls) {
  const coaches = cls === 'SL' || cls === '3A'
    ? ['S1','S2','S3','S4','B1','B2']
    : ['B1','B2','H1'];
  const tabsEl = document.getElementById('coach-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = coaches.map((c,i) =>
      `<button class="coach-tab${i===0?' active':''}" data-coach="${c}">${c}</button>`
    ).join('');
    tabsEl.querySelectorAll('.coach-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        tabsEl.querySelectorAll('.coach-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderCoach(btn.dataset.coach, cls);
      });
    });
  }
  renderCoach(coaches[0], cls);
}

const selectedSeats = new Set();
function renderCoach(coachId, cls) {
  const container = document.getElementById('seat-container');
  if (!container) return;
  const berths = cls === 'SL' || cls === '3A' ? ['LB','MB','UB','SL','SU'] : ['LB','UB'];
  const compartments = 9;
  let html = '';
  for (let comp = 1; comp <= compartments; comp++) {
    const mainBerths = berths.filter(b => !b.startsWith('S'));
    const sideBerths = berths.filter(b => b.startsWith('S'));
    html += `<div class="seat-compartment">
      <div class="compartment-no">Compartment ${comp}</div>
      <div class="berth-row">
        ${mainBerths.map(b => {
          const seatId = `${coachId}/${comp}${b}`;
          const status = Math.random() > 0.35 ? 'available' : 'booked';
          const isLadies = b === 'LB' && comp === 1;
          const finalStatus = isLadies ? 'ladies' : (selectedSeats.has(seatId) ? 'selected' : status);
          return `<div class="seat ${finalStatus}" data-seat="${seatId}" data-status="${status}" title="${seatId}">
            <span>${comp*mainBerths.length + mainBerths.indexOf(b)}</span>
            <span>${b}</span>
          </div>`;
        }).join('')}
        ${sideBerths.map(b => {
          const seatId = `${coachId}/${comp}${b}`;
          const status = Math.random() > 0.35 ? 'available' : 'booked';
          const finalStatus = selectedSeats.has(seatId) ? 'selected' : status;
          return `<div class="seat side ${finalStatus}" data-seat="${seatId}" data-status="${status}" title="${seatId}">
            <span>${b}</span>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }
  container.innerHTML = html;

  container.querySelectorAll('.seat.available, .seat.selected').forEach(seat => {
    seat.addEventListener('click', () => {
      const id = seat.dataset.seat;
      if (seat.classList.contains('selected')) {
        selectedSeats.delete(id);
        seat.classList.remove('selected');
        seat.classList.add('available');
      } else if (selectedSeats.size >= 6) {
        UI.toast('Maximum 6 passengers per booking', 'warning');
      } else {
        selectedSeats.add(id);
        seat.classList.remove('available');
        seat.classList.add('selected');
      }
      const baseFare = Booking.load().fare?.base || 500;
      updateFareSummary(selectedSeats.size, baseFare);
    });
  });
}

function updateFareSummary(count, baseFare) {
  const total = count * baseFare;
  const el = document.getElementById('fare-summary');
  if (!el) return;
  el.innerHTML = `
    <div class="fare-row"><span>Base Fare (×${count})</span><span>${Helpers.inr(total)}</span></div>
    <div class="fare-row"><span>GST (5%)</span><span>${Helpers.inr(Math.round(total*.05))}</span></div>
    <div class="fare-row"><span>Service Charge</span><span>₹30</span></div>
    <div class="fare-row total"><span>Total</span><span>${Helpers.inr(total + Math.round(total*.05) + 30)}</span></div>`;

  const btn = document.getElementById('proceed-passengers');
  if (btn) {
    btn.disabled = count === 0;
    btn.textContent = count > 0 ? `Proceed with ${count} passenger${count>1?'s':''} →` : 'Select Seats to Continue';
  }
}

// Proceed button
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('proceed-passengers')?.addEventListener('click', () => {
    if (selectedSeats.size === 0) { UI.toast('Select at least 1 seat', 'warning'); return; }
    const baseFare = Booking.load().fare?.base || 500;
    Booking.seatsSelected([...selectedSeats], { base: baseFare });
  });
});

// ═══════════════════════════════════════════════════════════════
// PASSENGER DETAILS PAGE
// ═══════════════════════════════════════════════════════════════
function initPassengers() {
  const state = Booking.load();
  if (!state.seats?.length) { window.location.href = 'search.html'; return; }

  const count = state.seats.length;
  const container = document.getElementById('passengers-container');
  if (!container) return;

  container.innerHTML = Array.from({length: count}, (_, i) => `
    <div class="passenger-block">
      <div class="passenger-block-header">
        <div class="pax-no">${i+1}</div>
        <h4>Passenger ${i+1} ${state.seats[i] ? `<span class="text-sm text-muted fw-400">— Seat: ${state.seats[i]}</span>` : ''}</h4>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Full Name *</label>
          <input class="form-control pax-name" data-idx="${i}" placeholder="As on ID proof" required>
        </div>
        <div class="form-group">
          <label class="form-label">Age *</label>
          <input class="form-control pax-age" data-idx="${i}" type="number" min="1" max="120" placeholder="Age" required>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Gender *</label>
          <select class="form-control pax-gender" data-idx="${i}" required>
            <option value="">Select</option>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Berth Preference</label>
          <select class="form-control pax-berth" data-idx="${i}">
            <option value="LB">Lower Berth</option>
            <option value="MB">Middle Berth</option>
            <option value="UB">Upper Berth</option>
            <option value="SL">Side Lower</option>
            <option value="SU">Side Upper</option>
            <option value="NP">No Preference</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">ID Type *</label>
          <select class="form-control pax-idtype" data-idx="${i}" required>
            <option value="">Select ID</option>
            <option value="AADHAAR">Aadhaar Card</option>
            <option value="PAN">PAN Card</option>
            <option value="PASSPORT">Passport</option>
            <option value="DL">Driving License</option>
            <option value="VOTER">Voter ID</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">ID Number *</label>
          <input class="form-control pax-idno" data-idx="${i}" placeholder="ID number" required>
        </div>
      </div>
    </div>`).join('');

  // Show fare summary
  const bd = Booking.fareBreakdown(state.fare?.base || 500, count, false);
  const fareEl = document.getElementById('pax-fare-summary');
  if (fareEl) fareEl.innerHTML = `
    <div class="fare-row"><span>Base Fare (${count} pax)</span><span>${Helpers.inr(bd.base)}</span></div>
    <div class="fare-row"><span>GST (5%)</span><span>${Helpers.inr(bd.gst)}</span></div>
    <div class="fare-row"><span>Service Charge</span><span>${Helpers.inr(bd.svc)}</span></div>
    <div class="fare-row total"><span>Estimated Total</span><span>${Helpers.inr(bd.total)}</span></div>`;

  document.getElementById('pax-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const passengers = Array.from({length: count}, (_, i) => ({
      name:      document.querySelector(`.pax-name[data-idx="${i}"]`).value.trim(),
      age:       document.querySelector(`.pax-age[data-idx="${i}"]`).value,
      gender:    document.querySelector(`.pax-gender[data-idx="${i}"]`).value,
      berthPref: document.querySelector(`.pax-berth[data-idx="${i}"]`).value,
      idType:    document.querySelector(`.pax-idtype[data-idx="${i}"]`).value,
      idNo:      document.querySelector(`.pax-idno[data-idx="${i}"]`).value.trim(),
    }));
    const insurance = document.getElementById('opt-insurance')?.checked;
    const meal      = document.getElementById('opt-meal')?.value || 'none';
    Booking.passengersSet(passengers, { insurance, meal });
  });
}

// ═══════════════════════════════════════════════════════════════
// PAYMENT PAGE
// ═══════════════════════════════════════════════════════════════
function initPayment() {
  const state = Booking.load();
  if (!state.passengers?.length) { window.location.href = 'search.html'; return; }

  let selectedMethod = 'UPI';
  let promoApplied = '';

  // Fare breakdown
  const renderFare = (promo = '') => {
    const count = state.passengers.length;
    const ins   = state.extras?.insurance;
    const bd    = Booking.fareBreakdown(state.fare?.base || 500, count, ins, promo);
    const el    = document.getElementById('payment-fare');
    if (!el) return;
    el.innerHTML = `
      <div class="fare-row"><span>Base Fare (${count} pax)</span><span>${Helpers.inr(bd.base)}</span></div>
      <div class="fare-row"><span>GST (5%)</span><span>${Helpers.inr(bd.gst)}</span></div>
      <div class="fare-row"><span>Service Charge</span><span>${Helpers.inr(bd.svc)}</span></div>
      ${bd.ins  ? `<div class="fare-row"><span>Travel Insurance</span><span>${Helpers.inr(bd.ins)}</span></div>` : ''}
      ${bd.discount ? `<div class="fare-row fare-discount"><span>Promo (${promo})</span><span>−${Helpers.inr(bd.discount)}</span></div>` : ''}
      <div class="fare-row total"><span>Total Payable</span><span>${Helpers.inr(bd.total)}</span></div>`;
    const payBtn = document.getElementById('pay-now-btn');
    if (payBtn) payBtn.textContent = `Pay ${Helpers.inr(bd.total)}`;
  };
  renderFare();

  // Payment method selector
  document.querySelectorAll('.payment-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedMethod = opt.dataset.method;
      // Show relevant sub-form
      ['upi-form','card-form','netbanking-form','wallet-form'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = id === selectedMethod.toLowerCase()+'-form' ? 'block' : 'none';
      });
    });
  });

  // Promo code
  document.getElementById('apply-promo')?.addEventListener('click', () => {
    const code = document.getElementById('promo-code')?.value.trim().toUpperCase();
    const valid = ['RAIL10','FIRST'];
    if (valid.includes(code)) {
      promoApplied = code;
      renderFare(code);
      UI.toast(`Promo code "${code}" applied!`, 'success');
    } else {
      UI.toast('Invalid promo code', 'error');
    }
  });

  // Pay
  document.getElementById('pay-now-btn')?.addEventListener('click', async () => {
    const btn = document.getElementById('pay-now-btn');
    UI.btnLoad(btn, true, 'Processing…');
    await new Promise(r => setTimeout(r, 2000));

    const result = await Booking.processPayment(selectedMethod, promoApplied);
    UI.btnLoad(btn, false);

    // Show success
    const form = document.getElementById('payment-form-section');
    const success = document.getElementById('payment-success');
    if (form) form.style.display = 'none';
    if (success) success.style.display = 'block';
    UI.confetti();

    const pnrEl = document.getElementById('success-pnr');
    if (pnrEl) pnrEl.textContent = result.pnr;
    const totalEl = document.getElementById('success-total');
    if (totalEl) totalEl.textContent = Helpers.inr(result.total);
    const trainEl = document.getElementById('success-train');
    if (trainEl) trainEl.textContent = state.train?.TrainName || state.train?.TrainNo;
    const routeEl = document.getElementById('success-route');
    if (routeEl) routeEl.textContent = `${state.from} → ${state.to} | ${Helpers.displayDate(state.date)}`;

    document.getElementById('view-ticket-btn')?.addEventListener('click', () => {
      window.location.href = `ticket.html?pnr=${result.pnr}`;
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// TICKET PAGE
// ═══════════════════════════════════════════════════════════════
async function initTicket() {
  const pnr = Helpers.param('pnr');
  const container = document.getElementById('ticket-container');
  if (!container) return;

  let booking = {};
  let passengers = [];
  let totalFare = 0;
  let txnId = '—';

  UI.showSkeleton('ticket-container', 1, 'card');

  if (pnr) {
    // 1. Try to fetch from database
    const { data: dbBooking } = await DB.getBookingByPNR(pnr);
    if (dbBooking) {
      booking = dbBooking;
      passengers = dbBooking.passengers || [];
      totalFare = dbBooking.total_fare || 0;
      txnId = dbBooking.payments?.[0]?.transaction_id || ('TXN_' + pnr);
    } else {
      // 2. Fall back to local session if it matches the PNR
      const state = Booking.load();
      if (state.pnr === pnr) {
        booking = state.booking || {};
        passengers = state.passengerRows || [];
        totalFare = state.total || 0;
        txnId = state.txnId || '—';
      } else {
        UI.errorState('ticket-container', `Ticket with PNR "${pnr}" not found.`, () => initTicket());
        return;
      }
    }
  } else {
    // No PNR parameter, load from active session
    const state = Booking.load();
    booking = state.booking || {};
    passengers = state.passengerRows || [];
    totalFare = state.total || 0;
    txnId = state.txnId || '—';
  }

  const trainName  = booking.train_name || 'EXPRESS TRAIN';
  const trainNo    = booking.train_no   || '—';
  const from       = booking.from_stn   || '—';
  const to         = booking.to_stn     || '—';
  const date       = booking.journey_date || '—';
  const cls        = booking.class      || '—';
  const quota      = booking.quota      || 'GN';
  const ticketPNR  = pnr || booking.pnr || '—';
  const user       = Auth.getUser();

  container.innerHTML = `
    <div class="ticket-wrap">
      <div class="ticket-header">
        <div class="ticket-logo">🚄 Rail<span>Ease</span></div>
        <div>
          <div class="text-xs" style="opacity:.75">Indian Railways</div>
          <div class="ticket-stamp">CONFIRMED</div>
        </div>
      </div>
      <div class="ticket-body">
        <div class="ticket-route">
          <div class="ticket-station">
            <div class="stn-code">${from}</div>
            <div class="stn-name">${from}</div>
          </div>
          <div class="ticket-arrow">→</div>
          <div class="ticket-station" style="text-align:right">
            <div class="stn-code">${to}</div>
            <div class="stn-name">${to}</div>
          </div>
        </div>
        <div class="ticket-meta-grid">
          <div class="ticket-meta-item"><div class="lbl">PNR Number</div><div class="val">${ticketPNR}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Train</div><div class="val">${trainNo}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Train Name</div><div class="val">${trainName}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Date of Journey</div><div class="val">${Helpers.displayDate(date)}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Class</div><div class="val">${cls}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Quota</div><div class="val">${quota}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Booked By</div><div class="val">${user?.name || 'Passenger'}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Total Fare</div><div class="val">${Helpers.inr(totalFare)}</div></div>
          <div class="ticket-meta-item"><div class="lbl">Status</div><div class="val">${UI.badge('CNF')}</div></div>
        </div>

        <table class="ticket-pax-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Age</th><th>Gender</th><th>Berth</th><th>Seat</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${passengers.length
              ? passengers.map((p,i) => `
                <tr>
                  <td>${i+1}</td>
                  <td><b>${p.name}</b></td>
                  <td>${p.age}</td>
                  <td>${p.gender}</td>
                  <td>${p.berth_pref || '—'}</td>
                  <td>${p.seat_no || '—'}</td>
                  <td>${UI.badge(p.status || 'CNF')}</td>
                </tr>`).join('')
              : `<tr><td colspan="7" style="text-align:center;color:var(--text-3)">No passenger data</td></tr>`
            }
          </tbody>
        </table>

        <div class="ticket-qr">
          <div class="qr-box">
            <div style="font-size:3.5rem">▪▪▪<br>▪░▪<br>▪▪▪</div>
            <div class="text-xs text-muted mt-1">Scan for verification</div>
          </div>
        </div>

        <p class="text-xs text-muted text-center mt-2">
          This is a computer-generated ticket. Carry a valid photo ID during the journey.<br>
          BCS456F — Introduction to Java | ${CONFIG.COLLEGE}
        </p>
      </div>
      <div class="ticket-footer">
        Booking ID: ${ticketPNR} &nbsp;·&nbsp; Transaction: ${txnId} &nbsp;·&nbsp; Powered by RailEase
      </div>
    </div>
    <div class="flex-center gap-2 mt-3">
      <button class="btn btn-primary" onclick="window.print()">🖨️ Print Ticket</button>
      <a href="bookings.html" class="btn btn-ghost">📋 My Bookings</a>
    </div>`;
}

// ═══════════════════════════════════════════════════════════════
// PNR STATUS PAGE
// ═══════════════════════════════════════════════════════════════
async function initPNR() {
  const pnr = Helpers.param('pnr') || '';
  if (document.getElementById('pnr-input')) document.getElementById('pnr-input').value = pnr;
  if (pnr) await fetchPNR(pnr);

  document.getElementById('pnr-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const p = document.getElementById('pnr-input').value.trim();
    if (p.length !== 10 || !/^\d+$/.test(p)) { UI.toast('Enter a valid 10-digit PNR', 'error'); return; }
    window.history.pushState({}, '', `?pnr=${p}`);
    await fetchPNR(p);
  });
}

async function fetchPNR(pnr) {
  UI.showSkeleton('pnr-results', 2, 'row');

  // 1. Try live API
  const res = await API.pnr(pnr);
  if (res.ok && res.data) { renderPNR(res.data); return; }

  // 2. Try Supabase (bookings made in our app)
  const { data: local } = await DB.getBookingByPNR(pnr);
  if (local) { renderPNRLocal(local); return; }

  // 3. Demo
  if (CONFIG.RAIL_API_KEY === 'YOUR_API_KEY_HERE') {
    renderPNR(getDemoPNR(pnr));
  } else {
    UI.errorState('pnr-results', res.error || 'PNR not found', () => fetchPNR(pnr));
  }
}

function getDemoPNR(pnr) {
  return {
    PNRNumber: pnr,
    TrainNo: '12628', TrainName: 'KARNATAKA EXPRESS',
    JourneyDate: new Date().toLocaleDateString('en-IN'),
    From: 'NDLS', To: 'SBC', Class: 'SL', Quota: 'GN',
    ChartStatus: 'Chart Prepared',
    PassengerList: [
      { PassengerSerialNumber:'1', BookingStatus:'CNF', CurrentStatus:'CNF', Coach:'S4', Berth:'32', BerthType:'LOWER' },
      { PassengerSerialNumber:'2', BookingStatus:'WL/45', CurrentStatus:'CNF', Coach:'S4', Berth:'35', BerthType:'UPPER' },
    ]
  };
}

function renderPNR(data) {
  const container = document.getElementById('pnr-results');
  if (!container) return;
  const pax = data.PassengerList || [];
  container.innerHTML = `
    <div class="card pnr-card">
      <div class="card-header">
        <div>
          <h3>PNR: ${data.PNRNumber}</h3>
          <span class="text-sm text-muted">${data.TrainNo} — ${data.TrainName}</span>
        </div>
        <span class="badge ${data.ChartStatus?.includes('Chart') ? 'badge-green' : 'badge-yellow'}">${data.ChartStatus || 'Chart Not Prepared'}</span>
      </div>
      <div class="ticket-meta-grid" style="grid-template-columns:1fr 1fr">
        <div class="ticket-meta-item"><div class="lbl">Journey Date</div><div class="val">${data.JourneyDate}</div></div>
        <div class="ticket-meta-item"><div class="lbl">Route</div><div class="val">${data.From} → ${data.To}</div></div>
        <div class="ticket-meta-item"><div class="lbl">Class</div><div class="val">${data.Class}</div></div>
        <div class="ticket-meta-item"><div class="lbl">Quota</div><div class="val">${data.Quota}</div></div>
      </div>
      <div class="card-header" style="margin-top:.5rem"><h4>Passenger Status</h4></div>
      ${pax.map(p => `
        <div class="pax-status-row">
          <span>Passenger ${p.PassengerSerialNumber}</span>
          <span class="text-sm text-muted">Booking: ${p.BookingStatus}</span>
          <span>${UI.badge(p.CurrentStatus)}</span>
          <span class="text-sm">${p.Coach ? p.Coach+'/'+p.Berth+' '+p.BerthType : '—'}</span>
        </div>`).join('')}
    </div>`;
}

function renderPNRLocal(b) {
  const container = document.getElementById('pnr-results');
  if (!container) return;
  container.innerHTML = `
    <div class="card pnr-card">
      <div class="card-header">
        <div>
          <h3>PNR: ${b.pnr}</h3>
          <span class="text-sm text-muted">${b.train_no} — ${b.train_name}</span>
        </div>
        ${UI.badge(b.status)}
      </div>
      <div class="ticket-meta-grid" style="grid-template-columns:1fr 1fr">
        <div class="ticket-meta-item"><div class="lbl">Journey Date</div><div class="val">${Helpers.displayDate(b.journey_date)}</div></div>
        <div class="ticket-meta-item"><div class="lbl">Route</div><div class="val">${b.from_stn} → ${b.to_stn}</div></div>
        <div class="ticket-meta-item"><div class="lbl">Class</div><div class="val">${b.class}</div></div>
        <div class="ticket-meta-item"><div class="lbl">Fare</div><div class="val">${Helpers.inr(b.total_fare)}</div></div>
      </div>
      ${(b.passengers||[]).map((p,i) => `
        <div class="pax-status-row">
          <span>Passenger ${i+1}: ${p.name}</span>
          <span class="text-sm text-muted">Age ${p.age} | ${p.gender}</span>
          ${UI.badge(p.status || 'CNF')}
          <span class="text-sm">${p.seat_no || '—'}</span>
        </div>`).join('')}
    </div>`;
}

// ═══════════════════════════════════════════════════════════════
// MY BOOKINGS PAGE
// ═══════════════════════════════════════════════════════════════
async function initBookings() {
  if (!Auth.requireAuth()) return;
  const user = Auth.getUser();
  const tabs = ['upcoming','completed','cancelled'];
  let allBookings = [];

  const res = await DB.getUserBookings(user.id);
  if (res.data?.length) {
    allBookings = res.data;
  } else {
    // Demo bookings
    allBookings = getDemoBookings();
  }

  function renderBookings(tab) {
    const container = document.getElementById('bookings-list');
    if (!container) return;
    const now = new Date();
    let filtered = allBookings;
    if (tab === 'upcoming')  filtered = allBookings.filter(b => b.status !== 'CANCELLED' && new Date(b.journey_date) >= now);
    if (tab === 'completed') filtered = allBookings.filter(b => b.status !== 'CANCELLED' && new Date(b.journey_date) < now);
    if (tab === 'cancelled') filtered = allBookings.filter(b => b.status === 'CANCELLED');

    if (!filtered.length) { UI.emptyState('bookings-list', { icon:'🎫', title:`No ${tab} bookings`, message:'Your bookings will appear here.' }); return; }

    container.innerHTML = filtered.map(b => `
      <div class="card booking-card${b.status==='CANCELLED'?' cancelled':new Date(b.journey_date)<now?' completed':''}">
        <div class="card-header">
          <div>
            <div class="fw-700">${b.train_name || 'Train'} <span class="text-sm text-muted">(${b.train_no})</span></div>
            <div class="text-sm text-muted">${b.from_stn} → ${b.to_stn} | ${Helpers.displayDate(b.journey_date)}</div>
          </div>
          ${UI.badge(b.status || 'CONFIRMED')}
        </div>
        <div class="flex-between flex-wrap gap-1">
          <div class="text-sm">
            <span class="text-muted">PNR:</span> <b>${b.pnr}</b> &nbsp;·&nbsp;
            <span class="text-muted">Class:</span> ${b.class} &nbsp;·&nbsp;
            <span class="text-muted">Fare:</span> ${Helpers.inr(b.total_fare)}
          </div>
          <div class="flex gap-1">
            <a href="ticket.html?pnr=${b.pnr}" class="btn btn-ghost btn-sm">View Ticket</a>
            ${b.status !== 'CANCELLED' && new Date(b.journey_date) >= now
              ? `<button class="btn btn-sm" style="border:1.5px solid var(--danger);color:var(--danger)" data-cancel="${b.id}">Cancel</button>`
              : ''}
          </div>
        </div>
      </div>`).join('');

    container.querySelectorAll('[data-cancel]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.modal({
          title: 'Cancel Booking',
          body:  '<p>Are you sure you want to cancel this booking?</p><p class="mt-1 text-sm text-muted">Refund as per IRCTC policy will be processed in 3-7 days.</p>',
          confirmText: 'Yes, Cancel',
          danger: true,
          onConfirm: async () => {
            await Booking.cancel(btn.dataset.cancel);
            const bk = allBookings.find(b => b.id === btn.dataset.cancel);
            if (bk) bk.status = 'CANCELLED';
            UI.toast('Booking cancelled', 'success');
            renderBookings(tab);
          }
        });
      });
    });
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderBookings(btn.dataset.tab);
    });
  });

  renderBookings('upcoming');
}

function getDemoBookings() {
  return [
    { id:'1', pnr:'4521036789', train_no:'12628', train_name:'KARNATAKA EXP', from_stn:'NDLS', to_stn:'SBC', journey_date: new Date(Date.now()+5*86400000).toISOString(), class:'SL', quota:'GN', status:'CONFIRMED', total_fare:1230 },
    { id:'2', pnr:'6234018956', train_no:'22692', train_name:'RAJDHANI EXP',  from_stn:'SBC',  to_stn:'NDLS',journey_date: new Date(Date.now()-10*86400000).toISOString(),class:'2A', quota:'GN', status:'CONFIRMED', total_fare:3800 },
  ];
}

// ═══════════════════════════════════════════════════════════════
// AUTH PAGE
// ═══════════════════════════════════════════════════════════════
function initAuth() {
  if (Auth.isLoggedIn()) { window.location.href = 'index.html'; return; }

  let mode = 'login';
  const loginForm = document.getElementById('login-form');
  const regForm   = document.getElementById('register-form');

  document.querySelectorAll('.auth-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      document.querySelectorAll('.auth-toggle-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
      if (loginForm) loginForm.style.display = mode === 'login'    ? 'block' : 'none';
      if (regForm)   regForm.style.display   = mode === 'register' ? 'block' : 'none';
    });
  });

  loginForm?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = loginForm.querySelector('[type=submit]');
    UI.btnLoad(btn, true, 'Signing in…');
    const res = await Auth.login({
      email:    loginForm.querySelector('#login-email').value,
      password: loginForm.querySelector('#login-password').value,
    });
    UI.btnLoad(btn, false);
    if (res.ok) {
      UI.toast('Welcome back!', 'success');
      const next = Helpers.param('next');
      setTimeout(() => window.location.href = next || (res.user.role==='admin'?'admin.html':'index.html'), 600);
    } else {
      UI.toast(res.error || 'Login failed', 'error');
    }
  });

  regForm?.addEventListener('submit', async e => {
    e.preventDefault();
    const pass  = regForm.querySelector('#reg-password').value;
    const pass2 = regForm.querySelector('#reg-confirm').value;
    if (pass !== pass2) { UI.toast('Passwords do not match', 'error'); return; }
    const btn = regForm.querySelector('[type=submit]');
    UI.btnLoad(btn, true, 'Creating account…');
    const res = await Auth.register({
      name:  regForm.querySelector('#reg-name').value,
      email: regForm.querySelector('#reg-email').value,
      phone: regForm.querySelector('#reg-phone').value,
      password: pass,
      dob:   regForm.querySelector('#reg-dob').value,
    });
    UI.btnLoad(btn, false);
    if (res.ok) {
      if (res.needsConfirmation) {
        UI.toast('Account created! Please check your email to confirm registration.', 'info', 8000);
        regForm.reset();
        // Toggle back to login mode
        document.querySelector('.auth-toggle-btn[data-mode="login"]')?.click();
      } else {
        UI.toast(res.demo ? 'Registered (demo mode)!' : 'Account created!', 'success');
        setTimeout(() => window.location.href = 'index.html', 600);
      }
    } else {
      UI.toast(res.error || 'Registration failed', 'error');
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════
async function initAdmin() {
  if (!Auth.isAdmin()) {
    document.getElementById('admin-login-wall')?.style.setProperty('display','block');
    document.getElementById('admin-content')?.style.setProperty('display','none');
    document.getElementById('admin-login-form')?.addEventListener('submit', async e => {
      e.preventDefault();
      const res = await Auth.login({
        email:    document.getElementById('adm-email').value,
        password: document.getElementById('adm-pass').value,
      });
      if (res.ok && res.user.role === 'admin') {
        window.location.reload();
      } else {
        UI.toast('Invalid admin credentials', 'error');
      }
    });
    return;
  }

  document.getElementById('admin-login-wall')?.style.setProperty('display','none');
  document.getElementById('admin-content')?.style.setProperty('display','grid');

  // Stats
  const stats = await DB.getStats() || { todayBookings:18, totalUsers:142, totalRevenue:284500 };
  document.getElementById('stat-today')  && (document.getElementById('stat-today').textContent  = stats.todayBookings);
  document.getElementById('stat-users')  && (document.getElementById('stat-users').textContent  = stats.totalUsers);
  document.getElementById('stat-revenue')&& (document.getElementById('stat-revenue').textContent= Helpers.inr(stats.totalRevenue));

  // API Health check
  checkAPIHealth();

  // Load bookings table
  const res = await DB.getAllBookings();
  const bookings = res.data?.length ? res.data : getDemoBookings();
  renderAdminTable(bookings);

  // Charts
  initCharts();

  // Admin nav
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
      const sec = document.getElementById('admin-' + item.dataset.section);
      if (sec) sec.style.display = 'block';
    });
  });
}

function renderAdminTable(bookings) {
  const tbody = document.getElementById('admin-bookings-tbody');
  if (!tbody) return;
  tbody.innerHTML = bookings.map(b => `
    <tr>
      <td>${b.pnr}</td>
      <td>${b.train_name || '—'}</td>
      <td>${b.from_stn} → ${b.to_stn}</td>
      <td>${Helpers.displayDate(b.journey_date)}</td>
      <td>${b.class}</td>
      <td>${Helpers.inr(b.total_fare)}</td>
      <td>${UI.badge(b.status || 'CONFIRMED')}</td>
    </tr>`).join('');
}

async function checkAPIHealth() {
  const dot   = document.getElementById('api-health-dot');
  const label = document.getElementById('api-health-label');
  if (!dot) return;
  try {
    const res = await API.route('12628');
    if (res.ok) {
      dot.className = 'health-dot ok';
      if (label) label.textContent = 'API Online';
    } else throw new Error('API error');
  } catch {
    dot.className = 'health-dot err';
    if (label) label.textContent = CONFIG.RAIL_API_KEY === 'YOUR_API_KEY_HERE' ? 'API Key Not Set' : 'API Offline';
  }
}

function initCharts() {
  if (typeof Chart === 'undefined') return;

  // Bookings per day (line chart)
  const bookCtx = document.getElementById('chart-bookings');
  if (bookCtx) {
    new Chart(bookCtx, {
      type: 'line',
      data: {
        labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
        datasets: [{ label:'Bookings', data:[12,19,8,22,18,31,25],
          borderColor:'#1a237e', backgroundColor:'rgba(26,35,126,.08)',
          tension:.4, fill:true, pointBackgroundColor:'#ff6f00' }]
      },
      options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{beginAtZero:true}} }
    });
  }

  // Revenue by class (bar chart)
  const revCtx = document.getElementById('chart-revenue');
  if (revCtx) {
    new Chart(revCtx, {
      type: 'bar',
      data: {
        labels: ['SL','3A','2A','1A','CC'],
        datasets: [{ label:'Revenue (₹)', data:[45000,85000,62000,38000,22000],
          backgroundColor:['#1a237e','#3949ab','#ff6f00','#2e7d32','#0277bd'],
          borderRadius:6 }]
      },
      options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{beginAtZero:true}} }
    });
  }

  // Popular routes (doughnut)
  const routeCtx = document.getElementById('chart-routes');
  if (routeCtx) {
    new Chart(routeCtx, {
      type: 'doughnut',
      data: {
        labels: ['NDLS→SBC','NDLS→MMCT','MAS→NDLS','HWH→NDLS','PUNE→MMCT'],
        datasets: [{ data:[35,28,18,12,7],
          backgroundColor:['#1a237e','#ff6f00','#2e7d32','#0277bd','#c62828'] }]
      },
      options: { responsive:true, plugins:{legend:{position:'bottom'}} }
    });
  }
}

// ═══════════════════════════════════════════════════════════════
// ROUTER — detect page and init
// ═══════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initHamburger();

  const page = window.location.pathname.split('/').pop() || 'index.html';
  if      (page === 'index.html'        || page === '') initHome();
  else if (page === 'search.html')                      initSearch();
  else if (page === 'live-status.html')                 initLiveStatus();
  else if (page === 'schedule.html')                    initSchedule();
  else if (page === 'seats.html')                       initSeats();
  else if (page === 'passenger.html')                   initPassengers();
  else if (page === 'payment.html')                     initPayment();
  else if (page === 'ticket.html')                      initTicket();
  else if (page === 'pnr.html')                         initPNR();
  else if (page === 'bookings.html')                    initBookings();
  else if (page === 'auth.html')                        initAuth();
  else if (page === 'admin.html')                       initAdmin();
});
