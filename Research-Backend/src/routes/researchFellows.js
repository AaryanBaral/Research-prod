import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const buildMediaUrl = (_req, storagePath, _filename) => {
  if (storagePath?.startsWith("http")) {
    return storagePath;
  }
  return "";
};

const buildThumbnailUrl = (req, row) => {
  const mediaUrl = buildMediaUrl(req, row.storage_path, row.filename);
  if (row.mime_type?.startsWith("image/")) {
    return mediaUrl;
  }
  if (row.filename && process.env.CLOUDINARY_CLOUD_NAME && row.storage_path?.startsWith("http")) {
    const publicId = row.filename
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");
    return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload/so_auto,w_640,h_360,c_fill,q_auto,f_jpg/${publicId}.jpg`;
  }
  return null;
};

// Public: list all fellows (for frontend display)
router.get("/", async (req, res) => {
  try {
    const result = await query(
      `SELECT 
         rf.id,
         rf.name,
         rf.role,
         rf.affiliation,
         rf.bio,
         rf.avatar_url,
         rf.created_at,
         fm.id AS fellow_media_id,
         v.id AS video_id,
         v.filename,
         v.original_name,
         v.storage_path,
         v.mime_type,
         v.size_bytes,
         v.created_at AS video_created_at
       FROM research_fellows rf
       LEFT JOIN research_fellow_media fm ON fm.fellow_id = rf.id
       LEFT JOIN videos v ON fm.video_id = v.id
       ORDER BY rf.created_at DESC, fm.created_at DESC`
    );

    const fellowMap = new Map();
    for (const row of result.rows) {
      if (!fellowMap.has(row.id)) {
        fellowMap.set(row.id, {
          id: row.id,
          name: row.name,
          role: row.role,
          affiliation: row.affiliation,
          bio: row.bio,
          avatar_url: row.avatar_url,
          created_at: row.created_at,
          media: [],
        });
      }

      if (row.video_id) {
        fellowMap.get(row.id).media.push({
          id: row.video_id,
          filename: row.filename,
          original_name: row.original_name,
          storage_path: row.storage_path,
          mime_type: row.mime_type,
          size_bytes: row.size_bytes,
          thumbnail_url: buildThumbnailUrl(req, row),
          url: buildMediaUrl(req, row.storage_path, row.filename),
          created_at: row.video_created_at,
        });
      }
    }

    const fellows = Array.from(fellowMap.values());
    return res.json({ fellows });
  } catch (error) {
    console.error("Error fetching fellows:", error);
    return res.status(500).json({ error: "Failed to fetch research fellows" });
  }
});

// Admin: create a fellow
router.post("/", requireAuth, async (req, res) => {
  const { name, role, affiliation, bio, avatarUrl } = req.body || {};

  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }

  try {
    const result = await query(
      `INSERT INTO research_fellows (name, role, affiliation, bio, avatar_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, role, affiliation, bio, avatar_url, created_at`,
      [name, role || null, affiliation || null, bio || null, avatarUrl || null]
    );
    return res.status(201).json({ fellow: result.rows[0] });
  } catch (error) {
    console.error("Error creating fellow:", error);
    return res.status(500).json({ error: "Failed to create research fellow" });
  }
});

// Admin: update a fellow
router.patch("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { name, role, affiliation, bio, avatarUrl } = req.body || {};

  try {
    // Build update fields dynamically to handle null values properly
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (role !== undefined) {
      updates.push(`role = $${paramIndex++}`);
      values.push(role);
    }
    if (affiliation !== undefined) {
      updates.push(`affiliation = $${paramIndex++}`);
      values.push(affiliation);
    }
    if (bio !== undefined) {
      updates.push(`bio = $${paramIndex++}`);
      values.push(bio);
    }
    if (avatarUrl !== undefined) {
      updates.push(`avatar_url = $${paramIndex++}`);
      values.push(avatarUrl);
    }
    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);
    const result = await query(
      `UPDATE research_fellows
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, name, role, affiliation, bio, avatar_url, created_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Fellow not found" });
    }

    return res.json({ fellow: result.rows[0] });
  } catch (error) {
    console.error("Error updating fellow:", error);
    return res.status(500).json({ error: "Failed to update research fellow" });
  }
});

router.post("/:id/media", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { videoIds } = req.body || {};

  if (!Array.isArray(videoIds) || videoIds.length === 0) {
    return res.status(400).json({ error: "videoIds is required" });
  }

  try {
    const fellowResult = await query(`SELECT id FROM research_fellows WHERE id = $1`, [id]);
    if (fellowResult.rows.length === 0) {
      return res.status(404).json({ error: "Fellow not found" });
    }

    for (const videoId of videoIds) {
      await query(
        `INSERT INTO research_fellow_media (fellow_id, video_id)
         VALUES ($1, $2)
         ON CONFLICT (fellow_id, video_id) DO NOTHING`,
        [id, videoId]
      );
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Error attaching fellow media:", error);
    return res.status(500).json({ error: "Failed to attach fellow media" });
  }
});

router.delete("/:id/media/:videoId", requireAuth, async (req, res) => {
  const { id, videoId } = req.params;

  try {
    const result = await query(
      `DELETE FROM research_fellow_media
       WHERE fellow_id = $1 AND video_id = $2
       RETURNING id`,
      [id, videoId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Fellow media not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Error deleting fellow media:", error);
    return res.status(500).json({ error: "Failed to delete fellow media" });
  }
});

// Admin: delete a fellow
router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query(
      `DELETE FROM research_fellows
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Fellow not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete research fellow" });
  }
});

export default router;
