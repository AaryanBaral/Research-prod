// src/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// --- Environment ---
dotenv.config();
const port = process.env.PORT || 4000;

// --- Express app ---
const app = express();

// --- CORS config (FIXED) ---
const corsOptions = {
  origin: [
    "https://climatehindukush.info",
    "https://www.climatehindukush.info"
  ],
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

// IMPORTANT: CORS must be first
app.use(cors(corsOptions));

// IMPORTANT: Explicit preflight handling (FIX for uploads)
app.options("*", cors(corsOptions));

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

// --- Health check ---
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// --- Import routes ---
import authRoutes from "./routes/auth.js";
import videoRoutes from "./routes/videos.js";
import locationRoutes from "./routes/locations.js";
import communityRoutes from "./routes/communities.js";
import fieldRoutes from "./routes/fields.js";
import communityFieldRoutes from "./routes/communityFields.js";
import fieldDocumentRoutes from "./routes/subtopicDocuments.js";
import researchFellowRoutes from "./routes/researchFellows.js";
import galleryCategoryRoutes from "./routes/galleryCategories.js";
import galleryMediaRoutes from "./routes/galleryMedia.js";

// --- Mount routes ---
app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api/fields", fieldRoutes);
app.use("/api/community-fields", communityFieldRoutes);
app.use("/api/field-documents", fieldDocumentRoutes);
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
                                                             