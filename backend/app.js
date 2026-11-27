import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import masterRoutes from "./routes/masterRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";


const app = express();

app.use(cors());

app.use(cors({
  origin: "*",   // for testing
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

app.get("/", (req, res) => {
  res.send("API Running 🚀");
});

export default app;
