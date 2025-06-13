require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();

const TMDB_API_KEY = process.env.TMDB_API_KEY;

router.get('/search', async (req, res) => {
  const query = req.query.query;
  if (!query) return res.status(400).json({ error: 'Query is required' });

  try {
    const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=ja-JP`;
    console.log('📡 URL:', url);

    const response = await fetch(url);
    const text = await response.text();
    console.log('📥 TMDb raw response:', text);

    if (!response.ok) {
      return res.status(response.status).json({ error: 'TMDb API error', detail: text });
    }

    if (!text) {
      return res.status(502).json({ error: 'Empty response from TMDb' });
    }

    const data = JSON.parse(text);
    res.json(data.results);
  } catch (err) {
    console.error('❌ TMDb fetch/parsing error:', err);
    res.status(500).json({ error: 'Failed to fetch or parse TMDb response' });
  }
});

module.exports = router;
