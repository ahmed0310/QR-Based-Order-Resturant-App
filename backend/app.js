import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import masterRoutes from "./routes/masterRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";


const app = express();

/* CORS: in production set FRONTEND_URL (comma-separated for several origins,
   e.g. "https://my-app.vercel.app"). Unset = allow any origin (local dev). */
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.length ? allowedOrigins : "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Routes */
app.use("/api/auth", authRoutes);
app.use("/api/master", masterRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/customer", customerRoutes);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

/* Unknown API paths → JSON 404 (never the SPA's index.html) */
app.use("/api", (req, res) => {
  res.status(404).json({ msg: "Not found" });
});

/* Single-service deploy: if the frontend has been built (frontend/dist),
   serve it from here so the whole app lives on one URL. */
const frontendDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../frontend/dist");

if (fs.existsSync(path.join(frontendDist, "index.html"))) {
  // Vite's hashed bundles never change, so they can be cached for a year
  app.use("/assets", express.static(path.join(frontendDist, "assets"), { maxAge: "1y", immutable: true }));
  app.use(express.static(frontendDist, { index: false }));
  // Client-side routes (/table/..., /master/..., etc.) all load the SPA
  app.get("/{*splat}", (req, res) => {
    res.set("Cache-Control", "no-cache");
    res.sendFile(path.join(frontendDist, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("API Running 🚀");
  });
}

export default app;
