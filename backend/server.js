// server.js
// ----------------------------------------------------------------------------
// Entrypoint. Deliberately thin: load env vars, connect to MongoDB, start
// listening. All actual app assembly (middleware + routes + error handling)
// lives in src/app.js so it can be required on its own later (e.g. by tests)
// without opening a real port.
//
// Uses a plain Node http.Server wrapping the Express app (instead of
// app.listen() directly) so Socket.IO can attach to the SAME server/port -
// one process, one port, real-time and REST side by side (§10 - no separate
// WebSocket service, per the "no microservices for appearance" instruction).

require('dotenv').config();
const http = require('http');

const connectDB = require('./src/config/db');
const app = require('./src/app');
const { initSocket } = require('./src/sockets');

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);
initSocket(httpServer);

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (HTTP + WebSocket)`);
  });
});

module.exports = { app, httpServer };
