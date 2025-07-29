const express = require('express');
const router = express.Router();
const pool = require('../db'); // ←DBコネクション

// 1日最大クエスト回数
const MAX_QUESTS_PER_DAY = 3;

// クエスト取得＋履歴追加＆回数制限
router.post('/', async (req, res) => {
  const { user_id, spot_title, latitude, longitude, scene } = req.body;
  if (!user_id || !spot_title || !latitude || !longitude || !scene) {
    return res.status(400).json({ error: 'user_id, spot_title, latitude, longitude, scene は必須です' });
  }

  const today = new Date().toISOString().slice(0, 10);

  // 今日の履歴カウント
  pool.query(
    'SELECT COUNT(*) AS count FROM quest_history WHERE user_id = ? AND DATE(started_at) = ?',
    [user_id, today],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'DBエラー' });
      const count = results[0].count;

      if (count >= MAX_QUESTS_PER_DAY) {
        return res.status(429).json({ error: `本日のクエスト挑戦上限（${MAX_QUESTS_PER_DAY}回）に達しています。` });
      }

      // 履歴登録（クエスト開始時点で記録）
      pool.query(
        'INSERT INTO quest_history (user_id, spot_title, scene, status) VALUES (?, ?, ?, ?)',
        [user_id, spot_title, scene, 'started'],
        (err2, result) => {
          if (err2) return res.status(500).json({ error: '履歴保存失敗' });

          const quest = {
            id: result.insertId, // 履歴ID（後で提出時に紐付けできる）
            title: scene,
            task: 'この場所の写真を撮って提出してください📷',
            icon: '📷',
            image_url: null,
            started_at: new Date().toISOString()
          };

          res.json([quest]);
        }
      );
    }
  );
});

// クエスト履歴取得API（例：ユーザー単位で直近10件取得）
router.get('/history', (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: 'user_idは必須です' });

  pool.query(
    'SELECT * FROM quest_history WHERE user_id = ? ORDER BY started_at DESC LIMIT 10',
    [user_id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: '履歴取得失敗' });
      res.json(rows);
    }
  );
});

// クエスト提出（履歴のstatus, photo_urlを更新する例）
router.post('/submit', (req, res) => {
  const { quest_id, photo_url } = req.body;
  if (!quest_id || !photo_url) {
    return res.status(400).json({ error: 'quest_idとphoto_urlは必須です' });
  }

  pool.query(
    'UPDATE quest_history SET status = ?, photo_url = ? WHERE id = ?',
    ['submitted', photo_url, quest_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: '提出記録失敗' });
      res.json({ message: 'クエストを提出しました' });
    }
  );
});

module.exports = router;
