// Stores the editable site content (members, past events, event banner)
// as one JSON file in your Vercel Blob store.
import { put, get } from '@vercel/blob';
import { getSession, requireAdmin } from '../lib/auth.js';

const PATH = 'site/content.json';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const fresh = req.query && req.query.fresh && getSession(req);
    try {
      const r = await get(PATH, { access: 'public', useCache: !fresh });
      const content = r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
      res.setHeader('Cache-Control', fresh ? 'no-store' : 'public, s-maxage=60, stale-while-revalidate=300');
      return res.status(200).json({ content });
    } catch (e) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ content: null });
    }
  }

  if (req.method === 'PUT') {
    if (!requireAdmin(req, res)) return;
    const content = req.body && req.body.content;
    if (!content || typeof content !== 'object') return res.status(400).json({ error: 'Nothing to save.' });
    const json = JSON.stringify(content);
    if (json.length > 2_000_000) return res.status(413).json({ error: 'Content is too large.' });
    try {
      await put(PATH, json, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      });
      return res.status(200).json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: 'Could not save. Is the Blob store connected to this project?' });
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
