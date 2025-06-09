// root.js
const express = require('express');
const app = express();
app.use(express.json());

const { addPost, getPostsBySpot } = require('./post'); // 投稿用
const { addHistory, getHistoryByUser } = require('./history'); // 巡礼履歴用

// 口コミ 登録API
app.post('/posts', async (req, res) => {
  const { user_id, spot_id, content, score } = req.body;
  try {
    const id = await addPost(user_id, spot_id, content, score);
    res.json({ content_id: id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 口コミ 取得API
app.get('/posts/:spot_id', async (req, res) => {
  try {
    const posts = await getPostsBySpot(req.params.spot_id);
    res.json(posts);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 巡礼履歴 登録API
app.post('/history', async (req, res) => {
  const { user_id, creations_id, spot_id } = req.body;
  try {
    const history_id = await addHistory(user_id, creations_id, spot_id);
    res.json({ history_id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 巡礼履歴 取得API（特定ユーザー）
app.get('/history/:user_id', async (req, res) => {
  try {
    const rows = await getHistoryByUser(req.params.user_id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(3000, () => {
  console.log('Server running!');
});
