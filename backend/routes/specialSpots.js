const express = require('express');
const router = express.Router();
const axios = require('axios');
require('dotenv').config();
const pool = require('../db');

const { OpenAI } = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

if (!UNSPLASH_ACCESS_KEY || !GOOGLE_MAPS_API_KEY || !process.env.OPENAI_API_KEY) {
  throw new Error('❌ .env に必要なAPIキーが設定されていません');
}

// Unsplash画像取得
async function fetchImageFromUnsplash(keyword) {
  try {
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&client_id=${UNSPLASH_ACCESS_KEY}&per_page=1&orientation=landscape`;
    const res = await axios.get(url);
    return res.data.results?.[0]?.urls?.regular || 'https://via.placeholder.com/800x600?text=No+Image';
  } catch (err) {
    console.error(`画像取得エラー（${keyword}）:`, err.message);
    return 'https://via.placeholder.com/800x600?text=Error';
  }
}

// Google Mapsで緯度経度取得
async function geocodeLocation(prefecture, city, exact_place) {
  const locationQuery = `${exact_place || ''} ${city || ''} ${prefecture || ''}`.trim();
  if (!locationQuery) return { latitude: null, longitude: null };

  try {
    const res = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
      params: {
        address: locationQuery,
        key: GOOGLE_MAPS_API_KEY,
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

// ロケ地生成ルート
router.post('/', async (req, res) => {
  const user_interest = typeof req.body.user_interest === 'string'
    ? req.body.user_interest.trim()
    : '人気の映画・アニメ';

const prompt = `
「${user_interest}」に関する**実在のロケ地**を2つ紹介してください。
※「君の名は」など日本の作品では、日本国内の実在するロケ地を優先してください。

以下の形式でJSON配列で出力してください：

[
  {
    "title": "作品タイトル（例：君の名は）",
    "place": {
      "prefecture": "国・都道府県名（例：東京都）",
      "city": "市区町村名（例：新宿区）"
    },
    "scene": "その場所が登場する具体的なシーンの説明（例：階段で出会うシーン）"
  }
]

※ダミーや空想上の地名は禁止です。
※JSON形式以外の文章、補足説明は禁止です。
※すべて日本語で記述してください。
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
      const { prefecture, city, exact_place } = place;
      const fullLocationName = `${exact_place || ''} ${city || ''} ${prefecture || ''}`.trim();

      const image_url = await fetchImageFromUnsplash(`${title} ${fullLocationName} 聖地`);
      const { latitude, longitude } = await geocodeLocation(prefecture, city, exact_place);
      const domicile = fullLocationName || '不明';

      // creationsテーブルに挿入（重複回避）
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
      error: 'ロケ地の解析に失敗しました',
      detail: error.message,
    });
  }
});

module.exports = router;
