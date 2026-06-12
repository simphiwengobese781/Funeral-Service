// ── MK Funeral Service – Admin Dashboard App ──
// supabase.js is loaded before this file in index.html

// ── ADMIN AUTH GUARD ──────────────────────────────────────────
// requireAuth() is defined in supabase.js
const ADMIN_USER = (typeof requireAuth === 'function') ? requireAuth('admin') : null;
if (typeof requireAuth === 'function' && !ADMIN_USER) {
  throw new Error('Not authenticated as admin');
}

const USE_API = false;              // ← change to true once Node backend is running
const API     = 'http://localhost:3000/api';

// ── LOCAL SAMPLE DATA (used when USE_API = false) ────────────
const LOCAL = {
  bookings: [
    { id:1, booking_ref:'BK-001', deceased_name:'Sipho Dlamini',   contact_name:'Nomsa Dlamini',  contact_phone:'082 111 2222', branch:'Stanger',       funeral_date:'2026-05-26', funeral_time:'10:00:00', package:'Standard Package',     status:'Confirmed' },
    { id:2, booking_ref:'BK-002', deceased_name:'Thandi Mkhize',   contact_name:'Bongani Mkhize', contact_phone:'083 333 4444', branch:'Pongola',        funeral_date:'2026-05-27', funeral_time:'09:00:00', package:'Premium Package',      status:'Pending'   },
    { id:3, booking_ref:'BK-003', deceased_name:'Jacob Nkosi',     contact_name:'Lindiwe Nkosi',  contact_phone:'071 555 6666', branch:'Kwa Maphumulo',  funeral_date:'2026-05-28', funeral_time:'11:00:00', package:'Full Service Package', status:'Confirmed' },
    { id:4, booking_ref:'BK-004', deceased_name:'Ruth Zulu',       contact_name:'Patrick Zulu',   contact_phone:'064 777 8888', branch:'Kraan Skop',     funeral_date:'2026-05-30', funeral_time:'08:30:00', package:'Basic Package',        status:'Confirmed' },
    { id:5, booking_ref:'BK-005', deceased_name:'Emmanuel Cele',   contact_name:'Grace Cele',     contact_phone:'060 999 0000', branch:'Swaziland',      funeral_date:'2026-06-02', funeral_time:'10:30:00', package:'Standard Package',     status:'Pending'   },
  ],
  clients: [
    { id:1, full_name:'Nomsa Dlamini',  phone:'082 111 2222', address:'45 Stanger St, Stanger',         branch_name:'Stanger',       services_used:2 },
    { id:2, full_name:'Bongani Mkhize', phone:'083 333 4444', address:'12 Main Rd, Pongola',             branch_name:'Pongola',       services_used:1 },
    { id:3, full_name:'Lindiwe Nkosi',  phone:'071 555 6666', address:'8 River Ave, Kwa Maphumulo',      branch_name:'Kwa Maphumulo', services_used:3 },
    { id:4, full_name:'Patrick Zulu',   phone:'064 777 8888', address:'3 Hill St, Kraan Skop',           branch_name:'Kraan Skop',    services_used:1 },
    { id:5, full_name:'Grace Cele',     phone:'060 999 0000', address:'22 Church Rd, Swaziland',         branch_name:'Swaziland',     services_used:2 },
    { id:6, full_name:'Thabo Sithole',  phone:'073 222 3333', address:'67 Beach Rd, Stanger',            branch_name:'Stanger',       services_used:1 },
  ],
  inventory: [
    { item_name:'Oak Coffin',       category:'Coffins', stanger:8,   maphumulo:4,  swaziland:6,   kranskop:2,  pongola:5,  min:3  },
    { item_name:'Pine Coffin',      category:'Coffins', stanger:12,  maphumulo:7,  swaziland:3,   kranskop:5,  pongola:8,  min:4  },
    { item_name:'Mahogany Coffin',  category:'Coffins', stanger:3,   maphumulo:1,  swaziland:2,   kranskop:1,  pongola:2,  min:2  },
    { item_name:'Large Event Tent', category:'Tents',   stanger:5,   maphumulo:2,  swaziland:4,   kranskop:1,  pongola:3,  min:2  },
    { item_name:'Small Gazebo',     category:'Tents',   stanger:10,  maphumulo:5,  swaziland:7,   kranskop:3,  pongola:6,  min:3  },
    { item_name:'Plastic Chairs',   category:'Chairs',  stanger:200, maphumulo:80, swaziland:120, kranskop:50, pongola:100,min:40 },
    { item_name:'Fold-up Tables',   category:'Chairs',  stanger:20,  maphumulo:8,  swaziland:12,  kranskop:5,  pongola:10, min:5  },
  ],
  payments: [
    { id:1, receipt_ref:'RC-001', client:'Nomsa Dlamini',  branch:'Stanger',       amount:9500,  payment_method:'EFT / Bank Transfer', payment_date:'2026-05-22', status:'Paid in Full' },
    { id:2, receipt_ref:'RC-002', client:'Bongani Mkhize', branch:'Pongola',        amount:7500,  payment_method:'Cash',                payment_date:'2026-05-21', status:'Deposit'      },
    { id:3, receipt_ref:'RC-003', client:'Lindiwe Nkosi',  branch:'Kwa Maphumulo',  amount:22000, payment_method:'Funeral Policy',      payment_date:'2026-05-20', status:'Paid in Full' },
    { id:4, receipt_ref:'RC-004', client:'Patrick Zulu',   branch:'Kraan Skop',     amount:5000,  payment_method:'Cash',                payment_date:'2026-05-19', status:'Outstanding'  },
    { id:5, receipt_ref:'RC-005', client:'Grace Cele',     branch:'Swaziland',      amount:4000,  payment_method:'Card (POS)',           payment_date:'2026-05-18', status:'Deposit'      },
  ],
  branches: [
    { id:1, branch_name:'Stanger',       total_bookings:8, total_revenue:28400, total_clients:42 },
    { id:2, branch_name:'Kwa Maphumulo', total_bookings:5, total_revenue:19200, total_clients:31 },
    { id:3, branch_name:'Swaziland',     total_bookings:4, total_revenue:15600, total_clients:28 },
    { id:4, branch_name:'Kraan Skop',    total_bookings:3, total_revenue:11000, total_clients:19 },
    { id:5, branch_name:'Pongola',       total_bookings:4, total_revenue:10000, total_clients:22 },
  ],
};

// ── API / LOCAL DATA LAYER ───────────────────────────────────
async function getData(endpoint) {
  if (!USE_API) return localGet(endpoint);
  const res  = await fetch(API + endpoint);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

async function postData(endpoint, body) {
  if (!USE_API) return localPost(endpoint, body);
  const res  = await fetch(API + endpoint, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

async function deleteData(endpoint) {
  if (!USE_API) return localDelete(endpoint);
  const res  = await fetch(API + endpoint, { method:'DELETE' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

// Local data handlers
function localGet(endpoint) {
  if (endpoint === '/bookings')         return LOCAL.bookings;
  if (endpoint === '/clients')          return LOCAL.clients;
  if (endpoint === '/branches')         return LOCAL.branches;
  if (endpoint === '/payments')         return LOCAL.payments;
  if (endpoint === '/inventory/summary') {
    return LOCAL.inventory.map(i => ({
      item_name:  i.item_name,
      category:   i.category,
      total_qty:  i.stanger + i.maphumulo + i.swaziland + i.kranskop + i.pongola,
      total_min:  i.min * 5,
      by_branch: { Stanger: i.stanger, 'Kwa Maphumulo': i.maphumulo, Swaziland: i.swaziland, 'Kraan Skop': i.kranskop, Pongola: i.pongola },
    }));
  }
  if (endpoint === '/inventory/alerts') {
    const alerts = [];
    LOCAL.inventory.forEach(i => {
      const branches = { Stanger: i.stanger, 'Kwa Maphumulo': i.maphumulo, Swaziland: i.swaziland, 'Kraan Skop': i.kranskop, Pongola: i.pongola };
      Object.entries(branches).forEach(([br, qty]) => {
        if (qty <= i.min) alerts.push({ item_name: i.item_name, branch_name: br, quantity: qty, min_level: i.min });
      });
    });
    return alerts;
  }
  if (endpoint === '/payments/stats') {
    const total    = LOCAL.payments.reduce((s,p) => p.status === 'Paid in Full' ? s + p.amount : s, 0);
    const outstanding = LOCAL.payments.reduce((s,p) => p.status === 'Outstanding' ? s + p.amount : s, 0);
    const week     = LOCAL.payments.reduce((s,p) => s + p.amount, 0);
    return { total_collected: total, total_outstanding: outstanding, this_week: week };
  }
  if (endpoint === '/dashboard') {
    const invSummary = localGet('/inventory/summary');
    return {
      stats: { activeBookings: LOCAL.bookings.filter(b => b.status !== 'Completed').length, totalClients: LOCAL.clients.length, monthRevenue: 84200, lowStockCount: localGet('/inventory/alerts').length },
      upcomingFunerals: LOCAL.bookings.slice(0,5),
      branchPerf: LOCAL.branches,
      recentPayments: LOCAL.payments.slice(0,4).map(p => ({ ...p, client: p.client, branch: p.branch })),
      inventorySummary: invSummary.slice(0,6),
    };
  }
  return [];
}

function localPost(endpoint, body) {
  if (endpoint === '/bookings') {
    const ref = 'BK-' + String(LOCAL.bookings.length + 1).padStart(3,'0');
    const branchObj = LOCAL.branches.find(b => b.id === body.branch_id) || {};
    LOCAL.bookings.unshift({ id: Date.now(), booking_ref: ref, ...body, branch: branchObj.branch_name || '—', package: body.package_name || '—', contact_name: body.contact_name || '—', contact_phone: body.contact_phone || '', status:'Pending' });
    return { booking_ref: ref };
  }
  if (endpoint === '/clients') {
    const branchObj = LOCAL.branches.find(b => b.id === body.branch_id) || {};
    LOCAL.clients.unshift({ id: Date.now(), ...body, branch_name: branchObj.branch_name || '—', services_used: 0 });
    return { id: Date.now() };
  }
  if (endpoint === '/inventory') {
    LOCAL.inventory.push({ item_name: body.item_name, category: body.category, stanger:0, maphumulo:0, swaziland:0, kranskop:0, pongola:0, min: body.min_level || 3 });
    return {};
  }
  if (endpoint === '/payments') {
    const ref = 'RC-' + String(LOCAL.payments.length + 1).padStart(3,'0');
    const branchObj = LOCAL.branches.find(b => b.id === body.branch_id) || {};
    LOCAL.payments.unshift({ id: Date.now(), receipt_ref: ref, ...body, client: body.client_name || '—', branch: branchObj.branch_name || '—' });
    return { receipt_ref: ref };
  }
  return {};
}

function localDelete(endpoint) {
  const parts = endpoint.split('/');
  const id    = Number(parts[parts.length - 1]);
  const type  = parts[1];
  if (type === 'bookings') { const i = LOCAL.bookings.findIndex(b => b.id === id); if (i > -1) LOCAL.bookings.splice(i,1); }
  if (type === 'clients')  { const i = LOCAL.clients.findIndex(c => c.id === id);  if (i > -1) LOCAL.clients.splice(i,1);  }
  if (type === 'payments') { const i = LOCAL.payments.findIndex(p => p.id === id); if (i > -1) LOCAL.payments.splice(i,1); }
  return {};
}

// ── HELPERS ─────────────────────────────────────────────────
function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-ZA', { day:'2-digit', month:'short', year:'numeric' });
}
function formatMoney(n) {
  return 'R ' + Number(n).toLocaleString('en-ZA', { minimumFractionDigits:2 });
}
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3500);
}
function setDate() {
  const el = document.getElementById('topbarDate');
  if (el) el.textContent = new Date().toLocaleDateString('en-ZA', { weekday:'short', year:'numeric', month:'short', day:'numeric' });
}
function clearFields(ids) {
  ids.forEach(id => { const el = document.getElementById(id); if (!el) return; el.tagName === 'SELECT' ? (el.selectedIndex = 0) : (el.value = ''); });
}

// ── NAVIGATION ──────────────────────────────────────────────
function switchPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const page  = document.getElementById('page-' + name);
  const navEl = document.querySelector(`[data-page="${name}"]`);
  if (page)  page.classList.add('active');
  if (navEl) navEl.classList.add('active');
  document.getElementById('pageTitle').textContent = navEl ? navEl.textContent.trim() : name;
  ({ dashboard: renderDashboard, bookings: renderBookings, clients: renderClients,
     inventory: renderInventory, payments: renderPayments, branches: renderBranches })[name]?.();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    switchPage(item.dataset.page);
    if (window.innerWidth <= 900) document.getElementById('sidebar').classList.remove('open');
  });
});
document.getElementById('menuToggle').addEventListener('click', () =>
  document.getElementById('sidebar').classList.toggle('open')
);

// ── DASHBOARD ───────────────────────────────────────────────
async function renderDashboard() {
  const d = await getData('/dashboard');
  const s = d.stats;
  document.getElementById('stat-bookings').textContent = s.activeBookings;
  document.getElementById('stat-clients').textContent  = s.totalClients;
  document.getElementById('stat-revenue').textContent  = formatMoney(s.monthRevenue);
  document.getElementById('stat-alerts').textContent   = s.lowStockCount;

  document.getElementById('upcomingTableBody').innerHTML = d.upcomingFunerals.map(b => `
    <tr>
      <td>${formatDate(b.funeral_date)}</td>
      <td>${b.deceased_name}</td>
      <td>${b.branch}</td>
      <td><span class="badge ${b.status==='Confirmed'?'badge-green':'badge-gold'}">${b.status}</span></td>
    </tr>`).join('') || '<tr><td colspan="4" style="color:var(--text-muted);padding:16px">No upcoming funerals.</td></tr>';

  const maxQty = Math.max(...d.inventorySummary.map(i => Number(i.total_qty)), 1);
  document.getElementById('inventorySummary').innerHTML = d.inventorySummary.map(inv => {
    const pct = Math.min(Number(inv.total_qty) / maxQty * 100, 100);
    const low = Number(inv.total_qty) < Number(inv.total_min);
    return `<div class="inv-row">
      <span class="inv-name">${inv.item_name}</span>
      <div class="inv-bar-wrap"><div class="inv-bar" style="width:${pct}%;background:${low?'#c0392b':'#c9a96e'}"></div></div>
      <span class="inv-count">${inv.total_qty}</span>
    </div>`;
  }).join('');

  const maxRev = Math.max(...d.branchPerf.map(b => Number(b.total_revenue)), 1);
  document.getElementById('branchChart').innerHTML = d.branchPerf.map(b => `
    <div class="branch-bar-row">
      <span class="branch-bar-label">${b.branch_name}</span>
      <div class="branch-bar-outer"><div class="branch-bar-inner" style="width:${(b.total_revenue/maxRev*100).toFixed(1)}%"></div></div>
      <span class="branch-bar-val">${formatMoney(b.total_revenue)}</span>
    </div>`).join('');

  document.getElementById('recentPaymentsList').innerHTML = d.recentPayments.map(p => `
    <div class="payment-item">
      <div class="payment-info"><span class="payment-name">${p.client}</span><span class="payment-date">${p.branch} · ${formatDate(p.payment_date)}</span></div>
      <span class="payment-amount">${formatMoney(p.amount)}</span>
    </div>`).join('');
}

// ── BOOKINGS ────────────────────────────────────────────────
let allBookings = [];
async function renderBookings() { allBookings = await getData('/bookings'); drawBookingsTable(allBookings); }
function drawBookingsTable(items) {
  document.getElementById('bookingsTableBody').innerHTML = items.map(b => `
    <tr>
      <td><strong>${b.booking_ref}</strong></td>
      <td>${b.deceased_name}</td>
      <td>${b.contact_name||'—'}<br><small style="color:var(--text-muted)">${b.contact_phone||''}</small></td>
      <td>${b.branch}</td>
      <td>${formatDate(b.funeral_date)} @ ${(b.funeral_time||'').slice(0,5)||'—'}</td>
      <td>${b.package||'—'}</td>
      <td><span class="badge ${b.status==='Confirmed'?'badge-green':b.status==='Completed'?'badge-gray':'badge-gold'}">${b.status}</span></td>
      <td><button class="btn-icon" onclick="deleteBooking(${b.id},'${b.booking_ref}')">🗑</button></td>
    </tr>`).join('') || '<tr><td colspan="8" style="color:var(--text-muted);padding:16px">No bookings found.</td></tr>';
}
function filterBookings() {
  const q = document.getElementById('bookingSearch').value.toLowerCase();
  drawBookingsTable(allBookings.filter(b => [b.deceased_name,b.contact_name,b.branch,b.booking_ref].join(' ').toLowerCase().includes(q)));
}
async function saveBooking() {
  const deceased = document.getElementById('bk_deceased').value.trim();
  const date     = document.getElementById('bk_date').value;
  const branch   = document.getElementById('bk_branch').value;
  const pkg      = document.getElementById('bk_package').value;
  if (!deceased || !date || !branch || !pkg) { showToast('⚠ Fill in all required fields.'); return; }
  const branchObj = LOCAL.branches.find(b => b.branch_name === branch) || { id: 1 };
  const pkgMap = { 'Basic Package':1, 'Standard Package':2, 'Premium Package':3, 'Full Service Package':4 };
  const result = await postData('/bookings', {
    deceased_name: deceased, funeral_date: date,
    funeral_time: document.getElementById('bk_time').value,
    branch_id: branchObj.id, package_id: pkgMap[pkg.split(' – ')[0]] || 1,
    package_name: pkg.split(' – ')[0],
    contact_name: document.getElementById('bk_contact').value.trim(),
    contact_phone: document.getElementById('bk_phone').value.trim(),
    notes: document.getElementById('bk_notes').value.trim(),
  });
  closeModal('bookingModal');
  showToast('✓ Booking ' + result.booking_ref + ' created.');
  renderBookings();
  clearFields(['bk_deceased','bk_id','bk_dod','bk_contact','bk_phone','bk_email','bk_date','bk_time','bk_branch','bk_package','bk_notes']);
}
async function deleteBooking(id, ref) {
  if (!confirm('Delete booking ' + ref + '?')) return;
  await deleteData('/bookings/' + id);
  showToast('Booking ' + ref + ' removed.');
  renderBookings();
}

// ── CLIENTS ─────────────────────────────────────────────────
let allClients = [];
async function renderClients() { allClients = await getData('/clients'); drawClientsTable(allClients); }
function drawClientsTable(items) {
  document.getElementById('clientsTableBody').innerHTML = items.map(c => `
    <tr>
      <td><strong>CL-${String(c.id).padStart(3,'0')}</strong></td>
      <td>${c.full_name}</td><td>${c.phone}</td>
      <td style="color:var(--text-muted)">${c.address||'—'}</td>
      <td>${c.branch_name||'—'}</td>
      <td><span class="badge badge-gray">${c.services_used} service(s)</span></td>
      <td><button class="btn-icon" onclick="deleteClient(${c.id})">🗑</button></td>
    </tr>`).join('') || '<tr><td colspan="7" style="color:var(--text-muted);padding:16px">No clients found.</td></tr>';
}
function filterClients() {
  const q = document.getElementById('clientSearch').value.toLowerCase();
  drawClientsTable(allClients.filter(c => [c.full_name,c.phone,c.branch_name].join(' ').toLowerCase().includes(q)));
}
async function saveClient() {
  const name = document.getElementById('cl_name').value.trim();
  const phone = document.getElementById('cl_phone').value.trim();
  const branch = document.getElementById('cl_branch').value;
  if (!name || !phone || !branch) { showToast('⚠ Name, phone and branch required.'); return; }
  const branchObj = LOCAL.branches.find(b => b.branch_name === branch) || { id: 1 };
  await postData('/clients', { full_name:name, phone, email: document.getElementById('cl_email').value||null, address: document.getElementById('cl_address').value||null, id_number: document.getElementById('cl_id').value||null, branch_id: branchObj.id });
  closeModal('clientModal');
  showToast('✓ Client saved.');
  renderClients();
  clearFields(['cl_name','cl_phone','cl_email','cl_address','cl_branch','cl_id']);
}
async function deleteClient(id) {
  if (!confirm('Remove this client?')) return;
  await deleteData('/clients/' + id);
  showToast('Client removed.');
  renderClients();
}

// ── INVENTORY ───────────────────────────────────────────────
let allInventory = [];
async function renderInventory() {
  const [summary, alerts] = await Promise.all([getData('/inventory/summary'), getData('/inventory/alerts')]);
  allInventory = summary;
  document.getElementById('inventoryAlerts').innerHTML = alerts.map(a =>
    `<div class="alert-banner">⚠ <strong>${a.item_name}</strong> at ${a.branch_name} — only ${a.quantity} left (min: ${a.min_level}).</div>`
  ).join('');
  drawInventoryTable(summary);
}
function drawInventoryTable(items) {
  const branchOrder = ['Stanger','Kwa Maphumulo','Swaziland','Kraan Skop','Pongola'];
  document.getElementById('inventoryTableBody').innerHTML = items.map(inv => {
    const total = Number(inv.total_qty), minT = Number(inv.total_min);
    const [status, badge] = total === 0 ? ['Out of Stock','badge-red'] : total < minT ? ['Low Stock','badge-red'] : ['Good','badge-green'];
    const bb = typeof inv.by_branch === 'string' ? JSON.parse(inv.by_branch) : (inv.by_branch || {});
    const cells = branchOrder.map(br => { const qty = bb[br] ?? '—'; return `<td>${qty}</td>`; }).join('');
    return `<tr><td><strong>${inv.item_name}</strong></td><td><span class="badge badge-gray">${inv.category}</span></td>${cells}<td><strong>${total}</strong></td><td><span class="badge ${badge}">${status}</span></td></tr>`;
  }).join('') || '<tr><td colspan="9" style="color:var(--text-muted);padding:16px">No inventory found.</td></tr>';
}
function filterInventory() {
  const q = document.getElementById('inventorySearch').value.toLowerCase();
  drawInventoryTable(allInventory.filter(i => (i.item_name+i.category).toLowerCase().includes(q)));
}
async function saveInventory() {
  const item = document.getElementById('inv_item').value.trim();
  const cat  = document.getElementById('inv_cat').value;
  const branch = document.getElementById('inv_branch').value;
  if (!item || !cat || !branch) { showToast('⚠ Fill in all required fields.'); return; }
  const branchObj = LOCAL.branches.find(b => b.branch_name === branch) || { id: 1 };
  await postData('/inventory', { item_name:item, category:cat, branch_id: branchObj.id, quantity: parseInt(document.getElementById('inv_qty').value)||0, min_level: parseInt(document.getElementById('inv_min').value)||3 });
  closeModal('inventoryModal');
  showToast('✓ Stock saved.');
  renderInventory();
  clearFields(['inv_item','inv_cat','inv_branch','inv_qty','inv_min']);
}

// ── PAYMENTS ────────────────────────────────────────────────
let allPayments = [];
async function renderPayments() {
  const [payments, stats] = await Promise.all([getData('/payments'), getData('/payments/stats')]);
  allPayments = payments;
  document.getElementById('pay-collected').textContent   = formatMoney(stats.total_collected);
  document.getElementById('pay-outstanding').textContent = formatMoney(stats.total_outstanding);
  document.getElementById('pay-week').textContent        = formatMoney(stats.this_week);
  drawPaymentsTable(payments);
}
function drawPaymentsTable(items) {
  document.getElementById('paymentsTableBody').innerHTML = items.map(p => {
    const badge = p.status==='Paid in Full'?'badge-green':p.status==='Outstanding'?'badge-red':'badge-gold';
    return `<tr>
      <td><strong>${p.receipt_ref}</strong></td><td>${p.client||'—'}</td><td>${p.branch||'—'}</td>
      <td><strong style="color:var(--gold)">${formatMoney(p.amount)}</strong></td>
      <td style="color:var(--text-muted)">${p.payment_method}</td>
      <td>${formatDate(p.payment_date)}</td>
      <td><span class="badge ${badge}">${p.status}</span></td>
      <td>
        <button class="btn-icon" onclick="printReceipt(${p.id})">🖨</button>
        <button class="btn-icon" onclick="deletePayment(${p.id},'${p.receipt_ref}')">🗑</button>
      </td></tr>`;
  }).join('') || '<tr><td colspan="8" style="color:var(--text-muted);padding:16px">No payments found.</td></tr>';
}
function filterPayments() {
  const q = document.getElementById('paymentSearch').value.toLowerCase();
  drawPaymentsTable(allPayments.filter(p => [p.client,p.branch,p.receipt_ref].join(' ').toLowerCase().includes(q)));
}
async function savePayment() {
  const client = document.getElementById('py_client').value.trim();
  const amount = parseFloat(document.getElementById('py_amount').value);
  const method = document.getElementById('py_method').value;
  const branch = document.getElementById('py_branch').value;
  const date   = document.getElementById('py_date').value;
  if (!client || !amount || !method || !branch || !date) { showToast('⚠ Fill in all required fields.'); return; }
  const branchObj = LOCAL.branches.find(b => b.branch_name === branch) || { id: 1 };
  const result = await postData('/payments', { client_name:client, branch_id:branchObj.id, amount, payment_method:method, payment_date:date, status: document.getElementById('py_status').value });
  closeModal('paymentModal');
  showToast('✓ Receipt ' + result.receipt_ref + ' recorded.');
  renderPayments();
  clearFields(['py_client','py_booking','py_amount','py_method','py_branch','py_date']);
}
function printReceipt(id) {
  const p = allPayments.find(x => x.id === id);
  if (!p) return;
  const win = window.open('', '_blank', 'width=620,height=520');
  win.document.write(`<!DOCTYPE html><html><head><title>Receipt ${p.receipt_ref}</title>
  <style>body{font-family:Georgia,serif;padding:40px;color:#222}h1{font-size:1.8rem}
  .sub{color:#666;font-size:.85rem;margin-bottom:30px}table{width:100%;border-collapse:collapse}
  td{padding:10px 0;border-bottom:1px solid #eee}td:first-child{color:#666}
  td:last-child{font-weight:bold;text-align:right}.total{font-size:1.4rem}
  .footer{margin-top:40px;font-size:.8rem;color:#999;text-align:center}</style></head><body>
  <h1>MK Funeral Service</h1><div class="sub">Official Payment Receipt</div>
  <table>
    <tr><td>Receipt Number</td><td>${p.receipt_ref}</td></tr>
    <tr><td>Client</td><td>${p.client||'—'}</td></tr>
    <tr><td>Branch</td><td>${p.branch||'—'}</td></tr>
    <tr><td>Payment Method</td><td>${p.payment_method}</td></tr>
    <tr><td>Date</td><td>${formatDate(p.payment_date)}</td></tr>
    <tr><td>Status</td><td>${p.status}</td></tr>
    <tr><td>Amount</td><td class="total">${formatMoney(p.amount)}</td></tr>
  </table>
  <div class="footer">Thank you for choosing MK Funeral Service.</div>
  </body></html>`);
  win.document.close(); win.print();
}
async function deletePayment(id, ref) {
  if (!confirm('Delete payment ' + ref + '?')) return;
  await deleteData('/payments/' + id);
  showToast('Payment removed.');
  renderPayments();
}

// ── BRANCHES ────────────────────────────────────────────────
async function renderBranches() {
  const branches = await getData('/branches');
  document.getElementById('branchesGrid').innerHTML = branches.map(b => `
    <div class="branch-card">
      <div class="branch-card-name">📍 ${b.branch_name}</div>
      <div class="branch-stat"><span class="branch-stat-label">Total Bookings</span><span class="branch-stat-value">${b.total_bookings}</span></div>
      <div class="branch-stat"><span class="branch-stat-label">Revenue</span><span class="branch-stat-value" style="color:var(--gold)">${formatMoney(b.total_revenue)}</span></div>
      <div class="branch-stat"><span class="branch-stat-label">Total Clients</span><span class="branch-stat-value">${b.total_clients}</span></div>
      <div class="branch-stat"><span class="branch-stat-label">Status</span><span class="branch-stat-value"><span class="badge badge-green">Active</span></span></div>
    </div>`).join('');
}

// ── REPORTS ─────────────────────────────────────────────────
async function generateReport(type) {
  const el = document.getElementById('reportOutput');
  el.style.display = 'block';
  el.innerHTML = '<p style="color:var(--text-muted);padding:8px">Loading…</p>';
  el.scrollIntoView({ behavior:'smooth' });
  const map = {
    revenue:   async () => { const b = await getData('/branches'); return `<h3>Revenue Report</h3><table class="data-table full"><thead><tr><th>Branch</th><th>Revenue</th><th>Bookings</th><th>Clients</th></tr></thead><tbody>${b.map(r=>`<tr><td>${r.branch_name}</td><td style="color:var(--gold)">${formatMoney(r.total_revenue)}</td><td>${r.total_bookings}</td><td>${r.total_clients}</td></tr>`).join('')}</tbody></table>`; },
    inventory: async () => { const i = await getData('/inventory/summary'); return `<h3>Inventory Report</h3><table class="data-table full"><thead><tr><th>Item</th><th>Category</th><th>Total</th><th>Min</th><th>Status</th></tr></thead><tbody>${i.map(r=>{const low=Number(r.total_qty)<Number(r.total_min);return`<tr><td>${r.item_name}</td><td>${r.category}</td><td>${r.total_qty}</td><td>${r.total_min}</td><td><span class="badge ${low?'badge-red':'badge-green'}">${low?'Low':'Good'}</span></td></tr>`;}).join('')}</tbody></table>`; },
    bookings:  async () => { const b = await getData('/bookings'); return `<h3>Booking Summary</h3><table class="data-table full"><thead><tr><th>Ref</th><th>Deceased</th><th>Branch</th><th>Date</th><th>Package</th><th>Status</th></tr></thead><tbody>${b.map(r=>`<tr><td>${r.booking_ref}</td><td>${r.deceased_name}</td><td>${r.branch}</td><td>${formatDate(r.funeral_date)}</td><td>${r.package||'—'}</td><td><span class="badge ${r.status==='Confirmed'?'badge-green':'badge-gold'}">${r.status}</span></td></tr>`).join('')}</tbody></table><p style="margin-top:12px;color:var(--text-muted);font-size:.82rem">Total: ${b.length}</p>`; },
    customers: async () => { const c = await getData('/clients'); return `<h3>Customer Report</h3><table class="data-table full"><thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Branch</th><th>Services</th></tr></thead><tbody>${c.map(r=>`<tr><td>CL-${String(r.id).padStart(3,'0')}</td><td>${r.full_name}</td><td>${r.phone}</td><td>${r.branch_name||'—'}</td><td><span class="badge badge-gray">${r.services_used}</span></td></tr>`).join('')}</tbody></table><p style="margin-top:12px;color:var(--text-muted);font-size:.82rem">Total: ${c.length}</p>`; },
  };
  el.innerHTML = await map[type]();
}

// ── MODALS ──────────────────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
  const today = new Date().toISOString().split('T')[0];
  document.querySelectorAll('#'+id+' input[type="date"]').forEach(inp => { if (!inp.value) inp.value = today; });
}
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeModal(o.id); }));

// ── INIT ────────────────────────────────────────────────────
setDate();
renderDashboard();