
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: typeof mongoose;
};

export async function connectDB() {
  if (globalForMongoose.mongooseConnection) {
    return globalForMongoose.mongooseConnection;
  }

  const connection = await mongoose.connect(MONGODB_URI as string);

  globalForMongoose.mongooseConnection = connection;

  console.log("MongoDB Connected Successfully!");

  return connection;
}
