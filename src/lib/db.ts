
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose>;
};

let cached = globalForMongoose.mongooseConnection;

export async function connectDB() {
  if (cached) {
    return cached;
  }

  console.log("[DB] Starting connection...");

  cached = mongoose.connect(MONGODB_URI as string, {
    serverSelectionTimeoutMS: 10000,
  });

  try {
    const connection = await cached;
    console.log("[DB] Connected!");
    console.log("[DB] Database:", connection.connection.name);
    globalForMongoose.mongooseConnection = cached;
    return connection;
  } catch (error) {
    console.error("[DB] CONNECTION ERROR:", error);
    cached = undefined;
    throw error;
  }
}
