# MallPark

**Intelligent Digital Twin for Mall Parking Management**

A full-stack mall parking management platform. Employees and managers get a live "digital twin" of every
parking floor, smart slot recommendations, real-time analytics, and a live activity feed — while customers
get availability, digital tickets, and a "Find My Car" tool.

## 1. Project overview

The project root is split into two independent folders — `frontend/` and `backend/` — each with its own
`package.json`, `node_modules`, and `.env`. They're started separately (two terminals) and talk to each
other over HTTP on `localhost`.

- **Frontend** (`/frontend`): React + Bootstrap single-page app. Fully self-contained out of the box — it
  seeds mock data into `localStorage` and works with zero setup, no backend required to demo it.
- **Backend** (`/backend`): a separate, optional Node.js + Express + MongoDB REST API implementing the same
  domain (users, floors, slots, vehicles, sessions, reservations, payments, analytics) with real
  authentication and persistence. The frontend's `AuthContext` (login/register) and the Analytics page are
  wired to call this backend when it's running, and fall back to the local mock engine if it isn't — so the
  app never breaks, whether or not you've started the backend.
- The rest of the parking engine (the digital twin grid, assign/exit/reserve actions) currently runs on its
  own local `localStorage`-backed engine in `frontend/src/context/ParkingContext.jsx`. The backend fully
  implements equivalent REST endpoints for all of that (see `backend/API_DOCUMENTATION.md`) and ships a
  matching `frontend/src/services/` client layer, ready to wire in as a next step.

## 2. Tech stack

**Frontend:** React 18 (Vite), React Router 6, Bootstrap 5, Framer Motion, Recharts, React Icons, Context API.
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, cors, dotenv, express-validator.

## 3. Folder structure

```
MallPark-App/
├── frontend/                 React app (own package.json, node_modules, .env)
│   ├── src/                   see structure below
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   └── .env.example
├── backend/                  Backend API (own package.json, node_modules, .env)
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/        auth, user, parking, floor, vehicle, reservation, payment, analytics, simulation
│   │   ├── middleware/         authMiddleware, permissionMiddleware, tenantMiddleware, errorMiddleware, requestContext
│   │   ├── models/             Organization, Mall, Building, User, ParkingFloor, ParkingSlot, Vehicle,
│   │   │                       ParkingSession, Reservation, Payment
│   │   ├── domain/             AppError, permissions, parkingSlotStateMachine
│   │   ├── intelligence/       allocationEngine (smart slot scoring), congestionEngine
│   │   ├── simulation/         sensorSimulator (demo IoT simulation)
│   │   ├── events/, sockets/   domain events + Socket.IO real-time gateway
│   │   ├── routes/             one file per resource, mounted under /api/v1 and /api
│   │   └── app.js              Express app assembly
│   ├── seed/seed.js
│   ├── .env.example
│   ├── API_DOCUMENTATION.md
│   └── server.js              thin entrypoint (connects DB, starts HTTP + WebSocket server)
├── docs/architecture/         overview.md, ROADMAP.md
└── README.md                  (this file)
```

Frontend structure (`frontend/src/`):
```
frontend/src/
  app/            AppProviders — composes every context provider
  components/     common/, layout/, landing/, parking/, dashboard/, charts/
  pages/          Route-level pages (dashboard, parking, analytics, customer/*...)
  context/        Auth, Parking, Notification, Theme, Simulation, UI contexts
  services/       Backend API client (api.js + per-resource services)
  data/           Mock data generators (used when no backend is running)
  utils/          Formatting, storage, id generation, fee/distance math
  constants/      Shared enums, nav config, storage keys
  styles/         Design tokens + per-feature stylesheets
```

## 4. Installation

Run each in its own terminal, from the project root:

```bash
# Frontend
cd frontend
npm install

# Backend
cd backend
npm install
```

## 5. MongoDB setup

Pick one:
- **Local MongoDB** — install MongoDB Community Server, then just run it (`mongod`). Default connection
  string `mongodb://127.0.0.1:27017/mallpark` (already the default in `.env.example`) will work as-is.
- **MongoDB Atlas** (free tier, no local install) — create a cluster at mongodb.com/atlas, add your IP to
  the network access list, create a database user, and copy the connection string it gives you into
  `MONGO_URI` (see below).

## 6. Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in real values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mallpark
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
FIRST_HOUR_RATE=40
ADDITIONAL_HOUR_RATE=30
```

Frontend: copy `frontend/.env.example` to `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
```
Vite only exposes variables prefixed `VITE_` to the browser (`import.meta.env.VITE_API_URL`) - this is why
the frontend doesn't just read `process.env` directly.

## 7. Running the backend

```bash
cd backend
npm install
npm run seed     # populates MongoDB with floors/slots/users/sessions - see step 8
npm start        # or: npm run dev  (auto-restarts on file changes)
```
You should see:
```
MongoDB connected: 127.0.0.1/mallpark
Server running on port 5000
```

## 8. Seed the database

```bash
cd backend
npm run seed          # wipes and repopulates every collection
npm run seed:destroy  # just wipes everything, no reseed
```
Seeds: 4 floors x 100 slots (400 total, car/bike/EV mix), 5 demo user accounts (see below), ~35% of slots
occupied with active sessions, ~6% reserved, plus several days of completed session history so
`/api/analytics/*` has real numbers immediately.

## 9. Running the frontend

```bash
cd frontend
npm install
npm run dev
```
Open the URL shown in the terminal (usually http://localhost:5173). Works with or without the backend
running (see "Project overview" above).

## 10. API documentation

Full endpoint-by-endpoint reference (method, auth, role, request/response bodies, error cases):
**`backend/API_DOCUMENTATION.md`**

## 11. Default demo accounts

Same credentials both in the frontend's local mock login AND seeded into the real backend, so they work
either way:

| Role | Username | Password |
|------|----------|----------|
| Manager | `manager` | `manager123` |
| Employee | `rahul` | `rahul1234` |
| Employee | `priya` | `priya1234` |
| Customer | `customer` | `customer123` (or "Continue as guest" - guest mode is local-only) |
| Admin (backend only) | `admin` | `admin1234` |

## 12. Troubleshooting

- **"MongoDB connection failed" on backend start** — MongoDB isn't running / `MONGO_URI` is wrong. Start
  `mongod` locally, or double check your Atlas connection string and that your current IP is allow-listed.
- **Frontend login doesn't seem to hit the backend** — confirm `backend` is running on port 5000 and the
  frontend's `.env` has `VITE_API_URL` pointing at it, then restart `npm run dev` (Vite only reads `.env` on
  startup). If the backend isn't reachable, `AuthContext` automatically falls back to the local demo
  accounts, so login still works either way.
- **CORS errors in the browser console** — make sure `backend/.env`'s `CORS_ORIGIN` matches the exact origin
  your frontend is running on (default `http://localhost:5173`).
- **401 Unauthorized on an API call** — your token expired or wasn't sent; log out and back in.
- **`npm run seed` fails with a connection error** — same as the first point above; the seed script needs a
  reachable MongoDB before it can write anything.
- **Port already in use** — change `PORT` in `backend/.env`, or stop whatever else is using port 5000.

## What to explore

- **Landing page** (`/`) — hero, live stats pulled from real app state, features, FAQ.
- **Parking Layout** (`/app/parking`) — the headline feature: four floors, 100 slots each, color- and
  shape-coded by status, with EV/accessible/cycle markers, hover tooltips, and a real digital-twin layout
  (entry/exit lanes, drive aisle). Click any slot for full details, or use "Assign Vehicle" for the smart
  slot recommendation flow.
- **Vehicle Search** (`/app/search`) — instant lookup by plate, owner, or slot, with a "Locate" button that
  highlights the exact slot on the parking map.
- **Analytics** (`/app/analytics`) — occupancy trends, revenue, hourly traffic, peak hours, vehicle mix,
  floor comparison, plus a plain-language insights panel.
- **Customer Portal** (`/customer/*`) — availability, charges calculator, Find My Car, digital ticket.
- **Presentation Mode** — "Start Demo" in the top bar to watch vehicles arrive/leave and revenue climb live.
- **Command palette** — `Ctrl+K` / `Cmd+K` anywhere to jump to a page or find a vehicle.

## Notes

- Parking/vehicle state (outside of auth) persists to `localStorage`. To reset the local demo data, clear
  localStorage for this site (keys prefixed `smartpark_`).
- Pricing logic lives in both `frontend/src/utils/format.js` (frontend) and
  `backend/src/utils/calculateParkingFee.js` (backend) — same formula: ₹40 first hour, ₹30 every additional
  hour, configurable via env on the backend.
- See `docs/architecture/overview.md` and `docs/architecture/ROADMAP.md` for the enterprise-architecture
  pass (multi-tenant hierarchy, smart allocation, real-time gateway, simulation engine, and what's
  deliberately deferred and why).
