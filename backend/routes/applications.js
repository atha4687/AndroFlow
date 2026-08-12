const express = require("express");

const pool = require("../db");

const router = express.Router();

// Get all applications
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM applications
      ORDER BY deadline ASC NULLS LAST
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Applications query failed:", error);

    res.status(500).json({
      message: "Server error while loading applications.",
    });
  }
});

// Add a new application
router.post("/", async (req, res) => {
  try {
    const {
      company,
      role,
      status,
      deadline,
      sponsorship,
    } = req.body;

    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({
        message: "Company and role are required.",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO applications (
          company,
          role,
          status,
          deadline,
          sponsorship
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `,
      [
        company.trim(),
        role.trim(),
        status || "Applied",
        deadline || null,
        sponsorship || "Unknown",
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding application:", error);

    res.status(500).json({
      message: "Server error while saving application.",
    });
  }
});

// Update an application
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
      company,
      role,
      status,
      deadline,
      sponsorship,
    } = req.body;

    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({
        message: "Company and role are required.",
      });
    }

    const result = await pool.query(
      `
        UPDATE applications
        SET
          company = $1,
          role = $2,
          status = $3,
          deadline = $4,
          sponsorship = $5
        WHERE id = $6
        RETURNING *
      `,
      [
        company.trim(),
        role.trim(),
        status || "Applied",
        deadline || null,
        sponsorship || "Unknown",
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update application error:", error);

    res.status(500).json({
      message: "Server error while updating application.",
    });
  }
});

// Delete an application
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
        DELETE FROM applications
        WHERE id = $1
        RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    res.json({
      message: "Application deleted successfully.",
      application: result.rows[0],
    });
  } catch (error) {
    console.error("Delete application error:", error);

    res.status(500).json({
      message: "Server error while deleting application.",
    });
  }
});

module.exports = router;
