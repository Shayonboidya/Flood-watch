import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is not defined");
}

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("flood_monitor");

export const auth = betterAuth({
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
  },
  // Add role configuration
  roles: {
    admin: {
      permissions: ["manage-users", "manage-sensors", "manage-alerts"],
    },
    user: {
      permissions: ["view-sensors"],
    },
  },
});
