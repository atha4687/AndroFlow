const express = require("express");

const pool = require("../db");

const router = express.Router();

const checkDatabaseHealth = async () => {
  await pool.query("SELECT 1");
};

const healthHandler = async (req, res) => {
  try {
    await checkDatabaseHealth();

    res.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("Health check database error:", error);

    res.status(503).json({
      status: "degraded",
      database: "unavailable",
    });
  }
};

router.get("/health", healthHandler);
router.get("/api/health", healthHandler);

module.exports = router;
