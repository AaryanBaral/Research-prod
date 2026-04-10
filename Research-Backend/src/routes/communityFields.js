import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { escapeRegex, getPagination } from "./catalogUtils.js";

const router = express.Router();

const selectClause = `
  SELECT
    cf.id,
    cf.community_id,
    cf.field_id,
    cf.description,
    cf.created_at,
    c.name AS community_name,
    c.location_id,
    l.name AS location_name,
    f.name AS field_name,
    f.description AS field_description,
    COUNT(v.id)::int AS media_count
  FROM community_fields cf
  INNER JOIN communities c ON c.id = cf.community_id
  INNER JOIN locations l ON l.id = c.location_id
  INNER JOIN fields f ON f.id = cf.field_id
  LEFT JOIN videos v ON v.community_field_id = cf.id
`;

router.get("/", async (req, res) => {
  const { communityId, locationId, fieldId, search } = req.query;
  const { page, limit, offset } = getPagination(req.query);
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  const regex = trimmedSearch ? `.*${escapeRegex(trimmedSearch)}.*` : null;

  try {
    const result = await query(
      `${selectClause}
       WHERE ($1::text IS NULL OR cf.community_id = $1)
         AND ($2::text IS NULL OR c.location_id = $2)
         AND ($3::text IS NULL OR cf.field_id = $3)
         AND ($4::text IS NULL
           OR f.name ~* $4
           OR c.name ~* $4
           OR l.name ~* $4
           OR COALESCE(cf.description, '') ~* $4)
       GROUP BY cf.id, c.id, l.id, f.id
       ORDER BY l.name ASC, c.name ASC, f.name ASC
       LIMIT $5 OFFSET $6`,
      [communityId || null, locationId || null, fieldId || null, regex, limit, offset]
    );
    const countResult = await query(
      `SELECT COUNT(*)::int AS total
       FROM community_fields cf
       INNER JOIN communities c ON c.id = cf.community_id
       INNER JOIN locations l ON l.id = c.location_id
       INNER JOIN fields f ON f.id = cf.field_id
       WHERE ($1::text IS NULL OR cf.community_id = $1)
         AND ($2::text IS NULL OR c.location_id = $2)
         AND ($3::text IS NULL OR cf.field_id = $3)
         AND ($4::text IS NULL
           OR f.name ~* $4
           OR c.name ~* $4
           OR l.name ~* $4
           OR COALESCE(cf.description, '') ~* $4)`,
      [communityId || null, locationId || null, fieldId || null, regex]
    );

    return res.json({
      communityFields: result.rows,
      page,
      limit,
      total: countResult.rows[0]?.total || 0,
    });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to fetch field assignments" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await query(
      `${selectClause}
       WHERE cf.id = $1
       GROUP BY cf.id, c.id, l.id, f.id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Field assignment not found" });
    }

    return res.json({ communityField: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to fetch field assignment" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  const { communityId, fieldId, description } = req.body || {};

  if (!communityId || !fieldId) {
    return res.status(400).json({ error: "communityId and fieldId are required" });
  }

  try {
    const result = await query(
      `INSERT INTO community_fields (community_id, field_id, description)
       VALUES ($1, $2, $3)
       RETURNING id, community_id, field_id, description, created_at`,
      [communityId, fieldId, description || null]
    );
    return res.status(201).json({ communityField: result.rows[0] });
  } catch (error) {
    if (error?.code === "23503") {
      return res.status(400).json({ error: "communityId or fieldId does not exist" });
    }
    if (error?.code === "23505") {
      return res.status(409).json({ error: "Field is already assigned to this community" });
    }
    return res.status(500).json({ error: error?.message || "Failed to assign field" });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  const { description, communityId, fieldId } = req.body || {};

  if (typeof description === "undefined" && !communityId && !fieldId) {
    return res.status(400).json({ error: "description, communityId, or fieldId is required" });
  }

  try {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (typeof description !== "undefined") {
      updates.push(`description = $${paramIndex++}`);
      values.push(description === "" ? null : description);
    }

    if (communityId) {
      updates.push(`community_id = $${paramIndex++}`);
      values.push(communityId);
    }

    if (fieldId) {
      updates.push(`field_id = $${paramIndex++}`);
      values.push(fieldId);
    }

    values.push(req.params.id);

    const result = await query(
      `UPDATE community_fields
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, community_id, field_id, description, created_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Field assignment not found" });
    }

    return res.json({ communityField: result.rows[0] });
  } catch (error) {
    if (error?.code === "23503") {
      return res.status(400).json({ error: "communityId or fieldId does not exist" });
    }
    if (error?.code === "23505") {
      return res.status(409).json({ error: "Field is already assigned to this community" });
    }
    return res.status(500).json({ error: error?.message || "Failed to update field assignment" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const result = await query(
      `DELETE FROM community_fields
       WHERE id = $1
       RETURNING id`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Field assignment not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to delete field assignment" });
  }
});

export default router;
