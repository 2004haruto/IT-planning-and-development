const express = require('express');
const router = express.Router();
const { Configuration, OpenAIApi } = require('openai');
require('dotenv').config();

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY, // ← OpenAIのAPIキーを使う
});
const openai = new OpenAIApi(configuration);

router.post('/generate-quests', async (req, res) => {
  const { movieTitle } = req.body;
  if (!movieTitle) {
    return res.status(400).json({ error: 'movieTitle is required' });
  }

  try {
    const prompt = `
以下の形式で、映画「${movieTitle}」の聖地巡礼アプリ用クエストを3つ作成してください。
内容は日本語で、JSON形式で返してください。出力以外の余計な文は含めないでください。

[
  {
    "title": "クエストのタイトル",
    "description": "そのクエストの内容（ユーザーがすること）",
    "condition": "クエスト達成条件",
    "reward": "報酬内容（例：スタンプ3個）"
  },
  ...
]
`;

    const completion = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo', // or 'gpt-4'
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const responseText = completion.data.choices[0].message.content.trim();

    // JSONパース処理
    const jsonStart = responseText.indexOf('[');
    const jsonEnd = responseText.lastIndexOf(']');
    const jsonText = responseText.substring(jsonStart, jsonEnd + 1);
    const quests = JSON.parse(jsonText);

    res.json({ quests });
  } catch (err) {
    console.error('❌ クエスト生成エラー:', err);
    res.status(500).json({ error: 'クエスト生成に失敗しました' });
  }
});

module.exports = router;
