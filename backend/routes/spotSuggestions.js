const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai');
const axios = require('axios');
require('dotenv').config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// タイトル解決
function resolveTitle(titleObj) {
  if (typeof titleObj === 'string') return titleObj;
  return titleObj?.english || titleObj?.romaji || titleObj?.native || 'タイトル不明';
}

// Unsplash APIから画像取得
async function fetchImageUrl(query) {
  try {
    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query,
        per_page: 1,
        orientation: 'landscape',
      },
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
      },
    });
    return response.data.results?.[0]?.urls?.regular || null;
  } catch (err) {
    console.error('❌ Unsplash取得失敗:', err);
    return null;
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
  const { title } = req.body;
  const resolvedTitle = resolveTitle(title);

  if (!resolvedTitle || resolvedTitle === 'タイトル不明') {
    return res.status(400).json({ error: '有効なタイトルが必要です' });
  }

  const prompt = `
あなたは映画やアニメのロケ地ガイドです。

『${resolvedTitle}』という映画またはアニメのシーンに基づき、日本国内の実在するロケ地（聖地）を3つ提案してください。

ただし、以下の条件を必ず守ってください：

- 作品が実在しない、またはロケ地が確認できない場合は「空の配列」を返す
- 返答は**絶対にJSON形式のみ**で、前後に解説・補足・文章を一切含めないこと
- 出力は以下の形式で、必ず有効なJSON構文にしてください：

[
  {
    "title": "${resolvedTitle}",
    "scene": "印象的なシーンの説明",
    "place": { "prefecture": "都道府県名", "city": "市区町村名" }
  }
]

※注意点：
- image_urlは後から付与するため、含めなくて構いません
- JSONの構文エラーが起きないようにしてください（前後に文字列や解説は不要）
- どうしてもロケ地が存在しない場合は \`[]\` のみを返してください
`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'あなたは映画やアニメのロケ地ガイドです。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    });

    const rawResponse = completion.choices?.[0]?.message?.content?.trim();
    console.log('🎯 resolvedTitle:', resolvedTitle);
    console.log('📦 GPT rawResponse:', rawResponse);

    let spots = [];
    try {
      spots = JSON.parse(rawResponse);
      if (!Array.isArray(spots)) throw new Error('JSON is not array');

      const spotsWithDetails = await Promise.all(spots.map(async (spot) => {
        const query = `${spot.place?.city || ''} ${spot.place?.prefecture || ''} ${resolvedTitle}`;
        const image_url = await fetchImageUrl(query);
        const { latitude, longitude } = await geocodeLocation(spot.place?.prefecture, spot.place?.city);

        return {
          ...spot,
          image_url: image_url || 'https://via.placeholder.com/800x600?text=No+Image',
          location: { latitude, longitude },
        };
      }));

      return res.json({
        spots: spotsWithDetails,
        message: spotsWithDetails.length === 0
          ? 'この作品の聖地巡礼スポットは見つかりませんでした。聖地が存在しないか、取得できなかった可能性があります。'
          : '※聖地巡礼は作品の雰囲気を感じ取ってもらうことを目的としています。表示される聖地・画像は実際の聖地と異なる場合があります。',
      });
    } catch (err) {
      console.error('❌ JSONパース失敗:', rawResponse);
      return res.json({
        spots: [],
        message: 'この作品の聖地巡礼スポットは見つかりませんでした。聖地が存在しないか、取得できなかった可能性があります。',
      });
    }
  } catch (error) {
    console.error('🔥 ロケ地提案失敗:', error);
    return res.status(500).json({ error: 'ロケ地提案に失敗しました' });
  }
});

module.exports = router;
