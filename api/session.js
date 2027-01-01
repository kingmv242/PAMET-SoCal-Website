import { getSession } from '../lib/auth.js';

export default function handler(req, res) {
  const s = getSession(req);
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ loggedIn: !!s, email: s ? s.email : null });
}
