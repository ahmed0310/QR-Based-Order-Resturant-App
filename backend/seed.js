import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "./models/Admin.js";
import Shop from "./models/Shop.js";
import ShopAdmin from "./models/ShopAdmin.js";
import Product from "./models/Product.js";
import Order from "./models/Order.js";
import Table from "./models/Table.js";
import Feedback from "./models/Feedback.js";
import { seedDemoData, DEMO_MASTER, DEMO_SHOP_PASSWORD } from "./demoData.js";

dotenv.config();

/* Resets the database to the demo data. WARNING: deletes everything first. */
const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    console.log("🗑️  Clearing existing data...");
    await Promise.all(
      [Admin, Shop, ShopAdmin, Product, Order, Table, Feedback].map((M) => M.deleteMany({}))
    );

    console.log("🌱 Creating demo data...");
    const { shops } = await seedDemoData();

    console.log("\n🎉 Seed Data Successfully Created!\n");
    console.log("📋 Login Credentials:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n🔐 Master Admin:");
    console.log(`   Email: ${DEMO_MASTER.email}`);
    console.log(`   Password: ${DEMO_MASTER.password}`);
    console.log("\n🏪 Shop Admins:");
    shops.forEach(({ shop, admin, tables }, i) => {
      console.log(`   ${i + 1}. ${shop.name}`);
      console.log(`      Email: ${admin.email}`);
      console.log(`      Password: ${DEMO_SHOP_PASSWORD}`);
      console.log(`      Table codes: ${tables.map((t) => t.shortCode).join(", ")}`);
    });
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
