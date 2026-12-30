
const mongoose = require("mongoose");

let connectionPromise;

async function connectDB() {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error("MONGO_URI is missing from environment variables.");
  }

  if (mongoose.connection.readyState === 1) return;

  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    connectionPromise = undefined;
  }

  if (!connectionPromise) {
    mongoose.set("autoIndex", false);
    connectionPromise = mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    }).catch(error => {
      connectionPromise = undefined;
      throw error;
    });
  }

  await connectionPromise;
}

module.exports = connectDB;
