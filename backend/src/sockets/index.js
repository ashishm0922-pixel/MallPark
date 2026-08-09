// src/sockets/index.js
// ----------------------------------------------------------------------------
// Real-time gateway (§10). Attaches Socket.IO to the SAME HTTP server Express
// already listens on (modular monolith - no separate process/port, per the
// user's own anti-overengineering instruction). Clients join a room per mall
// (`mall:<mallId>`) so a driver watching Mall A's digital twin never receives
// Mall B's traffic; domainEvents subscribers here just re-broadcast into the
// right room, so parkingController/floorController/simulator never import
// socket.io directly - they only ever emit to domainEvents (see
// src/events/domainEvents.js).
//
// Frontend usage (once wired - see docs/architecture/overview.md roadmap):
//   const socket = io(VITE_API_URL_ROOT);
//   socket.emit('join:mall', mallId);
//   socket.on('slot:updated', (slot) => { ...update the grid... });

const { Server } = require('socket.io');
const { domainEvents, EVENTS } = require('../events/domainEvents');

let io = null;

function initSocket(httpServer) {
  const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((o) => o.trim());
  io = new Server(httpServer, {
    cors: { origin: allowedOrigins.includes('*') ? true : allowedOrigins, credentials: true },
  });

  io.on('connection', (socket) => {
    // A client explicitly joins the mall(s) it wants live updates for -
    // nothing is broadcast to a socket that hasn't asked to be in that room.
    socket.on('join:mall', (mallId) => {
      if (!mallId) return;
      socket.join(`mall:${mallId}`);
      socket.emit('joined:mall', mallId);
    });
    socket.on('leave:mall', (mallId) => {
      if (!mallId) return;
      socket.leave(`mall:${mallId}`);
    });
  });

  // Re-broadcast every domain event into its mall's room. `payload.mallId`
  // is required on every event emitted from controllers/simulation for
  // exactly this reason - see each emit() call site.
  const relay = (event) => ({ mallId, ...data }) => {
    if (!mallId) return; // no tenant context (shouldn't happen post-tenantMiddleware) - drop rather than broadcast globally
    io.to(`mall:${mallId}`).emit(event, data);
  };

  Object.values(EVENTS).forEach((event) => domainEvents.on(event, relay(event)));

  return io;
}

function getIO() {
  return io;
}

module.exports = { initSocket, getIO };
