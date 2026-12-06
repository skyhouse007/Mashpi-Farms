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



Build frontend: `cd frontend && npm run build`  

Serve API with `NODE_ENV=production` and configure `CLIENT_URL` for CORS.
