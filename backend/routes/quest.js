const express = require('express');
const router = express.Router();
const OpenAI = require('openai');
const axios = require('axios');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

// Unsplash画像取得
async function fetchImageFromUnsplash(keyword) {
  try {
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&client_id=${UNSPLASH_ACCESS_KEY}&per_page=1`;
    const res = await axios.get(url);
    return res.data.results?.[0]?.urls?.regular || null;
  } catch (err) {
    console.error(`画像取得エラー（${keyword}）:`, err.message);
    return null;
  }
}

// クエスト生成ルート
router.post('/', async (req, res) => {
  const { spot_title, latitude, longitude, scene } = req.body;

  // 入力バリデーション
  if (!spot_title || !latitude || !longitude || !scene) {
    return res.status(400).json({ error: 'spot_title, latitude, longitude, scene は必須です' });
  }

  try {
    // GPTプロンプト
    const prompt = `
映画・アニメのタイトル：${spot_title}
対象シーンの説明：${scene}

このシーンに関連し、現実に存在する、訪れて写真に収めたくなるようなロケーションを2つ提案してください。
各提案は以下の形式で書いてください：

スポット名: ○○
クエスト: ○○の写真を撮ろう
※JSONや補足の説明は不要。形式どおりに2件。
`;

    // GPTリクエスト
    const chatRes = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'あなたは観光アシスタントAIです。映画のシーンに基づき実際の観光スポットとクエストを提案してください。' },
        { role: 'user', content: prompt }
      ]
    });

    let reply = chatRes.choices?.[0]?.message?.content || '';
    console.log('🔁 GPT応答内容:\n', reply);

    // 全角コロンを半角に置換
    reply = reply.replace(/：/g, ':');

    // 正規表現で「スポット名: ～」「クエスト: ～」を抽出
    const matches = reply.match(/スポット名:.*?\nクエスト:.*?(?=\n|$)/gs);
    const quests = [];

    if (matches) {
      for (const block of matches) {
        const title = block.match(/スポット名:\s*(.*)/)?.[1]?.trim();
        const task = block.match(/クエスト:\s*(.*)/)?.[1]?.trim();

        if (title && task) {
          const image_url = await fetchImageFromUnsplash(title);
          quests.push({
            title,
            task,
            icon: '📷',
            image_url: image_url || null
          });
        }
      }
    } else {
      console.warn('⚠️ GPTの応答からクエストを抽出できませんでした');
    }

    res.json(quests);
  } catch (error) {
    console.error('❌ クエスト生成エラー:', error.response?.data || error.message || error);
    res.status(500).json({ error: 'クエストの生成に失敗しました' });
  }
});

module.exports = router;
