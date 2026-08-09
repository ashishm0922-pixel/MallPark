# MallPark — Deferred Phases & Roadmap

Companion to `overview.md` §7/§8. Every row below is something the original 50-section brief asked for
that is **not implemented yet**, in the order a real team would tackle it next. Each entry states *why* it
was deferred (never "ran out of time" alone — a concrete blocker or sequencing reason), the *interface* or
seam already left for it (so adding it later is additive, not a rewrite), and the *next concrete step*.

Per the brief's own §49: "When a feature is too complex to implement safely in the current phase, create the
correct abstraction/interface and document the next implementation step rather than writing fake
functionality." Nothing below has a fake/stub endpoint sitting in the API — if it's not implemented, it's
simply not routed yet, rather than routed to something that pretends to work.

---

## 1. Known gap: session-level documents aren't mall-scoped yet

**What's true today:** `ParkingSlot` and `ParkingFloor` carry `mallId` directly (added this phase — see
overview.md §3). `ParkingSession`, `Reservation`, and `Payment` do **not** — they're only reachable via
`slotId`/`floorId`. `analyticsController.getRevenue` and the vehicle-count metrics in `getOverview` are
therefore mall-wide, not per-mall, on a deployment with more than one mall. This is flagged in a code
comment at the top of `analyticsController.js` rather than silently shipped.

**Why deferred:** every other tenant-scoping change this phase was a pure additive field + index. This one
touches three schemas plus every controller that creates those documents (`parkingController.vehicleEntry`,
`reservationController.createReservation`, `paymentController.createPayment`, `seed/seed.js`,
`sensorSimulator.js`) plus a data migration for anything already seeded. Bundling it into this pass risked
the same "too much at once, nothing fully verified" failure mode the brief explicitly warns against.

**Next step:** add `mallId` (denormalized from the slot, same pattern as `ParkingSlot.mallId`) to
`ParkingSession` and `Reservation` at creation time; add it to `Payment` via its `ParkingSession` join at
creation time too. Then swap `analyticsController`'s two session-based aggregations to `$match: { mallId }`
like the slot-based ones already do. Estimated: one focused pass, no new dependencies.

## 2. Path optimization (Dijkstra / A*)

**Interface already implied by the data model:** `ParkingSlot.row`/`ParkingSlot.number` (added this phase
for the allocation engine's distance scoring — see `intelligence/allocationEngine.js`) are the beginning of
a coordinate system. A real path engine needs one more piece: a **floor graph** — nodes for entrance(s),
lane junctions, and slots; edges for walkable/driveable connections with distances. That graph doesn't
exist yet (no `Zone`-internal layout data is captured beyond a slot's row/number).

**Planned shape:**
```
// src/intelligence/pathfindingEngine.js
buildFloorGraph(floorId) -> { nodes: Map<nodeId, {x,y,type}>, edges: Map<nodeId, [{to, weight}]> }
findShortestPath(graph, fromNodeId, toNodeId) -> { path: [nodeId...], distance }
```
Dijkstra is sufficient (small per-floor graphs, non-negative weights) — A* would only pay off with a good
heuristic once real (x,y) coordinates exist, which they don't yet.

**Next step:** extend `ParkingSlot`/a new `LaneNode` model with real (x, y) coordinates during floor
creation (`floorController.createFloor` already generates slots in a loop — the same loop can assign
coordinates), then implement `buildFloorGraph` + Dijkstra over it.

## 3. Predictive occupancy / demand forecasting

**Planned shape:**
```
// src/intelligence/predictionEngine.js
forecastOccupancy(mallId, floorId, { forDate, forHour }) -> { predictedOccupancyPct, confidence }
```
Backed by bucketing `ParkingSession.entryTime` by hour-of-day × day-of-week (a `$group` aggregation over
history, no ML framework needed for a first version — a moving average per bucket is a legitimate baseline).

**Why deferred:** meaningful forecasting needs weeks of real historical sessions; the seed script only
generates 4 days of synthetic history (see `seed/seed.js`), which is enough to prove the aggregation query
works but not enough to demo a forecast that means anything. Shipping a forecast computed from 4 days of
random data would be exactly the "fake functionality" §49 prohibits.

**Next step:** once real usage data exists (or a much larger synthetic history is generated deliberately for
demo purposes), add the bucketed aggregation + a scheduled job (see §6 below) to refresh it periodically.

## 4. Dynamic pricing engine

**Planned shape:**
```
// src/intelligence/pricingEngine.js
computeRate(baseRatePerHour, { congestionLevel, hourOfDay, vehicleType }) -> ratePerHour
```
A multiplier table keyed by congestion level (reusing `congestionEngine.js`, already implemented) is a
straightforward extension — `LOW: 1.0, MEDIUM: 1.15, HIGH: 1.35, CRITICAL: 1.6`, for example.

**Why deferred:** this is a business/pricing-policy decision as much as an engineering one (what multipliers
are actually acceptable to charge customers), and `calculateParkingFee.js` is already wired into every fee
calculation site (`vehicleExit`, `sensorSimulator.simulateDeparture`) — swapping in dynamic multipliers is a
one-function change once the policy is decided, not a structural one.

**Next step:** decide the multiplier table, then have `calculateParkingFee` call
`pricingEngine.computeRate()` instead of using a flat rate.

## 5. EV charging platform

**What's true today:** `EV` exists as a `vehicleType` on `ParkingSlot` — an EV slot is just a slot, with no
concept of a charging session, port status, or energy delivered.

**Planned shape:** `ChargingStation` (portId, slotId, connectorType, powerKw, status), `ChargingSession`
(stationId, vehicleNumber, startedAt, endedAt, energyKwh, cost) — modeled the same way `ParkingSession`
already is, so `POST /api/v1/charging/start` / `/stop` would mirror `parkingController.vehicleEntry`/`Exit`'s
shape exactly.

**Why deferred:** a full second domain (station inventory, connector types, energy billing) is a large
enough surface to be its own phase, not a bolt-on to this pass.

## 6. Redis caching + BullMQ background jobs

**Why deferred — concretely, not just "no time":** this sandbox has no Redis daemon available and no path
to install one (same root-access/CDN-allowlist constraints documented for MongoDB in the backend build
phase). Code that imports `ioredis`/`bullmq` here could be written but never actually run or verified, which
would violate this project's own "don't ship broken/unverified code" rule.

**Seam already left:** `src/queues/` and `src/workers/` directories exist (empty) in the module boundary
diagram in overview.md §2 specifically so this slots in without restructuring anything else.

**Next step:** add `config/redis.js` (mirrors `config/db.js`'s connect-and-log-clearly pattern), wrap
`analyticsController`'s four read endpoints in a cache-aside helper keyed by `mallId:metric:date`, and move
`sensorSimulator`'s `setInterval` loop to a BullMQ repeatable job so simulation survives a server restart.

## 7. Audit logging

**Planned shape:** `AuditLog { actorId, action, entityType, entityId, before, after, requestId, ip,
createdAt }`, written from a small middleware that hooks `res.on('finish')` on mutating routes (the same
hook `requestContext.js` already uses for structured request logging — this is that same pattern, persisted
instead of only console-logged, and only for state-changing methods).

**Why deferred:** wanted the *mutation surface* (state machine, tenant scoping, permission checks) solid
first — an audit log is only trustworthy once the thing it's auditing enforces its own invariants correctly,
which is what this phase focused on instead.

**Next step:** add the model + middleware, mount the middleware only on POST/PUT/DELETE routes.

## 8. Alert engine + Command Center dashboard

**Planned shape:** `src/intelligence/alertEngine.js` subscribes to `domainEvents` (already implemented —
see `src/events/domainEvents.js`) for `CONGESTION_CHANGED` reaching `CRITICAL` and for slots stuck
`OCCUPIED` past a configurable threshold; persists an `Alert` document and re-emits `alert:raised` onto the
same event bus, which `src/sockets/index.js` would relay exactly like every other domain event already does
(no socket-layer changes needed — this is purely a new subscriber).

**Why deferred:** depends on the audit-log pattern above being in place first (an alert is, structurally,
just a specialized audit entry with a severity and a "raised/resolved" lifecycle), and the frontend Command
Center is its own feature module (deferred alongside it).

## 9. Docker, CI/CD, OpenAPI/Swagger, automated test suite, load testing

**Why deferred together:** all five need infrastructure this sandbox doesn't have (a Docker daemon, a CI
runner, a live MongoDB — see the backend build phase's documented, exhaustive attempt to get one running
here) or would themselves be unverifiable if written blind.

**What was done instead, as the honest substitute:**
- Every new pure-logic module (`allocationEngine.js`, `congestionEngine.js`) has real unit tests run against
  it in this environment (10/10 passing — no DB needed, since they're pure functions).
- Every controller/route/model change was verified structurally: `node --check` per file, plus a dry-boot
  script that requires the entire `src/app.js` graph and confirms every route/controller/middleware module
  resolves with no dangling paths.
- The frontend's `npm run build` was re-run after every change that touched `src/services/*.js`.

**Next step:** once a real MongoDB + Docker environment is available (i.e. outside this sandbox), add
`docker-compose.yml` (Mongo + Redis + the app), a GitHub Actions workflow running `npm test` +
`npm run build` on push, `swagger-jsdoc`/`swagger-ui-express` reading route JSDoc comments already present
in most controller files, and a `tests/` directory with Jest + `mongodb-memory-server` (confirmed installable
in this sandbox; only its underlying `mongod` binary download is blocked here) for real integration tests.

---

## Summary table

| Item | Blocker type | Interface/seam already in place |
|---|---|---|
| Session tenant scoping | Sequencing (do it as its own focused pass) | `mallId` pattern proven on ParkingSlot/Floor |
| Path optimization | Missing input data (no floor-plan graph) | `row`/`number` coordinates on ParkingSlot |
| Predictive analytics | Missing input data (not enough real history) | Aggregation pattern proven in `getRevenue` |
| Dynamic pricing | Business decision needed (multiplier table) | `calculateParkingFee` + `congestionEngine` both exist |
| EV charging platform | Scope (own domain) | `EV` vehicleType already modeled |
| Redis/BullMQ | Environment (no Redis daemon here) | `src/queues/`, `src/workers/` scaffolded |
| Audit logging | Sequencing (mutation surface first) | `requestContext.js`'s res.on('finish') pattern |
| Alert engine | Depends on #7 | `domainEvents` bus already implemented |
| Docker/CI/OpenAPI/tests | Environment (no Docker/CI/live DB here) | Structural verification + pure-logic unit tests done instead |
