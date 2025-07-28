const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');
require('dotenv').config();
const { OpenAI } = require('openai');

// ✅ 環境変数チェック
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY || !UNSPLASH_ACCESS_KEY) {
  throw new Error('❌ .env に OPENAI_API_KEY または UNSPLASH_ACCESS_KEY が設定されていません');
}

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// ✅ Unsplash 画像検索
async function fetchSpotImage(query) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&client_id=${UNSPLASH_ACCESS_KEY}&orientation=landscape&per_page=1`;
  try {
    const res = await fetch(url);
    const json = await res.json();
    return json.results?.[0]?.urls?.regular || null;
  } catch (err) {
    console.warn('Unsplash画像取得失敗:', err);
    return null;
  }
}

// ✅ OpenAI API呼び出し（Geminiから切替済）
async function fetchFromOpenAI(prompt) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo', // 必要なら 'gpt-4' に変更可能
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (err) {
    console.error('❌ OpenAI API error:', err.message);
    throw err;
  }
}

router.post('/get_spots', async (req, res) => {
  const { latitude, longitude } = req.body;
  if (latitude == null || longitude == null) {
    return res.status(400).json({ error: 'Missing latitude or longitude' });
  }

  const prompt = `
あなたは聖地巡礼マップ生成AIです。以下の座標（緯度: ${latitude}, 経度: ${longitude}）の周辺に存在する、**実在する** アニメ・映画・ドラマ作品に登場したロケ地（聖地巡礼スポット）を、3〜5件JSON形式で提案してください。

各スポットは、実際に存在する作品名と場所名を使ってください。
**作品名A/B/C、場所X/Y/Zなどのダミー名は禁止です。**

以下の形式で、文章ではなくJSONとして出力してください：
[
  {
    "title": "実在の作品名（例：君の名は）",
    "location": "実在の場所名（例：須賀神社の階段）",
    "description": "その場所が登場するシーンの簡単な説明（例：主人公とヒロインが初めて出会う場面）",
    "lat": 35.0000,
    "lng": 135.0000
  }
]

※説明文以外に日本語の文章は書かないこと。
※JSON以外の出力や解説文、補足説明は禁止です。
`;

  try {
    const openaiText = await fetchFromOpenAI(prompt);
    const match = openaiText.match(/```(?:json)?\n([\s\S]*?)```/);
    const jsonText = match ? match[1] : openaiText;

    let spots;
    try {
      spots = JSON.parse(jsonText);
    } catch (e) {
      return res.status(500).json({ error: 'OpenAI出力のJSONパースに失敗しました', raw: openaiText });
    }

    // フィルター: ダミー名を除外
    const filteredSpots = spots.filter(
      spot =>
        spot.title &&
        !/^作品名[ABC]?$/.test(spot.title) &&
        !/^タイトル/.test(spot.title)
    );

    const augmented = await Promise.all(filteredSpots.map(async spot => {
      const searchKey = `${spot.title} ${spot.location}`;
      const image_url = await fetchSpotImage(searchKey);
      return { ...spot, image_url };
    }));

    res.json({ spots: augmented });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'OpenAIまたはUnsplash処理失敗' });
  }
});

module.exports = router;
