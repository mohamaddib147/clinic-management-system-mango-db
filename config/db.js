// config/db.js
//
// Opens one Mongoose connection to MongoDB using the MONGO_URI from .env.
// Called once, at server startup, from server.js.

const mongoose = require('mongoose');

async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    // If we can't reach the database there is no point starting the server.
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;