// routes/reviews.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// spot_idから口コミを取得
router.get('/:spot_id', (req, res) => {
  const { spot_id } = req.params;

  const sql = `
    SELECT u.nickname AS username, p.score, p.content
    FROM post p
    JOIN user u ON p.user_id = u.user_id
    WHERE p.spot_id = ?
  `;

  pool.query(sql, [spot_id], (err, results) => {
    if (err) {
      console.error("口コミ取得エラー:", err);
      return res.status(500).json({ error: "口コミ取得に失敗しました" });
    }
    res.json(results);
  });
});

module.exports = router;
