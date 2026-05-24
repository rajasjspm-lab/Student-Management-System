// API Configuration
const API_BASE = 'http://localhost:5000/api';

// ─── AUTH HELPERS ─────────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem('sms_token'); }
function getUser()  { const u = localStorage.getItem('sms_user'); return u ? JSON.parse(u) : null; }

function setSession(token, user) {
  localStorage.setItem('sms_token', token);
  localStorage.setItem('sms_user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('sms_token');
  localStorage.removeItem('sms_user');
}

function requireAuth(role) {
  const token = getToken();
  const user  = getUser();
  if (!token || !user) { window.location.href = '../index.html'; return false; }
  if (role && user.role !== role) { window.location.href = '../index.html'; return false; }
  return true;
}

// ─── HTTP HELPERS ─────────────────────────────────────────────────────────────
async function api(method, endpoint, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  const token = getToken();
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body)  opts.body = JSON.stringify(body);

  const res  = await fetch(`${API_BASE}${endpoint}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API Error');
  return data;
}

const GET    = (ep)     => api('GET',    ep);
const POST   = (ep, b)  => api('POST',   ep, b);
const PUT    = (ep, b)  => api('PUT',    ep, b);
const DELETE = (ep)     => api('DELETE', ep);

// ─── TOAST NOTIFICATIONS ──────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container') || (() => {
    const d = document.createElement('div');
    d.id = 'toast-container';
    d.style.cssText = 'position:fixed;top:1.2rem;right:1.2rem;z-index:9999;display:flex;flex-direction:column;gap:.5rem;';
    document.body.appendChild(d);
    return d;
  })();

  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, 3000);
}

// ─── BADGE / GRADE HELPERS ────────────────────────────────────────────────────
function gradeBadge(score) {
  if (score >= 90) return `<span class="badge badge-success">A+ (${score})</span>`;
  if (score >= 80) return `<span class="badge badge-primary">A (${score})</span>`;
  if (score >= 70) return `<span class="badge badge-info">B (${score})</span>`;
  if (score >= 60) return `<span class="badge badge-warning">C (${score})</span>`;
  if (score >= 50) return `<span class="badge badge-warning">D (${score})</span>`;
  return `<span class="badge badge-danger">F (${score})</span>`;
}

function statusBadge(status) {
  const map = { active: 'success', inactive: 'warning', graduated: 'primary', suspended: 'danger' };
  return `<span class="badge badge-${map[status] || 'secondary'}">${status}</span>`;
}

function attendanceBadge(pct) {
  const n = parseFloat(pct);
  if (n >= 75) return `<span class="badge badge-success">${pct}%</span>`;
  if (n >= 60) return `<span class="badge badge-warning">${pct}%</span>`;
  return `<span class="badge badge-danger">${pct}%</span>`;
}
