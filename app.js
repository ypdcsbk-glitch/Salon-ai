/* ============================================
   ADEEMAH'S SALON — app.js
   In-memory "backend" with localStorage persistence
   ============================================ */

// ============ DATABASE (localStorage-backed) ============

const DB = {
  get(key) {
    try { return JSON.parse(localStorage.getItem('adeemah_' + key)) || []; }
    catch { return []; }
  },
  set(key, data) {
    try { localStorage.setItem('adeemah_' + key, JSON.stringify(data)); }
    catch(e) { console.warn('Storage unavailable:', e); }
  },
  nextId(arr) { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; }
};

// ============ SEED DATA ============

function seedIfEmpty() {
  if (!DB.get('services').length) {
    DB.set('services', [
      { id:1, name:'Classic Hair Cut', category:'Hair', price:800, duration:30, desc:'Precision cut tailored to your face shape and style.', icon:'✂️' },
      { id:2, name:'Hair Coloring', category:'Hair', price:3500, duration:120, desc:'Full color, highlights, balayage, or ombre — your choice.', icon:'🎨' },
      { id:3, name:'Bridal Package', category:'Bridal', price:12000, duration:240, desc:'Complete bridal makeover: hair, makeup, and nails.', icon:'👰' },
      { id:4, name:'Facial Treatment', category:'Skin', price:2200, duration:60, desc:'Deep cleanse, exfoliation, and hydrating mask.', icon:'✨' },
      { id:5, name:'Nail Art & Extension', category:'Nails', price:1800, duration:90, desc:'Gel nails, nail art, and extensions.', icon:'💅' },
      { id:6, name:'Beard Styling', category:'Beard', price:600, duration:30, desc:'Shape, trim, and style with hot towel treatment.', icon:'🧔' },
      { id:7, name:'Hair Spa', category:'Hair', price:2500, duration:75, desc:'Deep conditioning, scalp massage, and steam therapy.', icon:'🌿' },
      { id:8, name:'Threading & Waxing', category:'Skin', price:500, duration:30, desc:'Eyebrow threading, full-face, and body waxing.', icon:'🌸' },
    ]);
  }
  if (!DB.get('offers').length) {
    DB.set('offers', [
      { id:1, title:'Bridal Bliss Package', discount:'25% Off', desc:'Full bridal prep: hair, makeup, nails, facial — everything you need for your big day.', origPrice:16000, offerPrice:12000, validUntil:'2025-12-31' },
      { id:2, title:'Weekend Glow Deal', discount:'30% Off', desc:'Facial + hair spa + threading combo. Weekend special every Saturday & Sunday.', origPrice:5200, offerPrice:3640, validUntil:'2025-11-30' },
      { id:3, title:'Student Special', discount:'15% Off', desc:'Any single service for students with valid ID. Look fabulous without breaking the bank.', origPrice:null, offerPrice:null, validUntil:'2025-12-31', isPercent:true },
      { id:4, title:'Refer a Friend', discount:'20% Off', desc:'Bring a friend for their first visit and both of you get 20% off any service.', origPrice:null, offerPrice:null, validUntil:'2025-12-31', isPercent:true },
    ]);
  }
  if (!DB.get('gallery').length) {
    DB.set('gallery', [
      { id:1, url:'', caption:'Elegant Bridal Updo', category:'Bridal', emoji:'👰' },
      { id:2, url:'', caption:'Balayage Transformation', category:'Before/After', emoji:'🎨' },
      { id:3, url:'', caption:'Glam Curls', category:'Hair', emoji:'🌀' },
      { id:4, url:'', caption:'Gel Nail Art', category:'Nails', emoji:'💅' },
      { id:5, url:'', caption:'Salon Interior', category:'Salon', emoji:'✨' },
      { id:6, url:'', caption:'Before & After Hair Color', category:'Before/After', emoji:'⭐' },
    ]);
  }
}

// ============ PAGE NAVIGATION ============

function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page)?.classList.add('active');
  document.querySelectorAll('.main-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'home') renderHome();
  if (page === 'services') renderServices();
  if (page === 'booking') { renderBookingSelect(); renderAppointmentsList(); }
  if (page === 'offers') renderOffers();
  if (page === 'contact') renderContactMessages();
  if (page === 'admin') renderAdminDashboard();
}

function toggleMenu() {
  const nav = document.getElementById('mobile-nav');
  nav.classList.toggle('open');
}

// ============ RENDER HOME ============

function renderHome() {
  renderStrip();
  renderHomeGallery();
}

function renderStrip() {
  const services = DB.get('services');
  const el = document.getElementById('strip-services');
  if (!el) return;
  el.innerHTML = services.map(s =>
    `<div class="strip-item">${s.icon} ${s.name}</div>`
  ).join('');
}

function renderHomeGallery() {
  const gallery = DB.get('gallery');
  const el = document.getElementById('home-gallery');
  if (!el) return;
  el.innerHTML = gallery.map(item => `
    <div class="gallery-card">
      ${item.url
        ? `<img src="${escHtml(item.url)}" alt="${escHtml(item.caption)}" loading="lazy"/>`
        : `<div class="gallery-placeholder">${item.emoji || '📷'}<span>${escHtml(item.caption)}</span></div>`
      }
      <div class="gallery-caption">${escHtml(item.caption)}</div>
    </div>
  `).join('');
}

// ============ RENDER SERVICES ============

function renderServices() {
  const services = DB.get('services');
  const el = document.getElementById('services-grid');
  if (!el) return;
  el.innerHTML = services.map(s => `
    <div class="service-card">
      <div class="service-icon">${s.icon || '💇'}</div>
      <div class="service-cat">${s.category}</div>
      <div class="service-name">${escHtml(s.name)}</div>
      <div class="service-desc">${escHtml(s.desc)}</div>
      <div class="service-footer">
        <div>
          <div class="service-price">PKR ${s.price?.toLocaleString()}</div>
          <div class="service-dur">${s.duration} min</div>
        </div>
        <button class="service-book-btn" onclick="showPage('booking')">Book →</button>
      </div>
    </div>
  `).join('');
}

// ============ BOOKING SYSTEM ============

function renderBookingSelect() {
  const services = DB.get('services');
  const sel = document.getElementById('b-service');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Choose a service --</option>' +
    services.map(s => `<option value="${s.name}">${s.name} — PKR ${s.price?.toLocaleString()}</option>`).join('');
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('b-date');
  if (dateInput) dateInput.min = today;
}

function submitBooking() {
  const name    = document.getElementById('b-name')?.value.trim();
  const phone   = document.getElementById('b-phone')?.value.trim();
  const service = document.getElementById('b-service')?.value;
  const date    = document.getElementById('b-date')?.value;
  const time    = document.getElementById('b-time')?.value;
  const notes   = document.getElementById('b-notes')?.value.trim();
  const errEl   = document.getElementById('booking-error');

  errEl.classList.add('hidden');
  const errors = [];
  if (!name)    errors.push('Full name is required.');
  if (!phone)   errors.push('Phone number is required.');
  if (!service) errors.push('Please select a service.');
  if (!date)    errors.push('Please choose a date.');
  if (!time)    errors.push('Please choose a time.');

  if (errors.length) {
    errEl.textContent = errors[0];
    errEl.classList.remove('hidden');
    return;
  }

  const appointments = DB.get('appointments');
  const newAppt = {
    id: DB.nextId(appointments),
    name, phone, service, date, time, notes,
    status: 'Confirmed',
    createdAt: new Date().toLocaleString()
  };
  appointments.push(newAppt);
  DB.set('appointments', appointments);

  document.getElementById('booking-form-container').classList.add('hidden');
  document.getElementById('booking-success').classList.remove('hidden');
  document.getElementById('booking-confirm-text').textContent =
    `${name}, your appointment for ${service} is confirmed on ${formatDate(date)} at ${time}.`;

  renderAppointmentsList();
}

function resetBooking() {
  document.getElementById('booking-form-container').classList.remove('hidden');
  document.getElementById('booking-success').classList.add('hidden');
  ['b-name','b-phone','b-notes'].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
  ['b-service','b-time'].forEach(id => { const el = document.getElementById(id); if(el) el.selectedIndex=0; });
  document.getElementById('b-date').value = '';
}

function renderAppointmentsList() {
  const appointments = DB.get('appointments');
  const el = document.getElementById('appointments-list');
  if (!el) return;
  if (!appointments.length) { el.innerHTML = '<p style="color:var(--muted);font-size:14px">No appointments yet.</p>'; return; }
  el.innerHTML = [...appointments].reverse().slice(0, 6).map(a => `
    <div class="appointment-row">
      <div class="appointment-info">
        <div class="appointment-name">${escHtml(a.name)}</div>
        <div class="appointment-details">${escHtml(a.service)} · ${formatDate(a.date)} · ${a.time}</div>
      </div>
      <div class="appointment-badge">${a.status}</div>
    </div>
  `).join('');
}

// ============ RENDER OFFERS ============

function renderOffers() {
  const offers = DB.get('offers');
  const el = document.getElementById('offers-grid');
  if (!el) return;
  el.innerHTML = offers.map(o => `
    <div class="offer-card">
      <div class="offer-card-top">
        <div class="offer-discount">${escHtml(o.discount)}</div>
        <div class="offer-title">${escHtml(o.title)}</div>
      </div>
      <div class="offer-card-body">
        <div class="offer-desc">${escHtml(o.desc)}</div>
        ${(o.origPrice && o.offerPrice) ? `
          <div class="offer-pricing">
            <div class="offer-new-price">PKR ${o.offerPrice.toLocaleString()}</div>
            <div class="offer-old-price">PKR ${o.origPrice.toLocaleString()}</div>
          </div>` : `<div style="margin-bottom:16px"></div>`}
        ${o.validUntil ? `<div class="offer-valid">Valid until: <strong>${formatDate(o.validUntil)}</strong></div>` : ''}
        <button class="btn-primary" onclick="showPage('booking')">Claim Offer</button>
      </div>
    </div>
  `).join('');
}

// ============ CONTACT ============

function submitContact() {
  const name  = document.getElementById('c-name')?.value.trim();
  const email = document.getElementById('c-email')?.value.trim();
  const msg   = document.getElementById('c-msg')?.value.trim();
  const errEl = document.getElementById('contact-error');

  errEl.classList.add('hidden');
  const errors = [];
  if (!name)  errors.push('Name is required.');
  if (!email || !email.includes('@')) errors.push('Valid email is required.');
  if (!msg)   errors.push('Message is required.');

  if (errors.length) {
    errEl.textContent = errors[0];
    errEl.classList.remove('hidden');
    return;
  }

  const messages = DB.get('messages');
  messages.push({ id: DB.nextId(messages), name, email, msg, createdAt: new Date().toLocaleString() });
  DB.set('messages', messages);

  document.getElementById('contact-form-container').classList.add('hidden');
  document.getElementById('contact-success').classList.remove('hidden');
  renderContactMessages();
}

function resetContact() {
  document.getElementById('contact-form-container').classList.remove('hidden');
  document.getElementById('contact-success').classList.add('hidden');
  ['c-name','c-email','c-msg'].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
}

function renderContactMessages() {
  const messages = DB.get('messages');
  const el = document.getElementById('messages-list');
  if (!el) return;
  if (!messages.length) { el.innerHTML = '<p style="color:var(--muted);font-size:14px">No messages yet.</p>'; return; }
  el.innerHTML = [...messages].reverse().slice(0, 5).map(m => `
    <div class="message-row">
      <div class="message-header">
        <span class="message-sender">${escHtml(m.name)} (${escHtml(m.email)})</span>
        <span class="message-time">${m.createdAt}</span>
      </div>
      <div class="message-text">${escHtml(m.msg)}</div>
    </div>
  `).join('');
}

// ============ ADMIN AUTH ============

let adminLoggedIn = false;
const ADMIN_CREDS = { user: 'admin', pass: 'salon2024' };

function adminLogin() {
  const user = document.getElementById('admin-user')?.value;
  const pass = document.getElementById('admin-pass')?.value;
  const errEl = document.getElementById('admin-error');
  errEl.classList.add('hidden');

  if (user === ADMIN_CREDS.user && pass === ADMIN_CREDS.pass) {
    adminLoggedIn = true;
    document.getElementById('admin-login-wrap').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.remove('hidden');
    renderAdminDashboard();
  } else {
    errEl.textContent = 'Invalid username or password.';
    errEl.classList.remove('hidden');
  }
}

function adminLogout() {
  adminLoggedIn = false;
  document.getElementById('admin-login-wrap').classList.remove('hidden');
  document.getElementById('admin-dashboard').classList.add('hidden');
  document.getElementById('admin-user').value = '';
  document.getElementById('admin-pass').value = '';
}

function renderAdminDashboard() {
  if (!adminLoggedIn) return;
  renderAdminStats();
  renderAdminServices();
  renderAdminOffers();
  renderAdminGallery();
  renderAdminAppointments();
  renderAdminMessages();
}

function renderAdminStats() {
  const el = document.getElementById('admin-stats');
  if (!el) return;
  const counts = {
    services: DB.get('services').length,
    offers: DB.get('offers').length,
    appointments: DB.get('appointments').length,
    messages: DB.get('messages').length,
    gallery: DB.get('gallery').length,
  };
  el.innerHTML = [
    { label: 'Services', num: counts.services },
    { label: 'Active Offers', num: counts.offers },
    { label: 'Appointments', num: counts.appointments },
    { label: 'Messages', num: counts.messages },
    { label: 'Gallery Items', num: counts.gallery },
  ].map(s => `
    <div class="admin-stat">
      <div class="admin-stat-num">${s.num}</div>
      <div class="admin-stat-label">${s.label}</div>
    </div>
  `).join('');
}

// ---- Admin: Services ----
function toggleAddService() {
  const el = document.getElementById('add-service-form');
  el.classList.toggle('hidden');
}

function addService() {
  const name  = document.getElementById('sv-name')?.value.trim();
  const cat   = document.getElementById('sv-cat')?.value;
  const price = parseInt(document.getElementById('sv-price')?.value);
  const dur   = parseInt(document.getElementById('sv-dur')?.value);
  const desc  = document.getElementById('sv-desc')?.value.trim();
  if (!name || !price) { alert('Name and price are required.'); return; }
  const catIcons = { Hair:'✂️', Skin:'✨', Nails:'💅', Bridal:'👰', Beard:'🧔' };
  const services = DB.get('services');
  services.push({ id: DB.nextId(services), name, category: cat, price, duration: dur||30, desc, icon: catIcons[cat]||'💇' });
  DB.set('services', services);
  ['sv-name','sv-price','sv-dur','sv-desc'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  toggleAddService();
  renderAdminServices();
  renderAdminStats();
}

function deleteService(id) {
  if (!confirm('Delete this service?')) return;
  DB.set('services', DB.get('services').filter(s => s.id !== id));
  renderAdminServices();
  renderAdminStats();
}

function renderAdminServices() {
  const el = document.getElementById('admin-services-list');
  if (!el) return;
  const services = DB.get('services');
  if (!services.length) { el.innerHTML = '<p style="color:var(--muted)">No services yet.</p>'; return; }
  el.innerHTML = services.map(s => `
    <div class="admin-row">
      <div class="admin-row-info">
        <div class="admin-row-name">${s.icon} ${escHtml(s.name)}</div>
        <div class="admin-row-meta">${s.category} · PKR ${s.price?.toLocaleString()} · ${s.duration} min · ${escHtml(s.desc)}</div>
      </div>
      <div class="admin-row-actions">
        <button class="del-btn" onclick="deleteService(${s.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

// ---- Admin: Offers ----
function toggleAddOffer() {
  const el = document.getElementById('add-offer-form');
  el.classList.toggle('hidden');
}

function addOffer() {
  const title = document.getElementById('of-title')?.value.trim();
  const disc  = document.getElementById('of-disc')?.value.trim();
  const desc  = document.getElementById('of-desc')?.value.trim();
  const orig  = parseInt(document.getElementById('of-orig')?.value) || null;
  const price = parseInt(document.getElementById('of-price')?.value) || null;
  const valid = document.getElementById('of-valid')?.value;
  if (!title || !disc) { alert('Title and discount are required.'); return; }
  const offers = DB.get('offers');
  offers.push({ id: DB.nextId(offers), title, discount: disc, desc, origPrice: orig, offerPrice: price, validUntil: valid });
  DB.set('offers', offers);
  ['of-title','of-disc','of-desc','of-orig','of-price','of-valid'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  toggleAddOffer();
  renderAdminOffers();
  renderAdminStats();
}

function deleteOffer(id) {
  if (!confirm('Delete this offer?')) return;
  DB.set('offers', DB.get('offers').filter(o => o.id !== id));
  renderAdminOffers();
  renderAdminStats();
}

function renderAdminOffers() {
  const el = document.getElementById('admin-offers-list');
  if (!el) return;
  const offers = DB.get('offers');
  if (!offers.length) { el.innerHTML = '<p style="color:var(--muted)">No offers yet.</p>'; return; }
  el.innerHTML = offers.map(o => `
    <div class="admin-row">
      <div class="admin-row-info">
        <div class="admin-row-name">${escHtml(o.title)} — ${escHtml(o.discount)}</div>
        <div class="admin-row-meta">${o.offerPrice ? `PKR ${o.offerPrice.toLocaleString()}` : 'Percentage deal'} · Valid: ${o.validUntil ? formatDate(o.validUntil) : 'N/A'}</div>
      </div>
      <div class="admin-row-actions">
        <button class="del-btn" onclick="deleteOffer(${o.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

// ---- Admin: Gallery ----
function toggleAddGallery() {
  const el = document.getElementById('add-gallery-form');
  el.classList.toggle('hidden');
}

function addGalleryItem() {
  const url = document.getElementById('g-url')?.value.trim();
  const cap = document.getElementById('g-cap')?.value.trim();
  const cat = document.getElementById('g-cat')?.value;
  if (!cap) { alert('Caption is required.'); return; }
  const catEmojis = { Hair:'✂️', 'Before/After':'⭐', Bridal:'👰', Salon:'✨', Nails:'💅' };
  const gallery = DB.get('gallery');
  gallery.push({ id: DB.nextId(gallery), url, caption: cap, category: cat, emoji: catEmojis[cat]||'📷' });
  DB.set('gallery', gallery);
  ['g-url','g-cap'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  toggleAddGallery();
  renderAdminGallery();
  renderAdminStats();
}

function deleteGalleryItem(id) {
  if (!confirm('Remove this gallery item?')) return;
  DB.set('gallery', DB.get('gallery').filter(g => g.id !== id));
  renderAdminGallery();
  renderAdminStats();
}

function renderAdminGallery() {
  const el = document.getElementById('admin-gallery-list');
  if (!el) return;
  const gallery = DB.get('gallery');
  if (!gallery.length) { el.innerHTML = '<p style="color:var(--muted)">No gallery items yet.</p>'; return; }
  el.innerHTML = gallery.map(g => `
    <div class="admin-gallery-item">
      ${g.url
        ? `<img src="${escHtml(g.url)}" alt="${escHtml(g.caption)}" style="width:100%;height:100%;object-fit:cover"/>`
        : `<div class="admin-gallery-placeholder">${g.emoji || '📷'}<small>${escHtml(g.caption)}</small></div>`
      }
      <button class="del-btn" onclick="deleteGalleryItem(${g.id})">✕</button>
      <div class="g-label">${escHtml(g.caption)}</div>
    </div>
  `).join('');
}

// ---- Admin: Appointments & Messages ----
function renderAdminAppointments() {
  const el = document.getElementById('admin-appointments-list');
  if (!el) return;
  const appts = DB.get('appointments');
  if (!appts.length) { el.innerHTML = '<p style="color:var(--muted)">No appointments yet.</p>'; return; }
  el.innerHTML = [...appts].reverse().map(a => `
    <div class="admin-row">
      <div class="admin-row-info">
        <div class="admin-row-name">${escHtml(a.name)} · ${escHtml(a.phone)}</div>
        <div class="admin-row-meta">${escHtml(a.service)} · ${formatDate(a.date)} at ${a.time}</div>
        ${a.notes ? `<div class="admin-row-meta">Note: ${escHtml(a.notes)}</div>` : ''}
      </div>
      <div class="admin-row-actions">
        <span class="appointment-badge">${a.status}</span>
        <button class="del-btn" onclick="deleteAppointment(${a.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

function deleteAppointment(id) {
  if (!confirm('Delete this appointment?')) return;
  DB.set('appointments', DB.get('appointments').filter(a => a.id !== id));
  renderAdminAppointments();
  renderAdminStats();
}

function renderAdminMessages() {
  const el = document.getElementById('admin-messages-list');
  if (!el) return;
  const msgs = DB.get('messages');
  if (!msgs.length) { el.innerHTML = '<p style="color:var(--muted)">No messages yet.</p>'; return; }
  el.innerHTML = [...msgs].reverse().map(m => `
    <div class="admin-row">
      <div class="admin-row-info">
        <div class="admin-row-name">${escHtml(m.name)} (${escHtml(m.email)})</div>
        <div class="admin-row-meta">${m.createdAt}</div>
        <div class="admin-row-meta">${escHtml(m.msg)}</div>
      </div>
      <div class="admin-row-actions">
        <button class="del-btn" onclick="deleteMessage(${m.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

function deleteMessage(id) {
  if (!confirm('Delete this message?')) return;
  DB.set('messages', DB.get('messages').filter(m => m.id !== id));
  renderAdminMessages();
  renderAdminStats();
}

// ---- Admin: Tab switching ----
function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId)?.classList.add('active');
  btn.classList.add('active');
}

// ============ UTILITIES ============

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-PK', { day:'numeric', month:'long', year:'numeric' });
  } catch { return dateStr; }
}

// ============ INIT ============

document.addEventListener('DOMContentLoaded', () => {
  seedIfEmpty();
  showPage('home');
});
