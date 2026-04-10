import express from "express";
import multer from "multer";
import os from "os";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { v2 as cloudinary } from "cloudinary";
import pool, { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const tempUploadDir = path.resolve(
  process.env.TMP_UPLOAD_DIR || path.join(os.tmpdir(), "research-cloudinary-temp")
);
fs.mkdirSync(tempUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, tempUploadDir),
  filename: (_req, file, cb) => {
    const ext =
      path.extname(file.originalname) ||
      (file.mimetype?.startsWith("image/") ? ".jpg" : ".mp4");
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 500, files: 20 },
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const buildPublicUrl = (storedPath) => {
  if (storedPath && storedPath.startsWith("http")) {
    return storedPath;
  }
  return "";
};

const buildCloudinaryThumbnail = (publicId) => {
  if (!publicId || !process.env.CLOUDINARY_CLOUD_NAME) {
    return "";
  }
  const encodedId = publicId
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload/so_auto,w_640,h_360,c_fill,q_auto,f_jpg/${encodedId}.jpg`;
};

const summarizeFile = (file) => ({
  originalName: file?.originalname,
  storedFilename: file?.filename,
  mimeType: file?.mimetype,
  sizeBytes: file?.size,
  tempPath: file?.path,
});

const serializeError = (error) => {
  if (!error) {
    return { message: "Unknown error" };
  }

  return {
    name: error.name,
    message: error.message,
    stack: error.stack,
    code: error.code,
    httpCode: error.http_code,
    statusCode: error.statusCode,
    response: error.response,
    error: error.error,
  };
};

const logUploadEvent = (level, message, details = {}) => {
  const logger = level === "error" ? console.error : level === "warn" ? console.warn : console.info;
  logger(`[media-upload] ${message}`, details);
};

const uploadToCloudinary = async (filePath, file, publicId) => {
  const isVideo = file?.mimetype?.startsWith("video/");

  if (isVideo) {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_large(
        filePath,
        {
          resource_type: "video",
          public_id: publicId,
          chunk_size: 20 * 1024 * 1024,
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(result);
        }
      );
    });
  }

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      {
        resource_type: "auto",
        public_id: publicId,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
};

const destroyCloudinaryAsset = async (publicId, resourceType) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType || "video" });
  } catch (destroyError) {
    logUploadEvent("error", "Cloudinary cleanup failed", {
      publicId,
      resourceType,
      error: serializeError(destroyError),
    });
  }
};

const getUploadErrorResponse = (error) => {
  if (error?.http_code === 413 || error?.statusCode === 413) {
    return {
      status: 413,
      error:
        "This video is too large for the current cloud upload limit. Try a smaller file or use a lower-resolution export.",
    };
  }

  return {
    status: 500,
    error: "Failed to store media",
  };
};

const toVideoResponse = (_req, video) => {
  const fullUrl = buildPublicUrl(video.storage_path);
  const isImage = video.mime_type?.startsWith("image/");
  const thumbnailUrl = isImage
    ? fullUrl
    : video.storage_path?.startsWith("http")
      ? buildCloudinaryThumbnail(video.filename)
      : "";

  return {
    id: video.id,
    community_field_id: video.community_field_id,
    filename: video.filename,
    original_name: video.original_name,
    is_hero: video.is_hero,
    is_intro: video.is_intro,
    mime_type: video.mime_type,
    size_bytes: video.size_bytes,
    created_at: video.created_at,
    url: fullUrl,
    thumbnail_url: thumbnailUrl,
  };
};

const communityFieldExists = async (communityFieldId) => {
  if (!communityFieldId) {
    return true;
  }

  const result = await query(
    `SELECT 1
     FROM community_fields
     WHERE id = $1
     LIMIT 1`,
    [communityFieldId]
  );

  return result.rowCount > 0;
};

const storeUploadedFiles = async ({
  req,
  files,
  communityFieldId = null,
  markAsHero = false,
  markAsIntro = false,
}) => {
  const requestId = uuidv4();
  const cloudinaryFolder = process.env.CLOUDINARY_VIDEO_FOLDER || "research/videos";
  const requestContext = {
    requestId,
    route: req.originalUrl,
    method: req.method,
    userId: req.user?.id,
    communityFieldId: communityFieldId || null,
    fileCount: files.length,
    markAsHero,
    markAsIntro,
  };

  if (files.length === 0) {
    return { status: 400, body: { error: "media file is required" } };
  }

  try {
    if (communityFieldId) {
      const assignmentExists = await communityFieldExists(communityFieldId);
      if (!assignmentExists) {
        return {
          status: 400,
          body: {
            error: "The selected field assignment no longer exists. Refresh the page and try again.",
          },
        };
      }
    }

    const cloudinaryReady =
      !!process.env.CLOUDINARY_CLOUD_NAME &&
      !!process.env.CLOUDINARY_API_KEY &&
      !!process.env.CLOUDINARY_API_SECRET;
    const uploadedAssets = [];
    const client = await pool.connect();

    logUploadEvent("info", "Upload request received", {
      ...requestContext,
      cloudinaryReady,
      cloudinary: {
        cloudNameConfigured: !!process.env.CLOUDINARY_CLOUD_NAME,
        apiKeyConfigured: !!process.env.CLOUDINARY_API_KEY,
        apiSecretConfigured: !!process.env.CLOUDINARY_API_SECRET,
        folder: cloudinaryFolder,
      },
      files: files.map(summarizeFile),
    });

    if (!cloudinaryReady) {
      logUploadEvent("error", "Cloudinary is not fully configured for uploads", {
        ...requestContext,
        cloudinary: {
          cloudNameConfigured: !!process.env.CLOUDINARY_CLOUD_NAME,
          apiKeyConfigured: !!process.env.CLOUDINARY_API_KEY,
          apiSecretConfigured: !!process.env.CLOUDINARY_API_SECRET,
        },
      });
      files.forEach((file) => {
        if (file?.path) {
          fs.unlink(file.path, () => {});
        }
      });
      return {
        status: 503,
        body: {
          error: "Cloudinary is not configured for media uploads.",
        },
      };
    }

    try {
      await client.query("BEGIN");

      const createdVideos = [];
      if (markAsHero) {
        await client.query(`UPDATE videos SET is_hero = FALSE WHERE is_hero = TRUE`);
      }
      if (markAsIntro) {
        await client.query(`UPDATE videos SET is_intro = FALSE WHERE is_intro = TRUE`);
      }

      for (const [index, file] of files.entries()) {
        let storagePath = "";
        let storedFilename = file.filename;
        let sizeBytes = file.size;
        const isHero = markAsHero && index === 0;
        const isIntro = markAsIntro && index === 0;

        const publicId = `${cloudinaryFolder}/${uuidv4()}`;
        logUploadEvent("info", "Starting Cloudinary upload", {
          ...requestContext,
          publicId,
          file: summarizeFile(file),
          mode: file.mimetype?.startsWith("video/") ? "upload_large" : "upload",
        });

        try {
          const uploadResult = await uploadToCloudinary(file.path, file, publicId);

          storagePath = uploadResult?.secure_url || uploadResult?.url || "";
          storedFilename = uploadResult?.public_id || file.filename;
          sizeBytes = uploadResult?.bytes || file.size;

          if (!storagePath.startsWith("http")) {
            throw new Error("Cloudinary upload did not return a secure URL");
          }

          uploadedAssets.push({
            publicId: storedFilename,
            resourceType: uploadResult?.resource_type || (file.mimetype?.startsWith("image/") ? "image" : "video"),
          });

          logUploadEvent("info", "Cloudinary upload succeeded", {
            ...requestContext,
            publicId,
            file: summarizeFile(file),
            cloudinaryResult: {
              assetId: uploadResult?.asset_id,
              publicId: uploadResult?.public_id,
              resourceType: uploadResult?.resource_type,
              format: uploadResult?.format,
              bytes: uploadResult?.bytes,
              secureUrl: uploadResult?.secure_url,
              url: uploadResult?.url,
              version: uploadResult?.version,
            },
          });
        } catch (uploadError) {
          logUploadEvent("error", "Cloudinary upload failed", {
            ...requestContext,
            publicId,
            file: summarizeFile(file),
            cloudinary: {
              cloudName: process.env.CLOUDINARY_CLOUD_NAME || null,
              folder: cloudinaryFolder,
            },
            error: serializeError(uploadError),
          });
          throw uploadError;
        }

        const result = await client.query(
          `INSERT INTO videos
            (community_field_id, user_id, original_name, filename, mime_type, size_bytes, storage_path, is_hero, is_intro)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro`,
          [
            communityFieldId || null,
            req.user.id,
            file.originalname,
            storedFilename,
            file.mimetype,
            sizeBytes,
            storagePath,
            isHero,
            isIntro,
          ]
        );

        const video = result.rows[0];
        createdVideos.push(toVideoResponse(req, video));

        logUploadEvent("info", "Media record stored", {
          ...requestContext,
          file: summarizeFile(file),
          video: {
            id: video.id,
            storagePath,
            storedFilename,
            sizeBytes,
          },
        });
      }

      await client.query("COMMIT");

      return {
        status: 201,
        body: {
          video: createdVideos[0],
          videos: createdVideos,
        },
      };
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      await Promise.all(
        uploadedAssets.map((asset) => destroyCloudinaryAsset(asset.publicId, asset.resourceType))
      );
      throw error;
    } finally {
      client.release();
      for (const file of files) {
        if (file?.path) {
          fs.unlink(file.path, () => {});
        }
      }
    }
  } catch (error) {
    logUploadEvent("error", "Upload request failed", {
      ...requestContext,
      files: files.map(summarizeFile),
      error: serializeError(error),
    });

    const uploadErrorResponse = getUploadErrorResponse(error);
    return {
      status: uploadErrorResponse.status,
      body: { error: uploadErrorResponse.error },
    };
  }
};

router.post("/", requireAuth, upload.any(), async (req, res) => {
  const { communityFieldId } = req.body || {};
  const files = Array.isArray(req.files) ? req.files : [];
  const response = await storeUploadedFiles({
    req,
    files,
    communityFieldId: communityFieldId || null,
  });

  return res.status(response.status).json(response.body);
});

router.post("/hero", requireAuth, upload.single("heroVideo"), async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: "hero video file is required" });
  }

  if (!file.mimetype?.startsWith("video/")) {
    if (file.path) {
      fs.unlink(file.path, () => {});
    }
    return res.status(400).json({ error: "Only video files can be used as the hero video" });
  }

  const response = await storeUploadedFiles({
    req,
    files: [file],
    markAsHero: true,
  });

  return res.status(response.status).json(response.body);
});

router.post("/intro", requireAuth, upload.single("introVideo"), async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: "intro video file is required" });
  }

  if (!file.mimetype?.startsWith("video/")) {
    if (file.path) {
      fs.unlink(file.path, () => {});
    }
    return res.status(400).json({ error: "Only video files can be used as the intro video" });
  }

  const response = await storeUploadedFiles({
    req,
    files: [file],
    markAsIntro: true,
  });

  return res.status(response.status).json(response.body);
});

router.get("/intro", async (req, res) => {
  try {
    const result = await query(
      `SELECT id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro
       FROM videos
       WHERE is_intro = TRUE
       ORDER BY created_at DESC
       LIMIT 1`
    );

    const row = result.rows[0];
    if (!row) {
      return res.json({ video: null });
    }

    return res.json({ video: toVideoResponse(req, row) });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch intro video" });
  }
});

router.get("/hero", async (req, res) => {
  try {
    const result = await query(
      `SELECT id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro
       FROM videos
       WHERE is_hero = TRUE
       ORDER BY created_at DESC
       LIMIT 1`
    );

    const row = result.rows[0];
    if (!row) {
      return res.json({ video: null });
    }

    return res.json({ video: toVideoResponse(req, row) });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch hero video" });
  }
});

router.post("/:id/hero", requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    await query("BEGIN");
    await query(`UPDATE videos SET is_hero = FALSE WHERE is_hero = TRUE`);

    const result = await query(
      `UPDATE videos
       SET is_hero = TRUE
       WHERE id = $1
       RETURNING id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro`,
      [id]
    );

    if (result.rows.length === 0) {
      await query("ROLLBACK");
      return res.status(404).json({ error: "Video not found" });
    }

    await query("COMMIT");
    return res.json({ video: toVideoResponse(req, result.rows[0]) });
  } catch (error) {
    await query("ROLLBACK");
    return res.status(500).json({ error: "Failed to set hero video" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  const { communityFieldId } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;

  try {
    if (communityFieldId) {
      const result = await query(
        `SELECT id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro
         FROM videos
         WHERE community_field_id = $1
         ORDER BY created_at DESC
         LIMIT $2 OFFSET $3`,
        [communityFieldId, limit, offset]
      );
      const countResult = await query(
        `SELECT COUNT(*)::int AS total
         FROM videos
         WHERE community_field_id = $1`,
        [communityFieldId]
      );

      return res.json({
        videos: result.rows.map((video) => toVideoResponse(req, video)),
        page,
        limit,
        total: countResult.rows[0]?.total || 0,
      });
    }

    const result = await query(
      `SELECT id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro
       FROM videos
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const countResult = await query(`SELECT COUNT(*)::int AS total FROM videos`);

    return res.json({
      videos: result.rows.map((video) => toVideoResponse(req, video)),
      page,
      limit,
      total: countResult.rows[0]?.total || 0,
    });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch videos" });
  }
});

router.get("/community-field/:communityFieldId", async (req, res) => {
  try {
    const result = await query(
      `SELECT id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro
       FROM videos
       WHERE community_field_id = $1
       ORDER BY created_at DESC`,
      [req.params.communityFieldId]
    );

    return res.json({ videos: result.rows.map((video) => toVideoResponse(req, video)) });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch videos" });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { communityFieldId } = req.body || {};

  if (!communityFieldId) {
    return res.status(400).json({ error: "communityFieldId is required" });
  }

  try {
    const result = await query(
      `UPDATE videos
       SET community_field_id = $1
       WHERE id = $2 AND user_id = $3
       RETURNING id, community_field_id, filename, original_name, mime_type, size_bytes, storage_path, created_at, is_hero, is_intro`,
      [communityFieldId, req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Video not found" });
    }

    return res.json({ video: toVideoResponse(req, result.rows[0]) });
  } catch (error) {
    return res.status(500).json({ error: "Failed to update video" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query(
      `DELETE FROM videos
       WHERE id = $1 AND user_id = $2
       RETURNING id, filename, storage_path, mime_type`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Video not found" });
    }

    const video = result.rows[0];
    if (video.storage_path && video.storage_path.startsWith("http")) {
      const resourceType = video.mime_type?.startsWith("image/") ? "image" : "video";
      cloudinary.uploader
        .destroy(video.filename, { resource_type: resourceType })
        .catch((destroyError) => {
          console.error("Cloudinary delete failed:", {
            message: destroyError?.message,
            name: destroyError?.name,
            http_code: destroyError?.http_code,
            stack: destroyError?.stack,
            error: destroyError,
          });
        });
    }
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete video" });
  }
});

export default router;
