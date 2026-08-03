# SmartPark AI

**Intelligent Digital Twin for Mall Parking Management**

A premium, fully front-end mall parking management platform built for a national hackathon. Employees and
managers get a live "digital twin" of every parking floor, smart slot recommendations, real-time analytics,
and a live activity feed — while customers get availability, digital tickets, and a "Find My Car" tool.

There is **no backend**. All state lives in React Context + `localStorage`, seeded from generated mock data,
with a live simulation engine that makes the whole app feel alive out of the box.

## Tech stack

- React 18 (Vite)
- React Router 6
- Framer Motion (animations)
- Recharts (analytics charts)
- React Icons
- Context API + localStorage (no backend, no database)

## Getting started

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

```bash
npm run build
npm run preview
```

## Demo logins

| Role | Username | Password |
|------|----------|----------|
| Manager | `manager` | `manager123` |
| Employee | `employee` | `employee123` |
| Customer | `customer` | `customer123` (or "Continue as guest") |

## What to explore

- **Landing page** (`/`) — hero, live stats pulled from the real app state, features, and FAQ.
- **Parking Layout** (`/app/parking`) — the headline feature: four floors (Ground, P1, P2, P3), 100 slots
  each, color-coded by status (available / occupied / reserved) with EV and accessible slot markers. Click
  any slot for full details, or use "Assign Vehicle" for the AI slot recommendation flow.
- **Vehicle Search / Find Vehicle** (`/app/search`, `/app/find`) — instant lookup by plate, owner, or slot,
  with animated highlight-and-zoom on the parking map.
- **Analytics** (`/app/analytics`) — occupancy trends, revenue, hourly traffic, peak hours, vehicle mix, and
  floor comparison, all built on Recharts.
- **Customer Portal** (`/customer/*`) — availability, charges calculator, Find My Car, digital ticket,
  parking history, and mall navigation.
- **Presentation Mode** — click "Start Demo" in the top bar to watch vehicles arrive and leave, revenue
  climb, and notifications stream in automatically.
- **Command palette** — press `Ctrl+K` / `Cmd+K` anywhere in the app to jump to a page or find a vehicle.

## Project structure

```
src/
  app/            AppProviders — composes every context provider
  components/
    common/       Buttons, cards, modals, toasts, command palette, skeletons
    layout/       Sidebar, topbar, protected routes, app shells
    landing/      Marketing page sections
    parking/      Parking grid, slot cells, assign/reserve modals, find-my-car
    dashboard/    Stat tiles, recent activity feed
    charts/       Recharts wrappers (area, bar, line, pie, composed)
  pages/          Route-level pages (dashboard, parking, analytics, customer/*...)
  context/        Auth, Parking, Notification, Theme, Simulation, UI contexts
  data/           Mock data generators (parking, vehicles, employees, analytics, notifications)
  hooks/          Reusable hooks (animated counters, etc.)
  utils/          Formatting, storage, id generation, fee/distance math
  constants/      Shared enums, nav config, storage keys
  styles/         Design tokens + per-feature stylesheets, imported from index.css
```

## Notes

- All parking/vehicle state persists to `localStorage` after first load. To reset the demo, clear
  localStorage for this site (keys are prefixed `smartpark_`).
- Pricing logic lives in `src/utils/format.js` (`calculateFee`) — ₹40 first hour, ₹30 every additional hour.
- The "smart slot recommendation" algorithm lives in `src/context/ParkingContext.jsx` (`recommendSlot`).
