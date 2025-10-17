require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/user");

const uri = `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@evileye.tvzlskv.mongodb.net/${process.env.MONGO_DB_DATABASE}`;

async function migrateUsers() {
  try {
    // Connect to database
    await mongoose.connect(uri);
    console.log("✓ Connected to database");

    // Update all users that don't have isAdmin field
    const result = await User.updateMany(
      { isAdmin: { $exists: false } },
      { $set: { isAdmin: false } }
    );

    console.log(`✓ Migration completed successfully`);
    console.log(`  - Users updated: ${result.modifiedCount}`);
    console.log(`  - Users matched: ${result.matchedCount}`);

    // Show total users with isAdmin field now
    const totalUsers = await User.countDocuments({});
    const adminUsers = await User.countDocuments({ isAdmin: true });
    const regularUsers = await User.countDocuments({ isAdmin: false });

    console.log("\n📊 Current Status:");
    console.log(`  - Total users: ${totalUsers}`);
    console.log(`  - Admin users: ${adminUsers}`);
    console.log(`  - Regular users: ${regularUsers}`);

    await mongoose.connection.close();
    console.log("\n✓ Database connection closed");
    process.exit(0);
  } catch (error) {
    console.error("✗ Migration failed:", error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

migrateUsers();
