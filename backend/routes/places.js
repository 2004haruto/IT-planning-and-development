// routes/places.js
const express = require("express");
const router = express.Router();
const fetch = require("node-fetch");
require("dotenv").config();

router.get("/autocomplete", async (req, res) => {
  const { input } = req.query;
  if (!input) return res.status(400).json({ error: "input is required" });

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
    input
  )}&language=ja&components=country:jp&key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.status !== "OK") {
      return res.status(500).json({ error: data.error_message || "Google API error" });
    }
    res.json({ predictions: data.predictions });
  } catch (error) {
    res.status(500).json({ error: "Fetch failed", details: error.message });
  }
});

module.exports = router;
