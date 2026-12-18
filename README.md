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

With `VITE_ADMIN_SKIP_AUTH=true` in `frontend/.env` (default locally), use **Continue without login (dev)** until MongoDB is seeded.

After `npm run seed`, sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`.

Before production: set `VITE_ADMIN_SKIP_AUTH=false` so the dashboard requires login.



## Environment



See `backend/.env.example` and `frontend/.env.example`.



## Production

**API (Render):** `https://mashpi.onrender.com` — health check: `/api/health`

**Render API service (fast deploys):** set **Root Directory** to `backend`, **Build** `npm install`, **Start** `npm start`. Host the SPA on Vercel (`frontend/`). Repo `.renderignore` excludes `frontend/` so API uploads stay ~30 MiB (not ~180 MiB from videos still in git). Site MP4s live on ImageKit — not in git. Frontend build prunes `dist/videos` and `dist/hero` when ImageKit env is set. Pin Node with `backend/.node-version` (20) in Render if you want to avoid default Node 24 installs.

Build frontend: `cd frontend && npm run build`  

**Vercel:** set Root Directory to `frontend`. `frontend/vercel.json` rewrites all routes to `index.html` so `/login`, `/cottages/:slug`, etc. work (SPA).  

| Where | What to set |
| --- | --- |
| **Render → API env** | `CLIENT_URL` = your live site origin(s), comma-separated (include `http://localhost:5173` if you still develop against production API). Set `API_PUBLIC_URL=https://mashpi.onrender.com` for Google place photo URLs. |
| **Frontend host env** (set **before** `npm run build` — Vite bakes these in) | `VITE_API_URL=https://mashpi.onrender.com/api` (**not** `localhost` on Vercel), `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_GOOGLE_MAPS_API_KEY`, `VITE_GOOGLE_MAP_ID` |
| **Clerk Dashboard** | **Domains** → add your live site (e.g. `https://your-app.pages.dev`). **Paths** → sign-in `/login`, sign-up `/sign-up`. |
| **Google Cloud** | Browser key: HTTP referrers must include your live origin (`https://your-domain.com/*`). Server key on Render: `GOOGLE_PLACES_API_KEY` for autocomplete & nearby data. |

Turn off `VITE_ADMIN_SKIP_AUTH` on any public frontend deploy.
