require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();

const TMDB_API_KEY = process.env.TMDB_API_KEY;

router.get('/search', async (req, res) => {
  const query = req.query.query;
  const source = req.query.source || 'tmdb'; // デフォルトは tmdb

  if (!query) return res.status(400).json({ error: 'Query is required' });

  try {
    if (source === 'tmdb') {
      const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=ja-JP`;
      console.log('📡 TMDB URL:', url);

      const response = await fetch(url);
      const text = await response.text();
      console.log('📥 TMDb raw response:', text);

      if (!response.ok) {
        return res.status(response.status).json({ error: 'TMDb API error', detail: text });
      }

      const data = JSON.parse(text);
      return res.json(data.results);
    }

    if (source === 'anilist') {
      const gqlQuery = {
        query: `
          query ($search: String) {
            Page(perPage: 10) {
              media(search: $search, type: ANIME) {
                id
                title {
                  romaji
                  english
                  native
                }
                coverImage {
                  large
                }
                description(asHtml: false)
                siteUrl
              }
            }
          }
        `,
        variables: { search: query }
      };

      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gqlQuery)
      });

      const data = await response.json();

      if (data.errors) {
        console.error('❌ AniList error:', data.errors);
        return res.status(500).json({ error: 'AniList API error', detail: data.errors });
      }

      const results = data.data.Page.media;
      return res.json(results);
    }

    return res.status(400).json({ error: 'Invalid source parameter' });

  } catch (err) {
    console.error('❌ Fetch/parsing error:', err);
    res.status(500).json({ error: 'Failed to fetch or parse response' });
  }
});

module.exports = router;
