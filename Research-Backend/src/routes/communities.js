import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { escapeRegex, getPagination, slugify } from "./catalogUtils.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const { locationId, search } = req.query;
  const { page, limit, offset } = getPagination(req.query);
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  const regex = trimmedSearch ? `.*${escapeRegex(trimmedSearch)}.*` : null;

  try {
    const result = await query(
      `SELECT id, location_id, name, description, created_at
       FROM communities
       WHERE ($1::text IS NULL OR location_id = $1)
         AND ($2::text IS NULL OR name ~* $2 OR id ~* $2 OR COALESCE(description, '') ~* $2)
       ORDER BY name ASC
       LIMIT $3 OFFSET $4`,
      [locationId || null, regex, limit, offset]
    );
    const countResult = await query(
      `SELECT COUNT(*)::int AS total
       FROM communities
       WHERE ($1::text IS NULL OR location_id = $1)
         AND ($2::text IS NULL OR name ~* $2 OR id ~* $2 OR COALESCE(description, '') ~* $2)`,
      [locationId || null, regex]
    );

    return res.json({
      communities: result.rows,
      page,
      limit,
      total: countResult.rows[0]?.total || 0,
    });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to fetch communities" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await query(
      `SELECT id, location_id, name, description, created_at
       FROM communities
       WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Community not found" });
    }

    return res.json({ community: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to fetch community" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  const { id, locationId, name, description } = req.body || {};

  if (!locationId) {
    return res.status(400).json({ error: "locationId is required" });
  }
  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }

  const communityId = id || slugify(`${locationId}-${name}`);
  if (!communityId) {
    return res.status(400).json({ error: "id could not be generated" });
  }

  try {
    const result = await query(
      `INSERT INTO communities (id, location_id, name, description)
       VALUES ($1, $2, $3, $4)
       RETURNING id, location_id, name, description, created_at`,
      [communityId, locationId, name, description || null]
    );

    return res.status(201).json({ community: result.rows[0] });
  } catch (error) {
    if (error?.code === "23503") {
      return res.status(400).json({ error: "locationId does not exist" });
    }
    if (error?.code === "23505") {
      return res.status(409).json({ error: "Community already exists" });
    }
    return res.status(500).json({ error: error?.message || "Failed to create community" });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { name, description, locationId } = req.body || {};

  if (!name && typeof description === "undefined" && !locationId) {
    return res.status(400).json({ error: "name, description, or locationId is required" });
  }

  try {
    const result = await query(
      `UPDATE communities
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           location_id = COALESCE($3, location_id)
       WHERE id = $4
       RETURNING id, location_id, name, description, created_at`,
      [name || null, description ?? null, locationId || null, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Community not found" });
    }

    return res.json({ community: result.rows[0] });
  } catch (error) {
    if (error?.code === "23503") {
      return res.status(400).json({ error: "locationId does not exist" });
    }
    if (error?.code === "23505") {
      return res.status(409).json({ error: "Community already exists" });
    }
    return res.status(500).json({ error: error?.message || "Failed to update community" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const result = await query(
      `DELETE FROM communities
       WHERE id = $1
       RETURNING id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Community not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to delete community" });
  }
});

export default router;
