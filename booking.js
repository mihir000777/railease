// ============================================================
// RailEase — Booking Flow Logic
// Manages booking state across pages via sessionStorage
// ============================================================

const Booking = {
  STATE_KEY: 'railease_booking',

  // ── Save / load state ───────────────────────────────────────
  save(data) {
    const current = this.load();
    sessionStorage.setItem(this.STATE_KEY, JSON.stringify({ ...current, ...data }));
  },

  load() {
    try { return JSON.parse(sessionStorage.getItem(this.STATE_KEY)) || {}; }
    catch { return {}; }
  },

  clear() { sessionStorage.removeItem(this.STATE_KEY); },

  // ── Step 1: Start booking from search results ────────────────
  start(train, from, to, date, cls, quota) {
    this.save({ train, from, to, date, cls, quota, step: 'seats' });
    window.location.href = `seats.html?train=${train.TrainNo}&from=${from}&to=${to}&date=${date}&class=${cls}&quota=${quota}`;
  },

  // ── Step 2: Seats selected → go to passengers ───────────────
  seatsSelected(seats, fare) {
    this.save({ seats, fare, step: 'passengers' });
    window.location.href = 'passenger.html';
  },

  // ── Step 3: Passengers filled → go to payment ───────────────
  passengersSet(passengers, extras) {
    this.save({ passengers, extras, step: 'payment' });
    window.location.href = 'payment.html';
  },

  // ── Step 4: Process payment (mock) ──────────────────────────
  async processPayment(method, promoCode) {
    const state = this.load();
    const pnr   = Helpers.generatePNR();
    const txnId = 'TXN' + Date.now();

    // Calculate final fare
    let fare    = state.fare?.base || 0;
    const gst   = Math.round(fare * 0.05);
    const svc   = 30;
    const ins   = state.extras?.insurance ? 45 * (state.passengers?.length || 1) : 0;
    let discount = 0;
    if (promoCode === 'RAIL10') discount = Math.round(fare * 0.10);
    if (promoCode === 'FIRST')  discount = 100;
    const total = fare + gst + svc + ins - discount;

    const userId = Auth.getUser()?.id;
    const isValidUuid = userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId);

    const booking = {
      user_id:      isValidUuid ? userId : null,
      pnr,
      train_no:     state.train?.TrainNo,
      train_name:   state.train?.TrainName,
      journey_date: state.date,
      from_stn:     state.from,
      to_stn:       state.to,
      class:        state.cls,
      quota:        state.quota,
      status:       'CONFIRMED',
      total_fare:   total,
      booked_at:    new Date().toISOString(),
    };

    const passengerRows = (state.passengers || []).map((p, i) => ({
      booking_id:  null,               // filled after booking saved
      name:        p.name,
      age:         parseInt(p.age),
      gender:      p.gender,
      berth_pref:  p.berthPref,
      seat_no:     state.seats?.[i] || null,
      status:      'CNF',
      id_type:     p.idType,
      id_no:       p.idNo,
    }));

    const payment = {
      booking_id:     null,
      amount:         total,
      method,
      transaction_id: txnId,
      status:         'SUCCESS',
      paid_at:        new Date().toISOString(),
    };

    // Save to Supabase (best effort)
    try {
      const { data: b } = await DB.saveBooking(booking);
      if (b?.id) {
        passengerRows.forEach(p => p.booking_id = b.id);
        payment.booking_id = b.id;
        await DB.savePassengers(passengerRows);
        await DB.savePayment(payment);
      }
    } catch (e) { console.warn('DB save failed (demo mode):', e); }

    // Always save locally for ticket display
    this.save({ pnr, txnId, total, booking, passengerRows, payment, step: 'done' });
    return { pnr, txnId, total, booking };
  },

  // ── Fare breakdown ───────────────────────────────────────────
  fareBreakdown(baseFare, passengerCount = 1, insurance = false, promoCode = '') {
    const base     = baseFare * passengerCount;
    const gst      = Math.round(base * 0.05);
    const svc      = 30;
    const ins      = insurance ? 45 * passengerCount : 0;
    let   discount = 0;
    if (promoCode === 'RAIL10') discount = Math.round(base * 0.10);
    if (promoCode === 'FIRST')  discount = 100;
    const total    = base + gst + svc + ins - discount;
    return { base, gst, svc, ins, discount, total };
  },

  // ── Cancel booking ───────────────────────────────────────────
  async cancel(bookingId) {
    return DB.cancelBooking(bookingId);
  },
};
