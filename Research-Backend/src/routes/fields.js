import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { escapeRegex, getPagination, slugify } from "./catalogUtils.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const { search } = req.query;
  const { page, limit, offset } = getPagination(req.query);
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  const regex = trimmedSearch ? `.*${escapeRegex(trimmedSearch)}.*` : null;

  try {
    const result = await query(
      `SELECT id, name, description, created_at
       FROM fields
       WHERE ($1::text IS NULL OR name ~* $1 OR id ~* $1 OR COALESCE(description, '') ~* $1)
       ORDER BY name ASC
       LIMIT $2 OFFSET $3`,
      [regex, limit, offset]
    );
    const countResult = await query(
      `SELECT COUNT(*)::int AS total
       FROM fields
       WHERE ($1::text IS NULL OR name ~* $1 OR id ~* $1 OR COALESCE(description, '') ~* $1)`,
      [regex]
    );

    return res.json({ fields: result.rows, page, limit, total: countResult.rows[0]?.total || 0 });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to fetch fields" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, description, created_at
       FROM fields
       WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Field not found" });
    }

    return res.json({ field: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to fetch field" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  const { id, name, description } = req.body || {};

  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }

  const fieldId = id || slugify(name);
  if (!fieldId) {
    return res.status(400).json({ error: "id could not be generated" });
  }

  try {
    const result = await query(
      `INSERT INTO fields (id, name, description)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, created_at`,
      [fieldId, name, description || null]
    );
    return res.status(201).json({ field: result.rows[0] });
  } catch (error) {
    if (error?.code === "23505") {
      return res.status(409).json({ error: "Field already exists" });
    }
    return res.status(500).json({ error: error?.message || "Failed to create field" });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { name, description } = req.body || {};

  if (!name && typeof description === "undefined") {
    return res.status(400).json({ error: "name or description is required" });
  }

  try {
    const result = await query(
      `UPDATE fields
       SET name = COALESCE($1, name),
           description = COALESCE($2, description)
       WHERE id = $3
       RETURNING id, name, description, created_at`,
      [name || null, description ?? null, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Field not found" });
    }

    return res.json({ field: result.rows[0] });
  } catch (error) {
    if (error?.code === "23505") {
      return res.status(409).json({ error: "Field already exists" });
    }
    return res.status(500).json({ error: error?.message || "Failed to update field" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const result = await query(
      `DELETE FROM fields
       WHERE id = $1
       RETURNING id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Field not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to delete field" });
  }
});

export default router;
