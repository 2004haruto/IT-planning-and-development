const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { addPost, getPostsBySpot } = require('./post');
const { addHistory, getHistoryByUser } = require('./history');

const app = express();
app.use(express.json());

// アップロード先ディレクトリ（なければ作成）
const uploadDir = path.join('/app', 'uploads');
console.log('uploadsパス:', uploadDir);
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    const unique = `${basename}_${Date.now()}${ext}`;
    cb(null, unique);
  }
});
const upload = multer({ storage });

// 投稿登録API（画像ファイル＋画像URL両対応、保存処理はpost.jsに丸投げ）
app.post('/posts', upload.array('photos', 10), async (req, res) => {
  try {
    const { user_id, spot_id, content, score } = req.body;
    let images = [];

    if (req.body.images) {
      images = typeof req.body.images === 'string'
        ? JSON.parse(req.body.images)
        : req.body.images;
    }
    // addPostで画像保存やDB登録を全部処理
    const id = await addPost(user_id, spot_id, content, score, images, req.files);
    res.json({ content_id: id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// 静的ファイル公開（uploads/配下の画像を公開）
app.use('/uploads', express.static(uploadDir));

// 口コミ取得API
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
