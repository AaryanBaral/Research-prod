// src/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// --- Environment ---
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const port = process.env.PORT || 4000;

// --- Upload directory ---
const uploadDir = path.join(__dirname, "uploads");

// --- Express app ---
const app = express();

// --- CORS config ---
const corsOptions = {
  origin: "https://climatehindukush.info", // frontend domain
  credentials: true,                        // allow cookies/auth headers
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // handle preflight requests

// --- Body parsers (500MB limit for uploads) ---
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));

// --- Logging middleware ---
app.use((req, res, next) => {
  const startTime = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms`);
  });
  next();
});

// --- Serve static uploads ---
app.use("/uploads", express.static(uploadDir));

// --- Health check ---
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// --- Import routes ---
import authRoutes from "./routes/auth.js";
import videoRoutes from "./routes/videos.js";
import categoryRoutes from "./routes/categories.js";
import topicRoutes from "./routes/topics.js";
import subtopicRoutes from "./routes/subtopics.js";
import subtopicDocumentRoutes from "./routes/subtopicDocuments.js";
import researchFellowRoutes from "./routes/researchFellows.js";
import galleryCategoryRoutes from "./routes/galleryCategories.js";
import galleryMediaRoutes from "./routes/galleryMedia.js";

// --- Mount routes ---
app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/subtopics", subtopicRoutes);
app.use("/api/subtopic-documents", subtopicDocumentRoutes);
app.use("/api/research-fellows", researchFellowRoutes);
app.use("/api/gallery-categories", galleryCategoryRoutes);
app.use("/api/gallery-media", galleryMediaRoutes);

// --- Error handler ---
app.use((err, _req, res, _next) => {
  console.error("🔥 Request error:", err.message);
  console.error(err.stack);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Video exceeds 500MB limit" });
  }

  return res.status(500).json({ error: "Unexpected server error", message: err.message });
});

// --- Start server ---
app.listen(port, () => console.log(`Video backend listening on port ${port}`));
