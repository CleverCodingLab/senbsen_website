# Senbsen India – Web Application

![Vite](https://img.shields.io/badge/Vite-React-blueviolet)
![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-Styled-38bdf8)
![Status](https://img.shields.io/badge/Status-Active-success)

---

## About the Company

**A Full-Service Provider Offering Seamless End-To-End Integration**
*Our experiments with hard work have led to beautiful machinery.*

Senbsen India is a comprehensive solutions provider for the woodworking and furniture manufacturing industry. We help businesses set up and scale production for wooden furniture and panel-based products such as plywood and MDF.

Our services cover the complete lifecycle:

* Expert consulting
* Machinery selection
* Layout planning
* Installation, testing, and commissioning
* Operator training
* After-sales support
* Repairs, spare parts, and consumables

We work closely with globally trusted machinery manufacturers to deliver reliable, high-performance solutions for both new and established manufacturing plants.

---

## About This Project

This repository contains the **frontend web application** for **Senbsen India**, designed to support:

* Lead generation
* Business inquiries
* Product visibility
* Digital brand presence

The application is built with scalability and performance in mind and integrates with a backend API for data handling.

---

## Project Architecture

```
Frontend (React + Vite)
        ↓
Backend API (Node.js)
        ↓
Database / Google Sheets
```

* Frontend handles UI & user interactions
* Backend manages business logic, leads, and integrations

---

## Tech Stack

**Frontend**

* Vite
* React
* TypeScript
* Tailwind CSS
* shadcn/ui

**Backend (separate repository / service)**

* Node.js
* Express
* Google Sheets API / Database

---

## Getting Started (Local Development)

### Prerequisites

* Node.js (v18+ recommended)
* npm

Install Node.js using **nvm**:
[https://github.com/nvm-sh/nvm#installing-and-updating](https://github.com/nvm-sh/nvm#installing-and-updating)

---

### Installation Steps

```sh
# 1. Clone the repository
git clone <YOUR_GIT_URL>

# 2. Navigate to the project directory
cd <YOUR_PROJECT_NAME>

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

The application will be available at:

```
http://localhost:5173
```

---

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

⚠️ Environment variables are **baked at build time**.
Update them **before running the production build**.

---

## Build for Production

```sh
# Set your production API before building (required for prerendered product/blog content)
# Windows PowerShell:
#   $env:VITE_API_URL="https://senbsen.in/api"
npm run build
```

This generates optimized static files in the `dist/` folder. The `postbuild` step:

1. Writes per-route meta HTML for key listing pages
2. **Prerenders** public routes with Playwright so crawlers/LLMs see real page content in raw HTML (not only an empty `#root`)

First-time setup installs Chromium for prerender:

```sh
npx playwright install chromium
```

Skip prerender for a faster build (empty `#root` in HTML, like before):

```sh
$env:SKIP_PRERENDER="1"
npm run build
```

---

## Deployment

The production build can be deployed using:

* Nginx
* Vercel
* Netlify
* Any VPS or static hosting provider

### VPS + Nginx (senbsen.in)

See **[`deploy/nginx/DEPLOY.md`](deploy/nginx/DEPLOY.md)** for the full VPS checklist (build, upload, verify, Cloudflare, image compression).

1. On the server, build and copy `dist/` (or build on the VPS after `git pull`).
2. Use the reference config: [`deploy/nginx/senbsen.in.conf`](deploy/nginx/senbsen.in.conf)
   - Enables **HTTP/2** (`listen 443 ssl http2`)
   - Long cache for hashed `/assets/`, 30d cache for `/storage/`
   - Serves **prerendered** routes via `try_files $uri $uri/ $uri/index.html /index.html`
   - Redirects `www` → `senbsen.in` and HTTP → HTTPS

```sh
sudo cp deploy/nginx/senbsen.in.conf /etc/nginx/sites-available/senbsen.in
sudo nginx -t && sudo systemctl reload nginx
```

Verify HTTP/2:

```sh
curl -I --http2 https://senbsen.in | grep -i HTTP
# Expect: HTTP/2 200
```

Ensure the backend API is reachable and correctly configured in the environment variables.

---

## About Senbsen India

Senbsen India is a trusted name in advanced woodworking machinery, helping businesses manufacture furniture efficiently and stress-free. Our machines use modern technology to save time, reduce waste, and improve productivity.

We are committed to strengthening the Indian furniture industry by delivering dependable solutions and long-term support.

**Don’t settle for anything less — choose Senbsen India for all your woodworking solutions.**

---

## License

This project is proprietary and intended for internal or authorized business use.
License terms can be defined based on deployment or partnership requirements.

---

## Contact

For business inquiries, machinery solutions, or partnerships, please contact **Senbsen India** through official channels.

---
