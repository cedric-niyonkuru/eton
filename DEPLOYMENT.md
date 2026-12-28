# ETON Ecosystem Platform — Deployment Guide

Tailored for your stack: **Neon (PostgreSQL)** · **Cloudflare R2** · **Vercel** · **Spaceship (Domain)** · **Cloudflare DNS**.

---

## 1. Set Up Neon (PostgreSQL Database)

1. Create a new project in the [Neon Console](https://console.neon.tech) (choose a region close to Rwanda/East Africa, such as `eu-central-1` Frankfurt or `af-south-1` if available).
2. Open the **SQL Editor** in Neon and run `db/schema.sql` once.
3. Run `db/seed.sql` once to seed the 3 ETON institutions, initial CMS content, chat channels, and the Founder & CEO identity (`niyonkuru044@gmail.com`).
   - Immediately replace `'CHANGE_ME_ON_DEPLOY'` in `db/seed.sql` before running, or rotate the password right after seeding.
4. Copy the **pooled** connection string (`postgresql://...?sslmode=require`) for Vercel's `DATABASE_URL` variable.

---

## 2. Set Up Cloudflare R2 (Image & Media Storage)

1. In the Cloudflare Dashboard → **R2 Object Storage**, create a bucket named `eton-media`.
2. **Custom Public Domain**: In bucket **Settings → Public Access → Custom Domains**, connect `media.yourdomain.com` (Cloudflare DNS adds the record automatically).
3. **CORS Policy**: Add this rule under bucket **Settings → CORS Policy** so direct browser uploads work from Vercel and your domain:
   ```json
   [
     {
       "AllowedOrigins": ["https://yourdomain.com", "https://*.vercel.app", "http://localhost:3000"],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["Content-Type"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
4. **API Token**: Go to **R2 → Manage R2 API Tokens → Create API Token**, grant **Object Read & Write** scoped to `eton-media`, and copy:
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME` (`eton-media`)
   - `R2_PUBLIC_URL` (`https://media.yourdomain.com`, no trailing slash)

---

## 3. Deploy to Vercel

1. Push this repository to GitHub and import it in [Vercel](https://vercel.com/new).
2. Framework Preset: **Vite** (`vercel.json` is already configured for SPA routing + `/api/*` serverless functions).
3. Add these **Environment Variables** in Vercel → Project Settings → Environment Variables:
   - `APP_URL` — `https://yourdomain.com`
   - `DATABASE_URL` — Neon pooled connection string
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`
   - `R2_PUBLIC_URL`
4. Deploy and verify `https://yourdomain.com/api/health` returns `neon.reachable: true` and `r2.configured: true`.

---

## 4. Connect Spaceship Domain via Cloudflare DNS

**Ownership & Security Policy:**
- Register and hold the **Spaceship** domain account under the Founder & CEO email: **`niyonkuru044@gmail.com`**.
- Keep the **account login, recovery email, and two-factor authentication (2FA)** strictly under **ETON's control**.
- Technical developers receive **delegated technical access only** for DNS/nameserver configuration.

1. Add `etonafrica.org` in the **Cloudflare Dashboard** and copy the two assigned Cloudflare nameservers (e.g., `ada.ns.cloudflare.com`, `bob.ns.cloudflare.com`).
2. In **Spaceship → Domain Manager → Nameservers**, switch from Spaceship default nameservers to **Custom Nameservers** and paste the two Cloudflare nameservers.
3. In **Vercel → Project Settings → Domains**, add both `etonafrica.org` and `www.etonafrica.org`.
4. In **Cloudflare → DNS → Records**, add the records Vercel displays:
   - `A` record: Name `@`, Content `76.76.21.21`, Proxy status **DNS only** (grey cloud during SSL verification)
   - `CNAME` record: Name `www`, Target `cname.vercel-dns.com`, Proxy status **DNS only**
   - Once Vercel marks both domains valid and SSL active, you may keep **DNS only** (recommended for Vercel edge caching) or enable proxy with **SSL/TLS mode = Full (strict)**.
   - Your R2 custom domain `media.etonafrica.org` stays **Proxied** via Cloudflare R2 automatically.

---

## Notes on API Endpoints Included

- `GET /api/health` — Checks Neon reachability and R2 configuration without exposing secrets.
- `GET /api/bootstrap` — Returns public CMS content, entities, team, courses, lessons, publications, and news from Neon.
- `POST /api/upload-url` — Generates a 5-minute presigned R2 PUT URL and logs uploaded image metadata into `media_assets` in Neon.
- `POST /api/requests` — Persists public access/account requests into `pending_requests` in Neon.
