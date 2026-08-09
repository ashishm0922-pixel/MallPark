// config/db.js
// ----------------------------------------------------------------------------
// Opens the single Mongoose connection the whole app shares. Called once from
// server.js on boot. Keeping this in its own file (instead of inline in
// server.js) is what lets server.js stay a short, readable entrypoint.

const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MongoDB connection failed: MONGO_URI is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    // Fail loudly and stop the process - a backend that "starts" without a
    // working database connection just produces confusing 500s on every
    // request later, so it's better to refuse to boot at all.
    console.error(`MongoDB connection failed: ${err.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;
