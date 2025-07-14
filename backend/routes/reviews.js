// routes/reviews.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// creations_id から全口コミ（画像付き）を取得
router.get('/by_creations/:creations_id', (req, res) => {
  const { creations_id } = req.params;

  const sql = `
    SELECT 
      p.content_id, p.content, p.score, p.spot_id,
      u.nickname,
      pi.image_url,
      s.name AS spot_name,
      s.scene,
      s.domicile
    FROM spot s
    JOIN post p ON s.spot_id = p.spot_id
    JOIN user u ON p.user_id = u.user_id
    LEFT JOIN post_image pi ON p.content_id = pi.content_id
    WHERE s.creations_id = ?
    ORDER BY p.content_id DESC
  `;

  pool.query(sql, [creations_id], (err, results) => {
    if (err) {
      console.error("作品口コミ取得エラー:", err);
      return res.status(500).json({ error: "口コミ取得に失敗しました" });
    }

    // content_id ごとに口コミと画像をグループ化
    const grouped = {};
    results.forEach(row => {
      if (!grouped[row.content_id]) {
        grouped[row.content_id] = {
          content_id: row.content_id,
          content: row.content,
          score: row.score,
          spot_id: row.spot_id,
          spot_name: row.spot_name,
          scene: row.scene,
          domicile: row.domicile,
          nickname: row.nickname,
          images: [],
        };
      }
      if (row.image_url) {
        grouped[row.content_id].images.push(row.image_url);
      }
    });

    res.json(Object.values(grouped));
  });
});
module.exports = router;

