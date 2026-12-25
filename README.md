# Mashpi Farms — Luxury Nature Retreat (Bangalore)



Enterprise-grade resort website: three curated cottages, organic farm experiences, date-based booking, and secure payments.



## Stack



- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router

- **Backend**: Node.js, Express, MongoDB (Mongoose)

- **Payments**: Stripe (test mode)

- **Admin**: JWT-protected dashboard



## Quick start



### Prerequisites



- Node.js 18+

- MongoDB (local or Atlas)



### 1. Backend



```bash

cd backend

cp .env.example .env

# Edit .env with MONGODB_URI, JWT_SECRET, STRIPE keys

npm install

npm run seed

npm run dev

```



API runs at `http://localhost:5000`



### 2. Frontend



```bash

cd frontend

cp .env.example .env

npm install

npm run dev

```



Site at `http://localhost:5173`



### Admin panel

- **Local:** `http://localhost:5173/admin`
- **Production:** `https://your-domain.com/admin`

Sign in at `/admin` with the passcode from `ADMIN_PASSWORD` in `backend/.env` (default `2233` after `npm run seed`).



## Environment



See `backend/.env.example` and `frontend/.env.example`.



## Production

**Public site:** [https://www.mashpifarms.com/](https://www.mashpifarms.com/)

**API (Render):** `https://mashpi.onrender.com` — health check: `/api/health`

**Render API service (fast deploys):** set **Root Directory** to `backend`, **Build** `npm install`, **Start** `npm start`. Host the SPA on Vercel (`frontend/`). Repo `.renderignore` excludes `frontend/` so API uploads stay ~30 MiB (not ~180 MiB from videos still in git). Site MP4s live on ImageKit — not in git. Frontend build prunes `dist/videos` and `dist/hero` when ImageKit env is set. Pin Node with `backend/.node-version` (20) in Render if you want to avoid default Node 24 installs.

Build frontend: `cd frontend && npm run build`  

**Vercel:** set Root Directory to `frontend`. `frontend/vercel.json` rewrites all routes to `index.html` so `/login`, `/cottages/:slug`, etc. work (SPA).  

| Where | What to set |
| --- | --- |
| **Render → API env** | `CLIENT_URL=http://localhost:5173,https://www.mashpifarms.com,https://mashpifarms.com` (comma-separated). Set `API_PUBLIC_URL=https://mashpi.onrender.com` for Google place photo URLs. |
| **Frontend host env** (set **before** `npm run build` — Vite bakes these in) | `VITE_API_URL=https://mashpi.onrender.com/api`, `VITE_SITE_URL=https://www.mashpifarms.com`, `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_GOOGLE_MAPS_API_KEY`, `VITE_GOOGLE_MAP_ID`, ImageKit vars |
| **Clerk Dashboard** | **Domains** → `https://www.mashpifarms.com` and `https://mashpifarms.com`. **Paths** → sign-in `/login`, sign-up `/sign-up`. |
| **Google Cloud** | Browser key HTTP referrers: `https://www.mashpifarms.com/*`, `https://mashpifarms.com/*`, plus `http://localhost:5173/*` for local dev. Server key on Render: `GOOGLE_PLACES_API_KEY` for autocomplete & nearby data. |

Set `ADMIN_PASSWORD` to a strong secret on production API deploys.
