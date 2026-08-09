// utils/generateToken.js
// ----------------------------------------------------------------------------
// Signs a JWT carrying just the user's id and role - controllers/middleware
// re-fetch the full user from the DB when they need more than that, rather
// than trusting a possibly-stale name/email baked into the token.

const jwt = require('jsonwebtoken');

function generateToken(userId, role) {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

module.exports = generateToken;
