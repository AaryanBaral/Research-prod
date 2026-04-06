import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Public: list all fellows (for frontend display)
router.get("/", async (req, res) => {
  try {
    const result = await query(
      `SELECT 
         rf.id, rf.name, rf.role, rf.affiliation, rf.bio, rf.avatar_url, rf.video_id, rf.created_at,
         v.filename, v.original_name, v.storage_path, v.mime_type, v.size_bytes
       FROM research_fellows rf
       LEFT JOIN videos v ON rf.video_id = v.id
       ORDER BY rf.created_at DESC`
    );
    
    // Format response with video information
    const fellows = result.rows.map(row => {
      const mediaUrl = row.storage_path?.startsWith("http")
        ? row.storage_path
        : row.filename
          ? `${process.env.BASE_URL || `${req.protocol}://${req.get("host")}`}/uploads/${row.filename}`
          : "";
      const isImage = row.mime_type?.startsWith("image/");

      // Generate Cloudinary thumbnail URL if public_id exists
      let thumbnailUrl = null;
      if (isImage) {
        thumbnailUrl = mediaUrl;
      } else if (row.filename && process.env.CLOUDINARY_CLOUD_NAME && row.storage_path?.startsWith("http")) {
        const publicId = encodeURIComponent(row.filename);
        thumbnailUrl = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload/so_auto,w_640,h_360,c_fill,q_auto,f_auto/${publicId}.jpg`;
      }
      
      return {
        id: row.id,
        name: row.name,
        role: row.role,
        affiliation: row.affiliation,
        bio: row.bio,
        avatar_url: row.avatar_url,
        video_id: row.video_id,
        created_at: row.created_at,
        video: row.video_id ? {
          filename: row.filename,
          original_name: row.original_name,
          storage_path: row.storage_path,
          mime_type: row.mime_type,
          size_bytes: row.size_bytes,
          thumbnail_url: thumbnailUrl,
          url: mediaUrl
        } : null
      };
    });
    
    return res.json({ fellows });
  } catch (error) {
    console.error("Error fetching fellows:", error);
    return res.status(500).json({ error: "Failed to fetch research fellows" });
  }
});

// Admin: create a fellow
router.post("/", requireAuth, async (req, res) => {
  const { name, role, affiliation, bio, avatarUrl, videoId } = req.body || {};

  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }

  try {
    const result = await query(
      `INSERT INTO research_fellows (name, role, affiliation, bio, avatar_url, video_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, role, affiliation, bio, avatar_url, video_id, created_at`,
      [name, role || null, affiliation || null, bio || null, avatarUrl || null, videoId || null]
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
  const { name, role, affiliation, bio, avatarUrl, videoId } = req.body || {};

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
    if (videoId !== undefined) {
      updates.push(`video_id = $${paramIndex++}`);
      values.push(videoId);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);
    const result = await query(
      `UPDATE research_fellows
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, name, role, affiliation, bio, avatar_url, video_id, created_at`,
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
