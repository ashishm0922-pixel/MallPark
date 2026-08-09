// src/events/domainEvents.js
// ----------------------------------------------------------------------------
// A single process-wide EventEmitter that decouples "something happened"
// (a controller mutated a slot/floor/session) from "who cares" (right now:
// the Socket.IO gateway broadcasts it; later: audit logging, alerting,
// background jobs could subscribe too without touching controllers again).
//
// Controllers call domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId, slot })
// - never require socket.io directly - so parkingController etc. stay
// testable without a running server (see the allocation/congestion engine
// unit tests, same principle).

const EventEmitter = require('events');

const EVENTS = {
  SLOT_UPDATED: 'slot:updated',
  FLOOR_UPDATED: 'floor:updated',
  SESSION_STARTED: 'session:started',
  SESSION_ENDED: 'session:ended',
  RESERVATION_CREATED: 'reservation:created',
  RESERVATION_CANCELLED: 'reservation:cancelled',
  CONGESTION_CHANGED: 'congestion:changed',
};

class DomainEvents extends EventEmitter {}

// Plain Node EventEmitters warn (and by default silently drop) past 10
// listeners - the socket gateway, and later audit/alert subscribers, can
// legitimately exceed that on one shared bus.
const domainEvents = new DomainEvents();
domainEvents.setMaxListeners(50);

module.exports = { domainEvents, EVENTS };
