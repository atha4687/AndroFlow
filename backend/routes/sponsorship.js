const express = require("express");

const {
  getSponsorshipCompanies,
} = require("../services/sponsorshipService");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const companies = await getSponsorshipCompanies();

    res.json(companies);
  } catch (error) {
    console.error("Sponsorship route error:", error);

    res.status(500).json({
      message: "Could not load sponsorship companies",
    });
  }
});

module.exports = router;
