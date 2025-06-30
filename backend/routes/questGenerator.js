const express = require('express');
const router = express.Router();
const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post('/generate-quests', async (req, res) => {
  const { movieTitle } = req.body;
  if (!movieTitle) return res.status(400).json({ error: 'movieTitle is required' });

  try {
    const prompt = `
映画「${movieTitle}」の舞台を巡るユーザー向けに、3つの簡単な観光クエストを以下の形式で出力してください。
[
  {
    "title": "クエストのタイトル",
    "description": "簡潔な説明（どんな場所か）",
    "condition": "達成条件"
  }
]`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const text = completion.choices[0].message.content;

    // GPT出力からJSON部分だけを抽出
    const jsonStart = text.indexOf('[');
    const jsonEnd = text.lastIndexOf(']');
    const jsonStr = text.slice(jsonStart, jsonEnd + 1);
    const quests = JSON.parse(jsonStr);

    res.json({ quests });
  } catch (err) {
    console.error('❌ GPTクエスト生成失敗:', err.message);
    res.status(500).json({ error: 'クエスト生成に失敗しました' });
  }
});

module.exports = router;
