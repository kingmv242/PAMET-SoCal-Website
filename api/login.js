import { safeEqual, setSession, sameOrigin } from '../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'Log in is not set up yet (missing ADMIN_EMAIL / ADMIN_PASSWORD in Vercel).' });
  }
  const { email = '', password = '' } = req.body || {};
  const okEmail = safeEqual(String(email).trim().toLowerCase(), ADMIN_EMAIL.trim().toLowerCase());
  const okPass = safeEqual(String(password), ADMIN_PASSWORD);
  if (!(okEmail && okPass)) {
    await new Promise(r => setTimeout(r, 800)); // slow down password guessing
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  setSession(res, ADMIN_EMAIL.trim().toLowerCase());
  res.status(200).json({ ok: true, email: ADMIN_EMAIL.trim().toLowerCase() });
}
