# ReceiptForge — `receipts.devbench.co.in`

Free, client-side generator for receipts, bills and invoices. Inspired by sites
like freeforonline.com but rebuilt from scratch with a fresh **ReceiptForge**
brand, a cleaner UI, and a zero-data-collection promise.

## What's inside

```
.
├── index.html                 # Marketing landing page
├── 404.html
├── sitemap.xml
├── robots.txt
├── assets/
│   ├── css/style.css          # All site styles
│   ├── js/main.js             # Mobile nav, smooth-scroll, year stamp
│   ├── js/partials.js         # Injects shared header/footer
│   ├── js/generator.js        # Generic form → preview → PDF engine
│   └── img/                   # logo.svg, favicon.svg
├── pages/                     # About, Contact, Privacy, Terms, Cookies, Disclaimer
└── tools/                     # 9 generator pages
    ├── rent-receipt.html
    ├── fuel-bill.html
    ├── driver-salary-slip.html
    ├── lta-receipt.html
    ├── internet-invoice.html
    ├── book-invoice.html
    ├── helper-bill.html
    ├── restaurant-bill.html
    └── delivery-invoice.html
```

No build step. No npm. Pure HTML + CSS + JS. PDFs are produced in-browser using
`html2canvas` + `jsPDF` loaded from CDN — your visitors' data never leaves their
device.

## Local preview

```bash
cd receipts
python3 -m http.server 8080
# open http://localhost:8080
```

(File:// won't work because the root-relative paths assume a real web root.)

## Deploying to `receipts.devbench.co.in`

You have three easy options.

### Option A — Nginx on your own VPS (recommended)

1. Copy this directory onto the server, e.g. `/var/www/receipts/`.
2. Drop in this server block:

```nginx
server {
    listen       80;
    server_name  receipts.devbench.co.in;

    # Let's Encrypt will rewrite this to 443 after certbot runs.
    root /var/www/receipts;
    index index.html;

    # Pretty error pages
    error_page 404 /404.html;

    # Cache the static assets
    location /assets/ {
        access_log off;
        expires 30d;
        add_header Cache-Control "public, max-age=2592000, immutable";
    }

    # No caching for HTML so updates ship instantly
    location ~ \.html$ {
        add_header Cache-Control "no-cache";
    }

    # Try direct file, then file.html, then 404
    location / {
        try_files $uri $uri/ $uri.html =404;
    }

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;
}
```

3. Add DNS: an `A` (or `CNAME`) record pointing `receipts.devbench.co.in` → your
   server IP.
4. Get HTTPS:
   ```bash
   sudo certbot --nginx -d receipts.devbench.co.in
   ```

### Option B — Netlify / Cloudflare Pages / Vercel

1. Push this folder to a Git repo.
2. Create a new Netlify (or Pages / Vercel) site, point it at the repo.
3. **Build command:** *(leave blank — it's pure static)*
4. **Publish directory:** `/`
5. Add a custom domain `receipts.devbench.co.in` and follow the DNS
   instructions Netlify shows you.

### Option C — Static S3 + CloudFront

`aws s3 sync . s3://receipts-devbench-co-in --delete --exclude "README.md" --exclude ".git/*"`
then point a CloudFront distribution and Route 53 record at the bucket.

## Customising

- **Brand colours / fonts:** `assets/css/style.css` (top of file, `:root`).
- **Logo:** `assets/img/logo.svg` and `assets/img/favicon.svg`.
- **Header / footer markup:** `assets/js/partials.js`.
- **A new generator:** copy any file in `tools/`, change the `RF_CONFIG` block
  at the bottom (`prefix`, `filename`, `template`), and adjust the form fields.

## Privacy claim is real

`generator.js` uses no `fetch`, no analytics, no localStorage of form data. The
two CDN scripts (`html2canvas`, `jsPDF`) are static asset fetches. Everything
the user types is rendered into the DOM and rasterised to a PDF locally.

## Roadmap

- [ ] Optional logo upload per generator
- [ ] Hindi / regional UI
- [ ] Multi-page invoice (200+ line items)
- [ ] Save & resume (encrypted localStorage)
- [ ] Custom themes per organisation
