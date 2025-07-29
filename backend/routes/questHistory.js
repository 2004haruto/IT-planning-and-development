const express = require('express');
const router = express.Router();
const pool = require('../db');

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

module.exports = router;
