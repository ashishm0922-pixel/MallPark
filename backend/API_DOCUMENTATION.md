# MallPark API Documentation

Base URL (local dev): `http://localhost:5000/api`

Every response follows the same envelope:

```json
{ "success": true, "message": "...", "data": { } }
```
```json
{ "success": false, "message": "Something went wrong" }
```
(A few endpoints - `/parking/floor/:floorNumber`, `/parking/entry`, `/parking/exit` - additionally include the exact flat fields shown in the project spec, e.g. `slot`, `floor`, `duration`, `fee`, alongside `success`/`message`, so the frontend can read either shape.)

Authenticated routes require a header: `Authorization: Bearer <token>`.

---

## Auth

### POST /api/auth/register
- Auth required: No
- Body:
```json
{ "name": "Aarav Sharma", "username": "aarav", "email": "aarav@example.com", "password": "secret123", "phone": "9876543210", "role": "customer" }
```
`role` may only be `customer` or `employee` here (manager/admin accounts are provisioned via the seed script or by an admin, not self-registration).
- Response `201`:
```json
{ "success": true, "message": "Registered successfully", "data": { "token": "...", "user": { "id": "...", "name": "...", "username": "...", "email": "...", "role": "customer", "avatarColor": "#3B82F6" } } }
```
- Errors: `400` missing/invalid fields, `400` email or username already taken.

### POST /api/auth/login
- Auth required: No
- Body:
```json
{ "username": "manager", "password": "manager123" }
```
- Response `200`: same shape as register's `data`.
- Errors: `400` missing fields, `401` invalid username/password.

### GET /api/auth/me
- Auth required: Yes
- Response `200`: `{ "success": true, "message": "Current user", "data": { "user": { ... } } }`
- Errors: `401` missing/invalid/expired token.

---

## Users (manager/admin only)

| Method | URL | Role | Body | Notes |
|---|---|---|---|---|
| GET | /api/users | manager, admin | - | optional `?role=employee` filter |
| GET | /api/users/:id | manager, admin | - | |
| PUT | /api/users/:id | manager, admin | `{ name?, phone?, role?, avatarColor? }` | |
| DELETE | /api/users/:id | admin | - | |

---

## Floors

| Method | URL | Auth | Role | Body |
|---|---|---|---|---|
| GET | /api/floors | Yes | any | - |
| GET | /api/floors/:id | Yes | any | - |
| POST | /api/floors | Yes | manager, admin | `{ floorNumber, name, totalSlots? }` (default 100; slots are auto-generated) |
| PUT | /api/floors/:id | Yes | manager, admin | `{ name?, floorStatus? }` |
| DELETE | /api/floors/:id | Yes | manager, admin | fails with 400 if any slot on the floor is occupied/reserved |

Example `GET /api/floors`:
```json
{ "success": true, "message": "Floors fetched", "data": { "count": 4, "floors": [ { "floorNumber": 0, "name": "Ground Floor", "totalSlots": 100, "availableSlots": 61, "occupiedSlots": 33, "reservedSlots": 6, "floorStatus": "active" } ] } }
```

---

## Parking (slots, entry, exit)

| Method | URL | Auth | Role | Body |
|---|---|---|---|---|
| GET | /api/parking | Yes | any | optional `?status=`, `?vehicleType=` |
| GET | /api/parking/available | Yes | any | optional `?vehicleType=`, `?floorNumber=` |
| GET | /api/parking/floor/:floorNumber | Yes | any | - |
| GET | /api/parking/:slotId | Yes | any | - |
| POST | /api/parking/entry | Yes | employee, manager, admin | `{ vehicleNumber, vehicleType?, owner?, phone?, preferredFloor? }` |
| POST | /api/parking/assign | Yes | employee, manager, admin | `{ slotId, vehicleNumber, vehicleType?, owner?, phone? }` |
| PUT | /api/parking/:slotId | Yes | employee, manager, admin | `{ status?, vehicleType? }` (status only accepts `available`/`maintenance` here) |
| POST | /api/parking/exit | Yes | employee, manager, admin | `{ slotId }` or `{ vehicleNumber }` |

### GET /api/parking/floor/1
```json
{ "success": true, "floor": 1, "totalSlots": 100, "availableSlots": 65, "occupiedSlots": 35, "reservedSlots": 0, "slots": [ "..." ] }
```

### POST /api/parking/entry - smart auto-allocation
Request:
```json
{ "vehicleNumber": "MH12AB1234", "vehicleType": "car", "owner": "Aarav Sharma", "preferredFloor": 2 }
```
Finds the best available slot (preferred floor + type, then preferred floor any type, then any floor + type, then any open slot), claims it atomically, creates a `ParkingSession`, updates floor counters.
Response `201`:
```json
{ "success": true, "message": "Parking slot assigned", "slot": "B17", "floor": 2, "vehicleNumber": "MH12AB1234", "data": { "slot": { }, "session": { } } }
```
Errors: `400` vehicle already parked somewhere, `400` no available slot for that type right now.

### POST /api/parking/assign - assign to a specific slot
Same response shape as `/entry`, but the slot is caller-specified (`slotId`) instead of auto-picked. Errors `400` if that exact slot is no longer available (race-condition guard).

### POST /api/parking/exit
Request: `{ "slotId": "..." }`
Response `200`:
```json
{ "vehicleNumber": "MH12AB1234", "slot": "B17", "duration": "2h 15m", "durationMins": 135, "fee": 100, "status": "completed", "success": true, "data": { "session": { }, "slot": { } } }
```
Errors: `400` no active session found for that slot/vehicle.

---

## Vehicles

| Method | URL | Auth | Notes |
|---|---|---|---|
| GET | /api/vehicles?search=... | Yes | matches vehicleNumber or owner, case-insensitive |
| GET | /api/vehicles/:vehicleNumber | Yes | returns the vehicle profile plus its current slot/session if currently parked |

---

## Reservations

| Method | URL | Auth | Body |
|---|---|---|---|
| POST | /api/reservations | Yes | `{ slotId, vehicleNumber, startTime, endTime }` (ISO 8601 dates) |
| GET | /api/reservations/my | Yes | - (the logged-in user's own reservations) |
| GET | /api/reservations/:id | Yes | owner or staff only |
| PUT | /api/reservations/:id/cancel | Yes | owner or staff only |

Double-booking is rejected with `400 "This slot is already reserved for an overlapping time period"` - checked as `existing.startTime < newEndTime AND existing.endTime > newStartTime` against every pending/confirmed reservation on that slot.

---

## Payments (simulated)

| Method | URL | Auth | Role | Body |
|---|---|---|---|---|
| POST | /api/payments | Yes | employee, manager, admin | `{ parkingSessionId, paymentMethod? }` - session must already be `completed` |
| GET | /api/payments/:id | Yes | any | - |
| GET | /api/payments/session/:sessionId | Yes | any | - |

No real payment gateway is called - `paymentStatus` is set to `success` immediately with a generated `transactionId`, matching the project's hackathon-scope requirement.

---

## Analytics (employee/manager/admin)

| Method | URL |
|---|---|
| GET | /api/analytics/overview |
| GET | /api/analytics/occupancy |
| GET | /api/analytics/revenue?days=7 |
| GET | /api/analytics/vehicles |

### GET /api/analytics/overview
```json
{
  "success": true,
  "message": "Analytics overview",
  "totalSlots": 400,
  "availableSlots": 238,
  "occupiedSlots": 162,
  "reservedSlots": 20,
  "occupancyPercentage": 45.5,
  "vehiclesParked": 162,
  "vehiclesToday": 48,
  "todayRevenue": 3420,
  "avgParkingDurationMins": 96
}
```

### GET /api/analytics/occupancy
```json
{ "success": true, "message": "Occupancy by floor", "data": { "occupancy": [ { "floor": 0, "total": 100, "occupied": 40, "reserved": 5, "available": 55, "occupancyPercentage": 45 } ] } }
```

### GET /api/analytics/revenue?days=7
```json
{ "success": true, "message": "Revenue for the last 7 days", "data": { "revenue": [ { "date": "2026-08-03", "revenue": 2400, "vehicles": 32 } ] } }
```

### GET /api/analytics/vehicles
```json
{ "success": true, "message": "Vehicle type distribution", "data": { "distribution": [ { "type": "car", "count": 120 }, { "type": "bike", "count": 30 }, { "type": "EV", "count": 12 } ] } }
```

---

## HTTP status codes used

| Code | Meaning |
|---|---|
| 200 | Success (read or update) |
| 201 | Resource created (register, entry, assign, floor, reservation, payment) |
| 400 | Validation error / bad request / business rule violation (slot taken, overlapping reservation, etc.) |
| 401 | Missing/invalid/expired token, or wrong login credentials |
| 403 | Authenticated but not permitted (wrong role, not the resource owner) |
| 404 | Resource not found |
| 500 | Unexpected server error (stack trace only shown outside production) |
