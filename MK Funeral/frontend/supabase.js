// ============================================================
//  supabase.js  –  MK Funeral Service
//  Shared Supabase client used by every HTML page.
//  Import with:  <script src="supabase.js"></script>
// ============================================================

const SUPABASE_URL    = 'https://novvcavggsonbawibewr.supabase.co'
const SUPABASE_ANON   = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vdnZjYXZnZ3NvbmJhd2liZXdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3OTY1MjksImV4cCI6MjA5NjM3MjUyOX0.XqQnS60rwcbW9gDMNXM5CHOuOfyutPw9zgsAGZpagqw'

// ============================================================
//  DEMO MODE  – opt-in, per visitor
//  A visitor enters demo mode by opening demo.html (or clicking
//  "Try the demo" on the login page). While in demo mode:
//    • no login is needed
//    • database WRITES are blocked
//    • the demo session lives in sessionStorage, so it never
//      touches a real logged-in session
//  Everyone else (login / signup) uses the normal system.
// ============================================================
// The page that holds your login / signup form. Change this if yours has a different name.
const LOGIN_PAGE = 'index.html'

if (/(login|signup|index)\.html$/i.test(location.pathname) || location.pathname.endsWith('/')) {
  sessionStorage.removeItem('mk_demo')          // login/signup pages always run in normal mode
}
const DEMO_MODE = sessionStorage.getItem('mk_demo') === '1'
const _store    = DEMO_MODE ? sessionStorage : localStorage

const DEMO_USERS = {
  admin:    { id: 1, name: 'Demo Admin',     email: 'admin@mkfuneral.co.za', role: 'admin',    branch_id: 1, demo: true },
  customer: { id: 3, name: 'Nomsa Dlamini',  email: 'nomsa@email.com',       role: 'customer', branch_id: 1, plan_id: 2, plan_status: 'active', demo: true },
}

let _lastDemoNotice = 0
function demoNotice() {
  const now = Date.now()
  if (now - _lastDemoNotice < 6000) return          // don't spam
  _lastDemoNotice = now
  let el = document.getElementById('demoNotice')
  if (!el) {
    el = document.createElement('div')
    el.id = 'demoNotice'
    el.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%) translateY(-80px);' +
      'background:#1f2020;border:1px solid #c9a96e;color:#e0c48a;padding:10px 18px;border-radius:8px;' +
      'font:400 13px "DM Sans",sans-serif;z-index:99999;transition:transform .3s;box-shadow:0 6px 24px rgba(0,0,0,.5)'
    el.textContent = '🎬 Demo mode — changes are not saved to the database.'
    document.body.appendChild(el)
  }
  requestAnimationFrame(() => el.style.transform = 'translateX(-50%) translateY(0)')
  setTimeout(() => el.style.transform = 'translateX(-50%) translateY(-80px)', 3200)
}

// ── Low-level fetch wrapper ──────────────────────────────────
// Every request to Supabase goes through this function.
async function sbFetch(path, options = {}) {
  // Demo mode: reads are allowed, writes (POST/PATCH/DELETE) are blocked
  if (DEMO_MODE && options.method && options.method !== 'GET') {
    demoNotice()
    return { data: null, error: { demo: true, message: 'Demo mode: changes are not saved.' } }
  }
  const url = SUPABASE_URL + '/rest/v1/' + path
  const res = await fetch(url, {
    headers: {
      'apikey':        SUPABASE_ANON,
      'Authorization': 'Bearer ' + SUPABASE_ANON,
      'Content-Type':  'application/json',
      'Prefer':        options.prefer || 'return=representation',
      ...options.headers,
    },
    ...options,
  })

  // For DELETE and some inserts that return no body
  if (res.status === 204 || res.status === 201 && !options.expectBody) {
    return { data: null, error: null }
  }

  const text = await res.text()
  let data
  try { data = JSON.parse(text) } catch { data = text }

  if (!res.ok) {
    console.error('Supabase error:', data)
    return { data: null, error: data }
  }
  return { data, error: null }
}

// ── Convenience helpers ──────────────────────────────────────

// SELECT  → sb.select('users', 'full_name,email', 'role=eq.customer')
const sb = {
  async select(table, columns = '*', filter = '') {
    const q = filter ? `${table}?select=${columns}&${filter}` : `${table}?select=${columns}`
    return sbFetch(q)
  },

  // SELECT single row
  async selectOne(table, columns = '*', filter = '') {
    const { data, error } = await sb.select(table, columns, filter)
    return { data: data?.[0] || null, error }
  },

  // INSERT
  async insert(table, body) {
    return sbFetch(table, {
      method: 'POST',
      body: JSON.stringify(body),
      prefer: 'return=representation',
      expectBody: true,
    })
  },

  // UPDATE  → sb.update('users', { full_name:'New' }, 'id=eq.3')
  async update(table, body, filter) {
    return sbFetch(`${table}?${filter}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
      prefer: 'return=representation',
      expectBody: true,
    })
  },

  // DELETE
  async delete(table, filter) {
    return sbFetch(`${table}?${filter}`, { method: 'DELETE' })
  },

  // RPC (stored procedure / view)
  async rpc(fnName, params = {}) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        'apikey':        SUPABASE_ANON,
        'Authorization': 'Bearer ' + SUPABASE_ANON,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify(params),
    })
    const data = await res.json()
    return res.ok ? { data, error: null } : { data: null, error: data }
  },
}

// ── Session helpers ──────────────────────────────────────────
// We store the logged-in user in localStorage as 'mk_user'

function getSession() {
  try { return JSON.parse(_store.getItem('mk_user') || 'null') } catch { return null }
}

function setSession(user) {
  _store.setItem('mk_user', JSON.stringify(user))
}

function clearSession() {
  _store.removeItem('mk_user')
}

// Redirect to login if not logged in
function requireAuth(role) {
  let user = getSession()

  // Demo mode: skip the login screen and enter as the requested role
  if (DEMO_MODE && role && (!user || user.role !== role || !user.demo)) {
    user = DEMO_USERS[role]
    setSession(user)
  }

  if (!user) {
    // Hide body immediately so user doesn't see unstyled flash
    document.documentElement.style.visibility = 'hidden'
    window.location.replace(LOGIN_PAGE)
    return null
  }

  if (role && user.role !== role) {
    document.documentElement.style.visibility = 'hidden'
    window.location.replace(user.role === 'admin' ? 'admin.html' : 'clientDashboard.html')
    return null
  }

  // Valid session — make sure page is visible
  document.documentElement.style.visibility = 'visible'
  return user
}

// ── Password helpers (simple hash for demo) ──────────────────
// In production use bcrypt on a backend server.
// For this frontend-only demo we use a SHA-256 hash.
async function hashPassword(plain) {
  const buf  = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(plain))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('')
}

async function checkPassword(plain, storedHash) {
  const h = await hashPassword(plain)
  return h === storedHash
}

console.log('✅ Supabase client loaded — MK Funeral Service')

// ── Demo helpers ─────────────────────────────────────────────
function exitDemo() {
  clearSession()
  window.location.replace(DEMO_MODE ? '../../Demo.html' : LOGIN_PAGE)   // demo → back to the demo chooser
}

if (DEMO_MODE) {
  window.addEventListener('DOMContentLoaded', () => {
    // Small badge, bottom-left (fixed, so it never breaks the page layout)
    const b = document.createElement('div')
    b.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:99998;display:flex;align-items:center;gap:10px;' +
      'background:rgba(24,25,25,.94);border:1px solid #c9a96e;color:#e0c48a;padding:7px 12px;border-radius:20px;' +
      'font:500 11px "DM Sans",sans-serif;letter-spacing:.04em;box-shadow:0 4px 16px rgba(0,0,0,.5)'
    b.innerHTML = '🎬 DEMO MODE <span style="color:#7a7772">· sample data</span>' +
      '<a href="../../Demo.html" style="color:#c9a96e;text-decoration:none;border-left:1px solid #2a2b2c;padding-left:10px">Exit demo</a>'
    document.body.appendChild(b)

    // Relabel the Sign Out buttons
    document.querySelectorAll('.btn-logout, .topbar-right .btn-secondary').forEach(btn => {
      if (/sign out/i.test(btn.textContent)) btn.textContent = 'Exit Demo'
    })
  })
}