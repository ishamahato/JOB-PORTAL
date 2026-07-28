// Import mongoose - the library that lets Node talk to MongoDB.
const mongoose = require("mongoose");

/**
 * connectDB
 * Opens one shared connection to MongoDB.
 * We call this once from server.js before the server starts listening.
 */
const connectDB = async () => {
  try {
    // mongoose.connect returns a promise, so we "await" it.
    // process.env.MONGO_URI comes from the .env file.
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If we reach this line, the connection worked. Log which host we hit.
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    // If the connection failed, print why...
    console.error(`❌ MongoDB connection error: ${error.message}`);

    // ...and stop the app. A server with no database is useless.
    process.exit(1);
  }
};

// Export the function so other files can require it.
module.exports = connectDB;
