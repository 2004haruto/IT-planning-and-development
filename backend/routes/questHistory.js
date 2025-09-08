const express = require('express');
const router = express.Router();
const pool = require('../db');

// 既存：ユーザーのクエストプロフィール取得（変更なし）
// GET /questHistory/user/:user_id/quest_profile
router.get('/user/:user_id/quest_profile', (req, res) => {
  const user_id = req.params.user_id;

  pool.query(
    'SELECT stamp FROM user WHERE user_id = ?',
    [user_id],
    (err, stampRows) => {
      if (err || !stampRows.length) {
        return res.status(404).json({ error: 'ユーザーが見つかりません' });
      }

      pool.query(
        'SELECT spot_title, scene, started_at FROM quest_history WHERE user_id = ? ORDER BY started_at DESC LIMIT 20',
        [user_id],
        (err2, questRows) => {
          if (err2) {
            return res.status(500).json({ error: 'クエスト履歴取得に失敗しました' });
          }

          res.json({
            stamp: stampRows[0].stamp,
            quest_history: questRows
          });
        }
      );
    }
  );
});

// 追加：提出時に履歴を1件追加するだけのAPI（他は触らない）
// POST /questHistory/add
// Body: { user_id?, spot_title, scene, status='submitted', photo_url? }
router.post('/add', (req, res) => {
  const {
    user_id = null,
    spot_title,
    scene,
    status = 'submitted',
    photo_url = null,
  } = req.body || {};

  if (!spot_title || !scene) {
    return res.status(400).json({ error: 'spot_title と scene は必須です' });
  }

  const sql = `
    INSERT INTO quest_history (user_id, spot_title, scene, status, photo_url)
    VALUES (?, ?, ?, ?, ?)
  `;
  pool.query(sql, [user_id, spot_title, scene, status, photo_url], (err, r) => {
    if (err) {
      console.error('quest_history add error:', err);
      return res.status(500).json({ error: '履歴の追加に失敗しました' });
    }
    return res.json({ id: r.insertId, message: '履歴を追加しました' });
  });
});

module.exports = router;
