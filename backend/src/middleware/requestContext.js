// src/middleware/requestContext.js
// ----------------------------------------------------------------------------
// Two things every request needs, added once here instead of duplicated in
// every controller:
//   1. A requestId (echoed in the `X-Request-Id` response header and in every
//      error response body - see errorMiddleware.js) so a specific failed
//      request can be traced through logs.
//   2. `res.success(data, meta)` - a small helper so controllers write
//      `res.success({ user })` instead of hand-building the envelope
//      `{ success: true, data: {...}, meta: {...} }` every single time (see
//      docs/architecture/overview.md and API_DOCUMENTATION.md for the shape).
//
// Also logs one structured line per request on `finish` (requestId, method,
// route, status, duration) - see §24 Observability. No external logging
// library: this is plain console output in a fixed, greppable format, which
// is a legitimate, zero-dependency starting point; swapping in pino/winston
// later only means changing the one `log()` call below.

const crypto = require('crypto');

function requestContext(req, res, next) {
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);

  res.success = (data = {}, meta = {}) => res.json({ success: true, data, meta });

  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    // eslint-disable-next-line no-console
    console.log(
      JSON.stringify({
        requestId: req.requestId,
        timestamp: new Date().toISOString(),
        method: req.method,
        route: req.originalUrl,
        status: res.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      })
    );
  });

  next();
}

module.exports = requestContext;
