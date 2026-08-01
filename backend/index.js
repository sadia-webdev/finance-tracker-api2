import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import transactionsRoutes from "./routes/transactions.js";
import uploadRoutes from "./routes/uploads.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import helmet from "helmet";
import morgan from "morgan";
import { swaggerSpec } from "./utils/swagger.js";
import swaggerUi from "swagger-ui-express";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());

// Allowed origins setup for CORS
const allowedOrigins = [
  "http://localhost:5173",
  "https://finance-tracker-xi-teal.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Or pass origin through for flexibility
    },
    credentials: true,
  }),
);

app.use(helmet());

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);

// Base route test
app.get("/", (req, res) => {
  res.send("API is running... 😊");
});

app.get("/api", (req, res) => {
  res.send("API is running... 😊");
});

// 404 handler
app.use((req, res, next) => {
  const error = new Error("Route Not Found");
  error.statusCode = 404;
  next(error);
});

// Error handler
app.use(errorHandler);

// Database Connection Fix: Falls back gracefully if using single MONGO_URI variable
const MONGO_URI =
  process.env.MONGO_URI_PROD ||
  process.env.MONGO_URI ||
  process.env.MONGO_URI_DEV;

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
