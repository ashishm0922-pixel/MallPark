# MallPark — Architecture Overview

## 1. What this document is

A principal-engineer-level design record for evolving MallPark from a working hackathon frontend + a
functional REST backend into an "enterprise smart parking platform" shape — **without** breaking what
already works. It covers what's built, why it's built that way, and what's deliberately deferred.

This is written against the codebase as it exists after two prior build phases:
1. A React + Bootstrap 5 frontend (self-contained, `localStorage`-backed digital twin, fully working demo).
2. A Node/Express/MongoDB REST backend (`backend/`) implementing auth, floors, slots, vehicles, sessions,
   reservations, payments, analytics — already a legitimate modular monolith, already wired into the
   frontend for auth and analytics (with graceful fallback if the backend isn't running).

Everything below **evolves** that backend rather than replacing it.

## 2. Guiding decision: modular monolith, not microservices

Per the brief's own instruction (§48): microservices are not introduced "for appearance." MallPark runs as
one Node process with clean internal module boundaries:

```
routes -> middleware (auth/permission/validation) -> controllers -> services -> repositories -> models
                                                            |
                                                     domain (entities, state machines, events)
                                                            |
                                              intelligence (allocation, congestion, prediction*)
```
`*` = interface defined, implementation deferred — see §7.

Why this boundary shape specifically: **controllers stay thin** (parse request, call a service, shape the
response) and **services own business rules** (the smart-allocation engine, the reservation overlap check,
fee calculation). This is exactly the seam a real team would cut along if/when a piece (e.g. the allocation
engine, or a single mall's traffic) genuinely needed to become its own deployable service — no rewrite,
just extraction. That's what "architect for a later split without rewriting business logic" (§1) means in
practice: put the business logic somewhere that doesn't know it's living inside an Express process.

## 3. Multi-tenant hierarchy

```
Organization  (e.g. "Phoenix Malls Pvt Ltd")
  └─ Mall            (e.g. "Phoenix Mall - Pune")
       └─ Building     (most malls: exactly one; modeled anyway so a mall with an annex isn't a special case)
            └─ Floor
                 └─ Zone       (e.g. "Zone C", a section of a floor - groups slots for congestion/allocation)
                      └─ ParkingSlot
```

Implementation choice: **every tenant-scoped document carries an explicit `organizationId` and `mallId`**
(denormalized, not just reachable via a parent chain) so that:
- every query that must never leak across tenants can filter on a single indexed field instead of an
  expensive `$lookup` chain, and
- a bug in a *deeper* join can't accidentally leak data — the safety check is one field away, not five joins away.

`requireTenantScope` middleware resolves the caller's `mallId` (from their user record, or from a header
for platform_admins operating across malls) and every repository method requires it as a parameter — there
is no "list all slots" method that doesn't take a mall filter. That's the actual isolation mechanism: not a
convention developers have to remember, but a function signature that doesn't compile^Wrun without it.

## 4. Domain: parking slot state machine

Old model: a slot's `status` field could be set to anything by any writer. New model
(`backend/src/domain/parkingSlotStateMachine.js`): every transition is checked against an explicit table
before being written.

```
AVAILABLE  --reserve-->  RESERVED  --checkIn-->  OCCUPIED  --exit-->  AVAILABLE
AVAILABLE  --occupy-->   OCCUPIED  --exit-->     AVAILABLE
RESERVED   --cancel-->   AVAILABLE
ANY        --setMaintenance/setBlocked/setOutOfService--> MAINTENANCE/BLOCKED/OUT_OF_SERVICE
MAINTENANCE/BLOCKED/OUT_OF_SERVICE --clear--> AVAILABLE
```
Anything not in that table throws a domain error (`InvalidStateTransitionError`) before touching the
database — this is what makes "do not allow invalid state transitions" (§7) an actual guarantee instead of
a comment.

## 5. Permission model

Roles (`customer`, `employee`→`parking_operator`/`supervisor`, `manager`→`mall_admin`,
`organization_admin`, `platform_admin` — see `domain/permissions.js` for the exact mapping onto the
existing `employee/manager/admin` roles already used by the frontend's login, kept intact) each resolve to
a **set of permissions**, not just a role string:

```
parking.read  parking.write  parking.assign  parking.exit
analytics.read  users.manage  billing.manage  system.manage
```

`requirePermission('parking.assign')` is checked server-side on every mutating parking route. The frontend
never gets to decide what it's allowed to do — it can hide a button, but the button doing nothing without
the right permission is enforced in Express, not React. This directly satisfies §5/§6's "never rely only on
frontend authorization."

## 6. Real-time architecture

Socket.IO server (`backend/src/sockets/index.js`) attached to the same HTTP server Express uses (no
separate process — a modular monolith doesn't need one). Every state-changing controller action
(entry/exit/assign/reserve/cancel, plus the simulation engine) emits a **domain event**
(`backend/src/events/`) which the socket layer subscribes to and re-broadcasts to the relevant mall's
room (`mall:<mallId>`) — so Mall A's dashboard never receives Mall B's events, satisfying tenant isolation
for real-time too.

```
controller action -> domain event emitted -> socket layer re-broadcasts to mall room -> connected dashboards update
```

REST remains the source of truth for *initial* state (a dashboard that just loaded calls `GET
/api/v1/parking` once); WebSocket only carries *deltas* after that — exactly the split described in §9.
Client-side reconnection is handled by Socket.IO's own backoff; the frontend hook additionally re-fetches
REST state on reconnect in case it missed events while disconnected (WebSocket is a nice-to-have
accelerant, never the only path to correct state).

## 7. What's implemented now vs. designed-and-deferred

| Area | Status |
|---|---|
| Multi-tenant hierarchy, slot state machine | **Implemented** this phase |
| Permission-based authZ | **Implemented** this phase |
| Smart allocation engine (scoring, not first-match) | **Implemented** this phase |
| Congestion engine (LOW/MED/HIGH/CRITICAL) | **Implemented** this phase |
| Sensor/vehicle simulation engine + start/stop/reset API | **Implemented** this phase |
| Socket.IO real-time gateway | **Implemented** this phase |
| `/api/v1` + standard response envelope | **Implemented** this phase |
| Path optimization (graph/Dijkstra) | Interface documented, not implemented — see `ROADMAP.md` |
| Predictive analytics (occupancy/demand forecasting) | Interface documented, not implemented |
| Dynamic pricing engine | Interface documented, not implemented |
| EV charging platform | Deferred — reuses existing `EV` vehicleType/slot type, no dedicated station/port/session model yet |
| Billing/invoicing beyond simulated payments | Deferred - existing `Payment` model covers the simulated-payment case only |
| Redis caching, BullMQ background jobs | Deferred - see `ROADMAP.md` for why, and the exact seam to add them at |
| Audit logging, alert engine, command center dashboard | Deferred |
| Docker, CI/CD, OpenAPI/Swagger, automated test suite, load testing | Deferred |

Every deferred item is documented in `docs/architecture/ROADMAP.md` with the reason it's deferred (usually:
genuinely needs infrastructure - Redis, a queue worker, a real payment processor - that doesn't exist yet
in this environment, or is a large enough surface to deserve its own phase rather than a rushed stub) and
the concrete next step to implement it.

## 8. Why not further right now

Two honest constraints shaped this phase's cutoff, stated plainly rather than silently skipped:
1. **No Redis/Docker daemon available in this build environment** — code that depends on them can be
   written but not actually run and verified here, and shipping unverified infrastructure code contradicts
   this project's own testing requirement (§31, §49: "do not continue with broken code"). These are fully
   specified in the roadmap with the exact library choices and integration points instead.
2. **Breadth vs. depth** - implementing all 21 phases shallowly in one pass produces exactly the "huge
   amount of code" the brief explicitly warns against (§ Final Instruction). The six items marked
   "Implemented this phase" above were chosen because they are (a) the highest demo-visible value (smart
   allocation, real-time, simulation are the three most "wow" features a judge will actually interact
   with), and (b) fully implementable and verifiable with what's available right now.
