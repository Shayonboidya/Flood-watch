import { auth } from "../lib/auth/better-auth-instance";
import { db } from "../lib/auth/better-auth-adapter";

async function seed() {
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL;
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error("INITIAL_ADMIN_EMAIL or INITIAL_ADMIN_PASSWORD not set");
    process.exit(1);
  }

  // Check if admin already exists
  const existingAdmin = await db.collection("user").findOne({ email: adminEmail });
  if (existingAdmin) {
    // Ensure any previously created admin is marked verified
    await db.collection("user").updateOne(
      { email: adminEmail },
      { $set: { emailVerified: true, role: "admin" } }
    );
    console.log("Admin already exists");
    process.exit(0);
  }

  // Use Better Auth's createUser API
  await auth.api.createUser({
    body: {
      email: adminEmail,
      password: adminPassword,
      name: "Admin",
      role: "admin",
    },
  });

  // Mark the seeded administrator as email-verified so login does not require OTP
  await db.collection("user").updateOne(
    { email: adminEmail },
    { $set: { emailVerified: true, role: "admin" } }
  );

  // Also normalize any other admin accounts created before this fix
  await db.collection("user").updateMany(
    { role: "admin", emailVerified: { $ne: true } },
    { $set: { emailVerified: true } }
  );

  console.log("Admin seeded successfully");
  process.exit(0);
}

seed().catch(console.error);
