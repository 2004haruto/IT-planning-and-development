const pool = require('./db');
const path = require('path');

function addPost(user_id, spot_id, content, score, imageUrls = [], files = [], latitude, longitude, callback) {
  // 写真必須チェック
  if (!files || !Array.isArray(files) || files.length === 0) {
    return callback(new Error('写真の投稿が必須です（photosフィールドに画像を添付して下さい）'));
  }
  // 緯度経度必須チェック
  if (
    typeof latitude === "undefined" ||
    typeof longitude === "undefined" ||
    latitude === null || longitude === null ||
    isNaN(parseFloat(latitude)) || isNaN(parseFloat(longitude))
  ) {
    return callback(new Error('現在地情報（latitude, longitude）は必須です'));
  }
  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);

  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    // 1. スポットの座標を取得
    conn.query('SELECT latitude, longitude FROM spot WHERE spot_id = ?', [spot_id], (err, spots) => {
      if (err) { conn.release(); return callback(err); }
      if (!spots || spots.length === 0) { conn.release(); return callback(new Error('スポットが存在しません')); }
      const spot = spots[0];
      const spotLat = parseFloat(spot.latitude);
      const spotLon = parseFloat(spot.longitude);

      // 2. 距離計算（ハーサイン式）
      const R = 6378137;
      const toRad = d => d * Math.PI / 180;
      const dLat = toRad(lat - spotLat);
      const dLon = toRad(lon - spotLon);
      const a = Math.sin(dLat / 2) ** 2 +
                Math.cos(toRad(spotLat)) * Math.cos(toRad(lat)) *
                Math.sin(dLon / 2) ** 2;
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;
      if (distance > 1000) { conn.release(); return callback(new Error('現地（1km圏内）以外からの投稿は禁止されています')); }

      // 3. トランザクション開始
      conn.beginTransaction(err => {
        if (err) { conn.release(); return callback(err); }

        // 4. 投稿本体
        conn.query(
          'INSERT INTO post (user_id, spot_id, content, score) VALUES (?, ?, ?, ?)',
          [user_id, spot_id, content, score],
          (err, result) => {
            if (err) {
              return conn.rollback(() => { conn.release(); callback(err); });
            }
            const content_id = result.insertId;

            // 5. 画像登録
            const doRegisterImageUrls = (done) => {
              if (!imageUrls || imageUrls.length === 0) return done();
              let completed = 0, errored = false;
              imageUrls.forEach(image_url => {
                conn.query(
                  'INSERT INTO post_image (content_id, image_url) VALUES (?, ?)',
                  [content_id, image_url],
                  (err) => {
                    if (errored) return;
                    if (err) { errored = true; return done(err); }
                    completed++;
                    if (completed === imageUrls.length) done();
                  }
                );
              });
            };

            const doRegisterUploadedFiles = (done) => {
              if (!files || files.length === 0) return done();
              let completed = 0, errored = false;
              files.forEach(file => {
                const image_url = '/uploads/' + path.basename(file.path);
                conn.query(
                  'INSERT INTO post_image (content_id, image_url) VALUES (?, ?)',
                  [content_id, image_url],
                  (err) => {
                    if (errored) return;
                    if (err) { errored = true; return done(err); }
                    completed++;
                    if (completed === files.length) done();
                  }
                );
              });
            };

            // 画像URL→ファイルの順で登録
            doRegisterImageUrls(err => {
              if (err) return conn.rollback(() => { conn.release(); callback(err); });
              doRegisterUploadedFiles(err => {
                if (err) return conn.rollback(() => { conn.release(); callback(err); });
                conn.commit(err => {
                  if (err) {
                    return conn.rollback(() => { conn.release(); callback(err); });
                  }
                  conn.release();
                  callback(null, content_id);
                });
              });
            });
          }
        );
      });
    });
  });
}

function getPostsBySpot(spot_id, callback) {
  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    conn.query(
      'SELECT * FROM post WHERE spot_id = ? ORDER BY content_id DESC',
      [spot_id],
      (err, posts) => {
        if (err) { conn.release(); return callback(err); }
        if (!posts || posts.length === 0) { conn.release(); return callback(null, []); }
        const contentIds = posts.map(p => p.content_id);

        conn.query(
          `SELECT * FROM post_image WHERE content_id IN (?) ORDER BY image_id`,
          [contentIds],
          (err, images) => {
            conn.release();
            if (err) return callback(err);

            const postsWithImages = posts.map(post => ({
              ...post,
              images: (images || [])
                .filter(img => img.content_id === post.content_id)
                .map(img => ({
                  image_id: img.image_id,
                  image_url: img.image_url,
                  uploaded_at: img.uploaded_at
                }))
            }));
            callback(null, postsWithImages);
          }
        );
      }
    );
  });
}

module.exports = {
  addPost,
  getPostsBySpot
};
