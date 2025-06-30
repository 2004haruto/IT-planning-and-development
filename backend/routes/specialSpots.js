const express = require('express');
const router = express.Router();
const axios = require('axios');

require('dotenv').config();

// ✅ 環境変数チェック
if (!process.env.GEMINI_API_KEY || !process.env.UNSPLASH_ACCESS_KEY) {
  throw new Error('❌ .env に GEMINI_API_KEY または UNSPLASH_ACCESS_KEY が設定されていません');
}


async function searchUnsplash(query) {
  const url = 'https://api.unsplash.com/search/photos';
  try {
    const res = await axios.get(url, {
      params: {
        query,
        per_page: 1,
        orientation: 'landscape',
      },
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
      },
    });

    if (res.data.results.length > 0) {
      return res.data.results[0].urls.regular;
    } else {
      return 'https://via.placeholder.com/800x600?text=No+Image';
    }
  } catch (err) {
    console.error('❌ Unsplash API error:', err.message);
    return 'https://via.placeholder.com/800x600?text=Error';
  }
}

// ✅ Gemini API リクエスト関数
async function fetchFromGemini(prompt) {
  try {
    const geminiRes = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent',
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      {
        headers: { 'Content-Type': 'application/json' },
        params: { key: process.env.GEMINI_API_KEY },
      }
    );

    const candidates = geminiRes.data.candidates;
    if (candidates?.[0]?.content?.parts?.[0]?.text) {
      return candidates[0].content.parts[0].text;
    } else {
      throw new Error('Geminiの出力が不正です');
    }
  } catch (err) {
    console.error('❌ Gemini API error:', err.message);
    throw err;
  }
}

// 🔧 OpenAI関連（コメントアウト）
// const { OpenAI } = require('openai');
// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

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
      messages: [
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    });

    const text = completion.choices[0].message.content;

    // GPTからの出力からJSON抽出
    const match = text.match(/```(?:json)?\n([\s\S]*?)```/);
    const jsonText = match ? match[1] : text;
    const rawParsed = JSON.parse(jsonText);

    // 🔄 フロントに合わせて整形
    const formatted = await Promise.all(
  rawParsed.map(async (spot) => {
    const query = `${spot.title} ${spot.scene} ${spot.place.city} ${spot.place.prefecture}`;
    const image_url = await searchUnsplash(query);
    return {
      title: spot.title,
      scene: spot.scene,
      place: {
        prefecture: spot.place.prefecture,
        city: spot.place.city
      },
      image_url,
    };
  })
);


    res.json({ spots: formatted });
  } catch (error) {
    console.error('❌ Gemini処理エラー:', error.message);
    res.status(500).json({
      error: 'AI出力の解析に失敗しました',
      detail: error.message,
      suggestion: 'プロンプト・APIキー・出力形式・モデル名・画像APIの確認をしてください',
    });
  }
});

module.exports = router;
