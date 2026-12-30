import { MongoClient } from "mongodb";
import { hashPassword } from "better-auth"; // Better Auth's hashing utility

async function seedAdmin() {
  const uri = process.env.MONGODB_URI;
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL;
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;

  if (!uri || !adminEmail || !adminPassword) {
    console.error("Missing environment variables: MONGODB_URI, INITIAL_ADMIN_EMAIL, or INITIAL_ADMIN_PASSWORD");
    process.exit(1);
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db("flood_monitor");
    const users = db.collection("user");

    const existingUser = await users.findOne({ email: adminEmail });

    if (existingUser) {
      console.log("Admin user already exists. Skipping role assignment to avoid overwrite.");
    } else {
      const hashedPassword = await hashPassword(adminPassword);
      await users.insertOne({
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log("Admin user created successfully.");
    }
  } catch (error) {
    console.error("Error seeding admin:", error);
  } finally {
    await client.close();
  }
}

seedAdmin();
