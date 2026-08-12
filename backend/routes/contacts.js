const express = require("express");

const pool = require("../db");

const router = express.Router();

// Get all contacts
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM contacts
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Contacts query failed:", error);

    res.status(500).json({
      message: "Server error while loading contacts.",
    });
  }
});

// Get one contact
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
        SELECT *
        FROM contacts
        WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Contact not found.",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get contact error:", error);

    res.status(500).json({
      message: "Server error while loading contact.",
    });
  }
});

// Add a new contact
router.post("/", async (req, res) => {
  try {
    const {
      name,
      company,
      role,
      contact_type,
      status,
      email,
      linkedin_url,
      last_contact,
      next_follow_up,
      notes,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        message: "Contact name is required.",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO contacts (
          name,
          company,
          role,
          contact_type,
          status,
          email,
          linkedin_url,
          last_contact,
          next_follow_up,
          notes
        )
        VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9, $10
        )
        RETURNING *
      `,
      [
        name.trim(),
        company?.trim() || null,
        role?.trim() || null,
        contact_type || "Other",
        status || "Connected",
        email?.trim() || null,
        linkedin_url?.trim() || null,
        last_contact || null,
        next_follow_up || null,
        notes?.trim() || null,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Add contact error:", error);

    res.status(500).json({
      message: "Server error while saving contact.",
    });
  }
});

// Update a contact
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      company,
      role,
      contact_type,
      status,
      email,
      linkedin_url,
      last_contact,
      next_follow_up,
      notes,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        message: "Contact name is required.",
      });
    }

    const result = await pool.query(
      `
        UPDATE contacts
        SET
          name = $1,
          company = $2,
          role = $3,
          contact_type = $4,
          status = $5,
          email = $6,
          linkedin_url = $7,
          last_contact = $8,
          next_follow_up = $9,
          notes = $10
        WHERE id = $11
        RETURNING *
      `,
      [
        name.trim(),
        company?.trim() || null,
        role?.trim() || null,
        contact_type || "Other",
        status || "Connected",
        email?.trim() || null,
        linkedin_url?.trim() || null,
        last_contact || null,
        next_follow_up || null,
        notes?.trim() || null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Contact not found.",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update contact error:", error);

    res.status(500).json({
      message: "Server error while updating contact.",
    });
  }
});

// Delete a contact
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
        DELETE FROM contacts
        WHERE id = $1
        RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Contact not found.",
      });
    }

    res.json({
      message: "Contact deleted successfully.",
      contact: result.rows[0],
    });
  } catch (error) {
    console.error("Delete contact error:", error);

    res.status(500).json({
      message: "Server error while deleting contact.",
    });
  }
});

module.exports = router;
