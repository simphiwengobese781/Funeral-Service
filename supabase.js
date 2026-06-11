// ============================================================
//  supabase.js  –  MK Funeral Service
//  Shared Supabase client used by every HTML page.
//  Import with:  <script src="supabase.js"></script>
// ============================================================

const SUPABASE_URL    = 'https://novvcavggsonbawibewr.supabase.co'
const SUPABASE_ANON   = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vdnZjYXZnZ3NvbmJhd2liZXdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3OTY1MjksImV4cCI6MjA5NjM3MjUyOX0.XqQnS60rwcbW9gDMNXM5CHOuOfyutPw9zgsAGZpagqw'

// ── Low-level fetch wrapper ──────────────────────────────────
// Every request to Supabase goes through this function.
async function sbFetch(path, options = {}) {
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
// We store the logged-in user in sessionStorage as 'mk_user'
// so the user must sign in again when the browser session ends.

function getSession() {
  try { return JSON.parse(sessionStorage.getItem('mk_user') || 'null') } catch { return null }
}

function setSession(user) {
  sessionStorage.setItem('mk_user', JSON.stringify(user))
}

function clearSession() {
  sessionStorage.removeItem('mk_user')
}

// Redirect to login if not logged in
function requireAuth(role) {
  const user = getSession()
  if (!user) { window.location.href = 'login.html'; return null }
  if (role && user.role !== role) {
    window.location.href = user.role === 'admin' ? 'index.html' : 'clientDashboard.html'
    return null
  }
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