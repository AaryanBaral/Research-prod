import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPagination = (queryParams) => {
  const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(queryParams.limit, 10) || 30));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

router.get("/", async (req, res) => {
  const { type, categoryId, search } = req.query;
  const { page, limit, offset } = getPagination(req.query);

  const mediaType = typeof type === "string" && ["image", "video"].includes(type) ? type : null;
  const safeCategoryId = typeof categoryId === "string" && categoryId.trim() ? categoryId.trim() : null;
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  const regex = trimmedSearch ? `.*${escapeRegex(trimmedSearch)}.*` : null;

  try {
    const result = await query(
      `SELECT gm.id, gm.category_id, gc.name AS category_name, gm.name, gm.description,
              gm.media_type, gm.media_url, gm.thumbnail_url, gm.created_at
       FROM gallery_media gm
       LEFT JOIN gallery_categories gc ON gc.id = gm.category_id
       WHERE ($1::text IS NULL OR gm.media_type = $1)
         AND ($2::text IS NULL OR gm.category_id = $2)
         AND ($3::text IS NULL OR gm.name ~* $3 OR COALESCE(gm.description, '') ~* $3)
       ORDER BY gm.created_at DESC
       LIMIT $4 OFFSET $5`,
      [mediaType, safeCategoryId, regex, limit, offset]
    );

    const countResult = await query(
      `SELECT COUNT(*)::int AS total
       FROM gallery_media gm
       WHERE ($1::text IS NULL OR gm.media_type = $1)
         AND ($2::text IS NULL OR gm.category_id = $2)
         AND ($3::text IS NULL OR gm.name ~* $3 OR COALESCE(gm.description, '') ~* $3)`,
      [mediaType, safeCategoryId, regex]
    );

    return res.json({
      media: result.rows,
      page,
      limit,
      total: countResult.rows[0]?.total || 0,
    });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch gallery media" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  const { categoryId, name, description, mediaType, mediaUrl, thumbnailUrl } = req.body || {};

  if (!name || !mediaType || !mediaUrl) {
    return res.status(400).json({ error: "name, mediaType, and mediaUrl are required" });
  }

  if (!["image", "video"].includes(mediaType)) {
    return res.status(400).json({ error: "mediaType must be image or video" });
  }

  try {
    const result = await query(
      `INSERT INTO gallery_media (category_id, name, description, media_type, media_url, thumbnail_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, category_id, name, description, media_type, media_url, thumbnail_url, created_at`,
      [categoryId || null, name, description || null, mediaType, mediaUrl, thumbnailUrl || null]
    );

    return res.status(201).json({ media: result.rows[0] });
  } catch (error) {
    if (error?.code === "23503") {
      return res.status(400).json({ error: "categoryId does not exist" });
    }
    return res.status(500).json({ error: "Failed to create gallery media" });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { categoryId, name, description, mediaType, mediaUrl, thumbnailUrl } = req.body || {};

  if (
    typeof categoryId === "undefined" &&
    typeof name === "undefined" &&
    typeof description === "undefined" &&
    typeof mediaType === "undefined" &&
    typeof mediaUrl === "undefined" &&
    typeof thumbnailUrl === "undefined"
  ) {
    return res.status(400).json({ error: "No fields to update" });
  }

  if (mediaType && !["image", "video"].includes(mediaType)) {
    return res.status(400).json({ error: "mediaType must be image or video" });
  }

  try {
    const result = await query(
      `UPDATE gallery_media
       SET category_id = COALESCE($1, category_id),
           name = COALESCE($2, name),
           description = COALESCE($3, description),
           media_type = COALESCE($4, media_type),
           media_url = COALESCE($5, media_url),
           thumbnail_url = COALESCE($6, thumbnail_url)
       WHERE id = $7
       RETURNING id, category_id, name, description, media_type, media_url, thumbnail_url, created_at`,
      [categoryId || null, name || null, description ?? null, mediaType || null, mediaUrl || null, thumbnailUrl ?? null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Gallery media not found" });
    }

    return res.json({ media: result.rows[0] });
  } catch (error) {
    if (error?.code === "23503") {
      return res.status(400).json({ error: "categoryId does not exist" });
    }
    return res.status(500).json({ error: "Failed to update gallery media" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query(
      `DELETE FROM gallery_media
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Gallery media not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete gallery media" });
  }
});

export default router;
