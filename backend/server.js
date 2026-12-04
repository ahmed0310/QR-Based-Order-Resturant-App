import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import Table, { generateShortCode } from "./models/Table.js";
import { seedIfEmpty } from "./demoData.js";

dotenv.config();

await connectDB();

/* One-off backfill: give tables created before short codes existed a
   permanent code (otherwise Mongoose would invent a new one on every read). */
const legacy = await Table.collection.find({ shortCode: { $exists: false } }, { projection: { _id: 1 } }).toArray();
for (const { _id } of legacy) {
  for (let tries = 0; tries < 5; tries++) {
    try {
      await Table.collection.updateOne({ _id }, { $set: { shortCode: generateShortCode() } });
      break;
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  }
}
if (legacy.length) console.log(`Assigned table codes to ${legacy.length} table(s)`);

/* Demo deploys: a brand-new (empty) database gets the demo data automatically.
   Set SEED_DEMO=false to turn this off. */
await seedIfEmpty();

/* Start Server */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀`);
});