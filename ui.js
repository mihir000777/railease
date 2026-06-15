// ============================================================
// RailEase — Shared UI Components
// Toast · Skeleton · Modal · Offline Banner · Spinner
// ============================================================

const STATIONS = [
  { code: 'NDLS', name: 'New Delhi' },
  { code: 'SBC',  name: 'KSR Bengaluru City' },
  { code: 'HWH',  name: 'Howrah Junction (Kolkata)' },
  { code: 'MMCT', name: 'Mumbai Central' },
  { code: 'MAS',  name: 'MGR Chennai Central' },
  { code: 'PUNE', name: 'Pune Junction' },
  { code: 'CSMT', name: 'Chhatrapati Shivaji Maharaj Terminus (Mumbai)' },
  { code: 'NZM',  name: 'Hazrat Nizamuddin (Delhi)' },
  { code: 'BDTS', name: 'Bandra Terminus (Mumbai)' },
  { code: 'ADI',  name: 'Ahmedabad Junction' },
  { code: 'PNBE', name: 'Patna Junction' },
  { code: 'LKO',  name: 'Lucknow Charbagh' },
  { code: 'GKP',  name: 'Gorakhpur Junction' },
  { code: 'CNB',  name: 'Kanpur Central' },
  { code: 'BPL',  name: 'Bhopal Junction' },
  { code: 'HYB',  name: 'Hyderabad Deccan' },
  { code: 'SC',   name: 'Secunderabad Junction' },
  { code: 'YPR',  name: 'Yesvantpur Junction (Bengaluru)' },
  { code: 'MYS',  name: 'Mysuru Junction' },
  { code: 'DLI',  name: 'Old Delhi' },
  { code: 'ANVT', name: 'Anand Vihar Terminal (Delhi)' },
  { code: 'VSKP', name: 'Visakhapatnam Junction' },
  { code: 'BSB',  name: 'Varanasi Junction' },
  { code: 'JP',   name: 'Jaipur Junction' },
  { code: 'NGP',  name: 'Nagpur Junction' },
  { code: 'PRYJ', name: 'Prayagraj Junction (Allahabad)' },
  { code: 'SUR',  name: 'Solapur Junction' },
  { code: 'UJN',  name: 'Ujjain Junction' },
  { code: 'INDB', name: 'Indore Junction' },
  { code: 'TATA', name: 'Tatanagar Junction' },
  { code: 'RNC',  name: 'Ranchi Junction' },
  { code: 'BBS',  name: 'Bhubaneswar' },
  { code: 'PURI', name: 'Puri' },
  { code: 'GHY',  name: 'Guwahati' },
  { code: 'BZA',  name: 'Vijayawada Junction' },
  { code: 'AGC',  name: 'Agra Cantt' },
  { code: 'GWL',  name: 'Gwalior Junction' },
  { code: 'TVC',  name: 'Thiruvananthapuram Central' },
  { code: 'ERS',  name: 'Ernakulam Junction' },
  { code: 'CBE',  name: 'Coimbatore Junction' }
];

const UI = {
  // ── Toast Notification ──────────────────────────────────────
  // type: 'success' | 'error' | 'info' | 'warning'
  toast(message, type = 'info', duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    t.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-msg">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>`;
    container.appendChild(t);
    requestAnimationFrame(() => t.classList.add('toast-show'));
    setTimeout(() => { t.classList.remove('toast-show'); setTimeout(() => t.remove(), 350); }, duration);
    return t;
  },

  // ── Skeleton Card ───────────────────────────────────────────
  skeleton(count = 3, type = 'card') {
    const templates = {
      card: `<div class="skeleton-card">
        <div class="sk sk-title"></div>
        <div class="sk sk-line"></div>
        <div class="sk sk-line sk-short"></div>
        <div class="sk sk-row">
          <div class="sk sk-badge"></div><div class="sk sk-badge"></div><div class="sk sk-badge"></div>
        </div>
        <div class="sk sk-btn"></div>
      </div>`,
      row: `<div class="skeleton-row">
        <div class="sk sk-circle"></div>
        <div class="sk-lines">
          <div class="sk sk-line"></div><div class="sk sk-line sk-short"></div>
        </div>
      </div>`,
      stat: `<div class="skeleton-stat">
        <div class="sk sk-circle-sm"></div>
        <div class="sk sk-title"></div>
        <div class="sk sk-line sk-short"></div>
      </div>`,
    };
    return Array(count).fill(templates[type] || templates.card).join('');
  },

  showSkeleton(containerId, count = 3, type = 'card') {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = this.skeleton(count, type);
  },

  // ── Modal ───────────────────────────────────────────────────
  modal({ title, body, confirmText = 'Confirm', cancelText = 'Cancel',
          onConfirm, onCancel, danger = false }) {
    this.closeModal();
    const m = document.createElement('div');
    m.id = 'railease-modal';
    m.className = 'modal-overlay';
    m.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-x" id="modal-close-x">×</button>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-footer">
          <button class="btn btn-ghost" id="modal-cancel">${cancelText}</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="modal-confirm">${confirmText}</button>
        </div>
      </div>`;
    document.body.appendChild(m);
    requestAnimationFrame(() => m.classList.add('modal-show'));

    const close = () => { m.classList.remove('modal-show'); setTimeout(() => m.remove(), 250); };
    document.getElementById('modal-close-x').onclick = () => { close(); onCancel && onCancel(); };
    document.getElementById('modal-cancel').onclick   = () => { close(); onCancel && onCancel(); };
    document.getElementById('modal-confirm').onclick  = () => { close(); onConfirm && onConfirm(); };
    m.addEventListener('click', e => { if (e.target === m) { close(); onCancel && onCancel(); } });
  },

  closeModal() {
    const m = document.getElementById('railease-modal');
    if (m) m.remove();
  },

  // ── Spinner (inline) ────────────────────────────────────────
  spinner(size = 24) {
    return `<span class="spinner" style="width:${size}px;height:${size}px"></span>`;
  },

  // ── Error State ─────────────────────────────────────────────
  errorState(containerId, message, onRetry) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="empty-state error-state">
        <div class="empty-icon">⚠️</div>
        <h3>Something went wrong</h3>
        <p>${message}</p>
        ${onRetry ? `<button class="btn btn-primary mt-2" id="retry-btn">Try Again</button>` : ''}
      </div>`;
    if (onRetry) document.getElementById('retry-btn')?.addEventListener('click', onRetry);
  },

  // ── Empty State ─────────────────────────────────────────────
  emptyState(containerId, { icon = '🔍', title = 'Nothing found', message = '' } = {}) {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <h3>${title}</h3>
        <p>${message}</p>
      </div>`;
  },

  // ── Badge ───────────────────────────────────────────────────
  badge(text) {
    const map = {
      'CNF': 'badge-green', 'CONFIRMED': 'badge-green',
      'RAC': 'badge-yellow',
      'WL':  'badge-red', 'WAITLIST': 'badge-red',
      'CAN': 'badge-grey', 'CANCELLED': 'badge-grey',
      'UPCOMING': 'badge-blue', 'COMPLETED': 'badge-green',
    };
    const cls = map[String(text).toUpperCase()] || 'badge-grey';
    return `<span class="badge ${cls}">${text}</span>`;
  },

  // ── Availability Badge ──────────────────────────────────────
  availBadge(avail) {
    if (!avail || avail === 'NA') return `<span class="avail-badge avail-na">N/A</span>`;
    const s = String(avail).toUpperCase();
    let cls = 'avail-na', label = avail;
    if (s.startsWith('AVAIL') || (/^\d+$/.test(s) && parseInt(s) > 0)) { cls = 'avail-green'; label = avail; }
    else if (s.startsWith('RAC')) cls = 'avail-yellow';
    else if (s.startsWith('WL') || s.startsWith('PQWL')) cls = 'avail-red';
    return `<span class="avail-badge ${cls}">${label}</span>`;
  },

  // ── Offline Banner ──────────────────────────────────────────
  watchOffline() {
    const show = () => {
      if (!document.getElementById('offline-banner')) {
        const b = document.createElement('div');
        b.id = 'offline-banner';
        b.className = 'offline-banner';
        b.innerHTML = '📡 You are offline. Some features may not work.';
        document.body.prepend(b);
      }
    };
    const hide = () => document.getElementById('offline-banner')?.remove();
    window.addEventListener('offline', show);
    window.addEventListener('online',  hide);
    if (!navigator.onLine) show();
  },

  // ── Set loading on a button ──────────────────────────────────
  btnLoad(btn, loading = true, text = 'Loading…') {
    if (!btn) return;
    if (loading) {
      btn.dataset.origText = btn.textContent;
      btn.disabled = true;
      btn.innerHTML = `${this.spinner(16)} ${text}`;
    } else {
      btn.disabled = false;
      btn.textContent = btn.dataset.origText || 'Submit';
    }
  },

  // ── Active nav link ──────────────────────────────────────────
  setActiveNav(page) {
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.classList.toggle('active', el.dataset.nav === page);
    });
  },

  // ── Confetti (payment success) ───────────────────────────────
  confetti() {
    const colors = ['#1a237e','#ff6f00','#2e7d32','#c62828','#0288d1','#f9a825'];
    for (let i = 0; i < 80; i++) {
      const c = document.createElement('div');
      c.className = 'confetti-piece';
      c.style.cssText = `
        left:${Math.random()*100}vw;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        animation-delay:${Math.random()*2}s;
        animation-duration:${2+Math.random()*2}s;
        width:${6+Math.random()*8}px;
        height:${6+Math.random()*8}px;
        border-radius:${Math.random()>0.5?'50%':'2px'};`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4500);
    }
  },

  // ── Format delay label ───────────────────────────────────────
  delayBadge(minutes) {
    if (!minutes || minutes <= 0) return '<span class="delay-badge delay-ok">On Time</span>';
    return `<span class="delay-badge delay-late">+${minutes} min late</span>`;
  },

  // ── Progress bar ─────────────────────────────────────────────
  progressBar(pct, color = 'var(--primary)') {
    return `<div class="progress-track">
      <div class="progress-fill" style="width:${Math.min(100,pct)}%;background:${color}"></div>
    </div>`;
  },

  // ── Days of week display ─────────────────────────────────────
  runDays(days) {
    // days: "1000001" → "Mon Sun"
    const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    if (!days) return '';
    return [...String(days)].map((d,i) => d === '1'
      ? `<span class="day-pill active">${labels[i]}</span>`
      : `<span class="day-pill">${labels[i]}</span>`
    ).join('');
  },

  // ── Station Autocomplete Dropdown ────────────────────────────
  initStationAutocomplete(inputEl) {
    if (!inputEl) return;
    
    // Create autocomplete wrapper & container
    const wrapper = document.createElement('div');
    wrapper.className = 'autocomplete-wrapper';
    inputEl.parentNode.insertBefore(wrapper, inputEl);
    wrapper.appendChild(inputEl);
    
    const dropdown = document.createElement('div');
    dropdown.className = 'autocomplete-dropdown';
    wrapper.appendChild(dropdown);
    
    let activeIndex = -1;
    
    const showDropdown = () => {
      const val = inputEl.value.trim().toLowerCase();
      let matches = [];
      if (!val) {
        // Show first 10 popular stations
        matches = STATIONS.slice(0, 10);
      } else {
        // Filter stations matching code or name
        matches = STATIONS.filter(s => 
          s.code.toLowerCase().includes(val) || 
          s.name.toLowerCase().includes(val)
        );
      }
      
      if (matches.length === 0) {
        dropdown.innerHTML = '<div class="autocomplete-no-results">No stations found</div>';
      } else {
        dropdown.innerHTML = matches.map((m, idx) => `
          <div class="autocomplete-item" data-code="${m.code}" data-name="${m.name}" data-idx="${idx}">
            <span class="ac-icon">🚉</span>
            <span class="ac-code">${m.code}</span>
            <span class="ac-sep">-</span>
            <span class="ac-name">${m.name}</span>
          </div>
        `).join('');
      }
      dropdown.classList.add('show');
      activeIndex = -1;
    };
    
    const hideDropdown = () => {
      dropdown.classList.remove('show');
    };
    
    // Click / input events
    inputEl.addEventListener('focus', showDropdown);
    inputEl.addEventListener('input', showDropdown);
    
    // Close when clicking outside
    document.addEventListener('click', e => {
      if (!wrapper.contains(e.target)) {
        hideDropdown();
      }
    });
    
    // Selecting items
    dropdown.addEventListener('click', e => {
      const item = e.target.closest('.autocomplete-item');
      if (item) {
        const code = item.dataset.code;
        const name = item.dataset.name;
        inputEl.value = `${code} - ${name}`;
        inputEl.dispatchEvent(new Event('change'));
        hideDropdown();
      }
    });
    
    // Keydown event for keyboard navigation
    inputEl.addEventListener('keydown', e => {
      const items = dropdown.querySelectorAll('.autocomplete-item');
      if (!dropdown.classList.contains('show')) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          showDropdown();
        }
        return;
      }
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        items.forEach((item, idx) => {
          item.classList.toggle('active', idx === activeIndex);
          if (idx === activeIndex) item.scrollIntoView({ block: 'nearest' });
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        items.forEach((item, idx) => {
          item.classList.toggle('active', idx === activeIndex);
          if (idx === activeIndex) item.scrollIntoView({ block: 'nearest' });
        });
      } else if (e.key === 'Enter') {
        if (activeIndex >= 0 && activeIndex < items.length) {
          e.preventDefault();
          const item = items[activeIndex];
          const code = item.dataset.code;
          const name = item.dataset.name;
          inputEl.value = `${code} - ${name}`;
          inputEl.dispatchEvent(new Event('change'));
          hideDropdown();
        }
      } else if (e.key === 'Escape') {
        hideDropdown();
      }
    });
  },
};

// Start offline watcher on all pages
document.addEventListener('DOMContentLoaded', () => UI.watchOffline());
