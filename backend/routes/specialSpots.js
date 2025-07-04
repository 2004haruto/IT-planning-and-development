const express = require('express');
const router = express.Router();
const axios = require('axios');
require('dotenv').config();
const pool = require('../db');

if (
  !process.env.GEMINI_API_KEY ||
  !process.env.UNSPLASH_ACCESS_KEY ||
  !process.env.OPENAI_API_KEY ||
  !process.env.GOOGLE_MAPS_API_KEY
) {
  throw new Error('❌ .env に必要なAPIキーが設定されていません');
}

const { OpenAI } = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Unsplash画像取得
async function searchUnsplash(query) {
  try {
    const res = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query,
        per_page: 1,
        orientation: 'landscape',
      },
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
      },
    });

    return res.data.results?.[0]?.urls?.regular || 'https://via.placeholder.com/800x600?text=No+Image';
  } catch (err) {
    console.error('❌ Unsplash API error:', err.message);
    return 'https://via.placeholder.com/800x600?text=Error';
  }
}

// Google Mapsで緯度経度取得
async function geocodeLocation(prefecture, city) {
  try {
    const res = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
      params: {
        address: `${prefecture}${city}`,
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    });

    const loc = res.data.results?.[0]?.geometry?.location;
    return {
      latitude: loc?.lat || null,
      longitude: loc?.lng || null,
    };
  } catch (err) {
    console.error('❌ Google Maps Geocoding error:', err.message);
    return { latitude: null, longitude: null };
  }
}

router.post('/', async (req, res) => {
  const user_interest = req.body.user_interest?.trim() || '人気の映画・アニメ';

  const prompt = `
「${user_interest}」に関する日本国内の映画やアニメのロケ地を2つ紹介してください。

各ロケ地について、以下の形式のJSONで出力してください：

[
  {
    "title": "作品タイトル（例：君の名は）",
    "place": {
      "prefecture": "都道府県名（例：東京都）",
      "city": "市区町村名（例：新宿区）"
    },
    "scene": "その場所が登場する具体的なシーンの説明（例：二人が初めて出会う階段のシーン）"
  }
]
※出力はJSON形式のみで、文章の説明や補足は一切不要です。
`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    let text = completion.choices[0].message.content;
    const match = text.match(/```(?:json)?\n([\s\S]*?)```/);
    const jsonText = match ? match[1].trim() : text.trim();

    if (!jsonText.startsWith("[")) throw new Error("GPT出力がJSON配列で始まっていません");

    const rawParsed = JSON.parse(jsonText);

    const formatted = [];

    for (const spot of rawParsed) {
      const { title, scene, place } = spot;
      const image_url = await searchUnsplash(`${title} ${scene} ${place.city} ${place.prefecture}`);
      const { latitude, longitude } = await geocodeLocation(place.prefecture, place.city);
      const domicile = `${place.prefecture}${place.city}`;

      // creationsテーブルに挿入（存在チェック付き）
      const [creationResult] = await pool.promise().query(
        `INSERT INTO creations (title, genre, year)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE creations_id = LAST_INSERT_ID(creations_id)`,
        [title, '不明', new Date().toISOString().split('T')[0]]
      );
      const creations_id = creationResult.insertId;

      // spotテーブルに挿入
      const [spotResult] = await pool.promise().query(
        `INSERT INTO spot (creations_id, name, domicile, latitude, longitude, scene)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [creations_id, title, domicile, latitude, longitude, scene]
      );

      formatted.push({
        spot_id: spotResult.insertId,
        title,
        spot_title: title,
        scene,
        place,
        latitude,
        longitude,
        image_url,
      });
    }

    res.json({ spots: formatted });
  } catch (error) {
    console.error('❌ ロケ地処理エラー:', error.message);
    res.status(500).json({
      error: 'AI出力の解析に失敗しました',
      detail: error.message,
      suggestion: 'プロンプト・APIキー・出力形式・モデル名・画像API・位置情報APIの確認をしてください',
    });
  }
});

module.exports = router;
