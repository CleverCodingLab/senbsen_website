# Senbsen.in — VPS deployment & performance guide

This matches [`senbsen.in.conf`](senbsen.in.conf) on your VPS at `/etc/nginx/sites-available/senbsen.in`.

## What the nginx config fixes

| Audit issue | Nginx / deploy action |
|-------------|------------------------|
| Slow server response (TTFB) | `sendfile`, `open_file_cache`, HTTP/2, optional **Cloudflare** |
| Large repeat downloads | Long cache on `/assets/` (1y) and `/storage/` (30d) |
| API adds latency on every visit | **5-minute micro-cache** on `GET /api/public/*` |
| PageSpeed / load speed | Also requires **smaller images/video** in `/storage` (see §6) |

Nginx alone cannot fix a **12 MB homepage** if hero video and banners are huge files in `/var/www/senbsen_main/storage/`.

---

## 1. Paths on your VPS (confirm these match)

| Item | Path |
|------|------|
| Site root (Vite `dist`) | `/var/www/senbsen_main/senbsen_website/senbsen-frontend/dist` |
| Uploads | `/var/www/senbsen_main/storage/` |
| Nginx site config | `/etc/nginx/sites-available/senbsen.in` |
| Node API | `http://127.0.0.1:5002` |

If your paths differ, edit `root` and `alias` in `senbsen.in.conf` before copying.

---

## 2. Deploy frontend build

On your **local machine** (or CI):

```powershell
cd senbsen-frontend
$env:VITE_API_URL="https://senbsen.in/api"
npm run build
```

Upload `dist/` to the VPS (example with rsync from WSL/Git Bash):

```bash
rsync -avz --delete dist/ user@YOUR_VPS:/var/www/senbsen_main/senbsen_website/senbsen-frontend/dist/
```

Or on the **VPS** after `git pull`:

```bash
cd /var/www/senbsen_main/senbsen_website/senbsen-frontend
export VITE_API_URL=https://senbsen.in/api
npm ci
npm run build
```

Ensure backend is running (PM2/systemd) on port **5002**.

---

## 3. Install / update nginx configs

From repo root on the VPS:

```bash
cd /var/www/senbsen_main/senbsen_website/senbsen-frontend

# (A) API cache zone — once per server
sudo cp deploy/nginx/conf.d/senbsen-proxy-cache.conf /etc/nginx/conf.d/
sudo mkdir -p /var/cache/nginx/senbsen_public_api
sudo chown -R www-data:www-data /var/cache/nginx

# (B) Site config
sudo cp deploy/nginx/senbsen.in.conf /etc/nginx/sites-available/senbsen.in
sudo ln -sf /etc/nginx/sites-available/senbsen.in /etc/nginx/sites-enabled/

# Test and reload
sudo nginx -t && sudo systemctl reload nginx
```

---

## 4. Verify deployment

```bash
# HTTP/2 and HTML
curl -I --http2 https://senbsen.in | head -5

# Hashed JS/CSS — long cache
curl -I --http2 "https://senbsen.in/assets/index.css" 2>/dev/null | grep -i cache-control

# Public API cache (first MISS, then HIT within 5 min)
curl -I "https://senbsen.in/api/public/settings" | grep -i x-cache-status

# Storage image
curl -I "https://senbsen.in/storage/uploads/Banner%201.jpg" | grep -i cache-control

# TTFB (time to first byte) — aim < 0.8s from India; US audits will be higher without CDN
curl -o /dev/null -s -w "TTFB: %{time_starttransfer}s  Total: %{time_total}s\n" https://senbsen.in/
```

Expected:

- `HTTP/2 200` for homepage
- `/assets/` → `Cache-Control: public, max-age=31536000, immutable`
- `/api/public/settings` → `X-Cache-Status: MISS` then `HIT` on second request

---

## 5. Optional: Cloudflare (recommended for US audits)

Your SEO tool tests from **US servers**; the VPS is in **India**, so TTFB can look ~2–4s slow without a CDN.

1. Add site to [Cloudflare](https://dash.cloudflare.com), point DNS to Cloudflare.
2. SSL/TLS: **Full (strict)**
3. Speed → Optimization: Auto Minify (CSS/JS), Brotli **On**
4. Caching → Cache Rules:
   - `/assets/*` → Cache Everything, Edge TTL 1 month
   - `/storage/*` → Cache Everything, Edge TTL 7–30 days
   - `/api/public/*` → Bypass or short TTL (nginx already caches 5 min)
   - `/*.html` and `/` → Bypass or short TTL

Purge cache after deploy: **Caching → Configuration → Purge Everything**.

---

## 6. Fix download size (~12 MB → under 5 MB)

Nginx does not compress JPG/PNG/WebM. Compress **source files** on the server:

### Hero video (largest impact)

```bash
cd /var/www/senbsen_main/storage/uploads

# Desktop WebM — target under 3 MB
ffmpeg -i "Senbsen Logo intro.webm" -c:v libx264 -crf 28 -preset slow -an -movflags +faststart "Senbsen Logo intro-optimized.mp4"

# Mobile — keep under ~2 MB
ffmpeg -i "Mobile Senbsen Logo intro.mp4" -c:v libx264 -crf 28 -preset slow -an -movflags +faststart "Mobile Senbsen Logo intro-optimized.mp4"
```

Update hero slide URLs in **Admin → Hero Slides** (or DB) to the new files. **Use a new filename** so browsers fetch fresh files (cache busting).

### Hero banners & team photos

```bash
# Example: WebP hero ~150–250 KB
ffmpeg -i "Banner 1.jpg" -vf "scale=1920:-2" -quality 82 "Banner 1.webp"
ffmpeg -i "M Banner 1.jpg" -vf "scale=828:-2" -quality 82 "M Banner 1.webp"
```

Targets:

| Asset | Max width | Target size |
|-------|-----------|-------------|
| Hero desktop | 1920px | &lt; 250 KB (WebP) |
| Hero mobile | 828px | &lt; 120 KB (WebP) |
| Product card | 800px | &lt; 100 KB |
| Team photo | 600px | &lt; 80 KB |

After replacing files, purge Cloudflare (if used) or wait for 30d browser cache on `/storage/` unless you use **new filenames**.

---

## 7. After admin content changes

| Change | Action |
|--------|--------|
| New `npm run build` | Upload `dist/`, reload nginx (HTML is `no-cache`) |
| Same filename in `/storage/` | Browsers keep old file up to **30 days** — prefer **new filename** |
| Settings/products in DB | Public API cache clears within **5 minutes** or reload nginx: `sudo systemctl reload nginx` |

---

## 8. Troubleshooting

| Symptom | Check |
|---------|--------|
| `nginx -t` fails on `senbsen_public_api` | Install `conf.d/senbsen-proxy-cache.conf` (step 3A) |
| 502 on `/api/` | Backend down: `curl http://127.0.0.1:5002/api/health` |
| Old homepage after deploy | Hard refresh; confirm `dist/index.html` timestamp on server |
| Audit still &gt; 5 MB | Chrome DevTools → Network → filter Img/Media; compress those URLs |
| `X-Cache-Status` missing | Request must be `GET` under `/api/public/` |

---

## 9. Checklist before re-running SEO audit

- [ ] `senbsen-proxy-cache.conf` + `senbsen.in.conf` deployed, `nginx -t` OK
- [ ] Fresh `dist/` with prerender (`npm run build`)
- [ ] Hero video &lt; 3 MB; banners in WebP or compressed JPG
- [ ] Cloudflare enabled (optional but helps US TTFB)
- [ ] PageSpeed: https://pagespeed.web.dev/report?url=https://senbsen.in
