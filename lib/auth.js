// Shared helpers for the admin login. No passwords live in this file:
// the login is checked against the ADMIN_EMAIL / ADMIN_PASSWORD environment
// variables you set in Vercel (Project → Settings → Environment Variables).
import crypto from 'node:crypto';

const COOKIE = 'pamet_admin';
const WEEK = 60 * 60 * 24 * 7;

function secret() {
  return process.env.SESSION_SECRET || crypto
    .createHash('sha256')
    .update(`${process.env.ADMIN_PASSWORD || ''}|${process.env.BLOB_READ_WRITE_TOKEN || ''}|pamet`)
    .digest('hex');
}

export function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verify(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const good = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  if (!safeEqual(sig, good)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}

export function getSession(req) {
  const raw = req.headers.cookie || '';
  const m = raw.split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  return m ? verify(decodeURIComponent(m.slice(COOKIE.length + 1))) : null;
}

export function setSession(res, email) {
  const token = sign({ email, exp: Date.now() + WEEK * 1000 });
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${WEEK}`);
}

export function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

// Blocks requests that come from other websites.
export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

export function requireAdmin(req, res) {
  if (!sameOrigin(req)) { res.status(403).json({ error: 'Forbidden' }); return null; }
  const s = getSession(req);
  if (!s) { res.status(401).json({ error: 'Please log in again.' }); return null; }
  return s;
}
