// routes/translate.js
require('dotenv').config();
const express = require('express');
const router = express.Router();
const OpenAI = require('openai'); // v4形式

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post('/', async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'あなたはプロの日本語翻訳者です。' },
        { role: 'user', content: `以下の英語を自然な日本語に翻訳してください:\n\n${text}` },
      ],
    });

    const translated = response.choices[0]?.message?.content?.trim();
    res.json({ translated });
  } catch (error) {
    console.error('❌ Translation error:', error);
    res.status(500).json({ error: 'Translation failed' });
  }
});

module.exports = router;
