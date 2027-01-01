# PAMET SoCal USA website

## Files
- `index.html` – the website
- `api/` – small server functions Vercel runs for log in, saving and photo uploads
- `lib/auth.js` – log-in helpers used by `api/`
- `package.json` – tells Vercel to install the Vercel Blob library

## One-time setup in Vercel
1. **Storage:** Project → Storage → Create → **Blob** → access **Public** → create, then connect it to this project.
   (This adds `BLOB_READ_WRITE_TOKEN` automatically.)
2. **Log in:** Project → Settings → Environment Variables, add:
   - `ADMIN_EMAIL` = the admin email
   - `ADMIN_PASSWORD` = the admin password
3. **Redeploy:** Deployments → ⋯ on the latest → Redeploy.

To change the password later, edit `ADMIN_PASSWORD` in Vercel and redeploy.

## Editing the site
Click **Log In** (top right). Once logged in, every member card, past event and the
event banner shows an **✎ Edit** button. Changes save to Vercel Blob and appear for
visitors within a minute or two.
