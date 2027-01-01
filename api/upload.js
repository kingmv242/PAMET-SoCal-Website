// Uploads one photo (already resized in the browser) to your Vercel Blob store.
import { put } from '@vercel/blob';
import { requireAdmin } from '../lib/auth.js';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!requireAdmin(req, res)) return;
  const { data, contentType = 'image/jpeg', filename = 'photo' } = req.body || {};
  const ext = TYPES[contentType];
  if (!ext || typeof data !== 'string') return res.status(400).json({ error: 'Please choose a JPG, PNG, WEBP or GIF image.' });
  const buf = Buffer.from(data, 'base64');
  if (buf.length > 4 * 1024 * 1024) return res.status(413).json({ error: 'That image is too large (max 4 MB).' });
  const slug = String(filename).toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'photo';
  try {
    const blob = await put(`uploads/${slug}.${ext}`, buf, { access: 'public', addRandomSuffix: true, contentType });
    res.status(200).json({ url: blob.url });
  } catch (e) {
    res.status(500).json({ error: 'Upload failed. Is the Blob store connected to this project?' });
  }
}
