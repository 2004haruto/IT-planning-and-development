const pool = require('../db');
const path = require('path');
const fs = require('fs');

/**
 * 投稿追加
 */
function addPost(user_id, spot_id, creations_id, content, score, imageUrls = [], files = [], callback = () => {}) {
  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    conn.beginTransaction((err) => {
      if (err) {
        conn.release();
        return callback(err);
      }

      const sql = `
        INSERT INTO post (user_id, spot_id, creations_id, content, score)
        VALUES (?, ?, ?, ?, ?)
      `;
      const values = [user_id, spot_id, creations_id, content, score];

      conn.query(sql, values, (err, result) => {
        if (err) {
          return conn.rollback(() => {
            conn.release();
            callback(err);
          });
        }

        const content_id = result.insertId;

        // 画像URLの登録処理
        const insertImageUrls = (done) => {
          if (!imageUrls.length) return done();
          let i = 0;
          (function next() {
            if (i >= imageUrls.length) return done();
            conn.query(
              'INSERT INTO post_image (content_id, image_url) VALUES (?, ?)',
              [content_id, imageUrls[i]],
              (err) => {
                if (err) return done(err);
                i++;
                next();
              }
            );
          })();
        };

        // アップロードファイルの登録処理
        const insertFiles = (done) => {
          if (!files.length) return done();
          let i = 0;
          (function next() {
            if (i >= files.length) return done();
            const image_url = '/uploads/' + path.basename(files[i].path);
            conn.query(
              'INSERT INTO post_image (content_id, image_url) VALUES (?, ?)',
              [content_id, image_url],
              (err) => {
                if (err) return done(err);
                i++;
                next();
              }
            );
          })();
        };

        // 画像保存 → ファイル保存 → コミット
        insertImageUrls((err) => {
          if (err) {
            return conn.rollback(() => {
              conn.release();
              callback(err);
            });
          }

          insertFiles((err) => {
            if (err) {
              return conn.rollback(() => {
                conn.release();
                callback(err);
              });
            }

            conn.commit((err) => {
              if (err) {
                return conn.rollback(() => {
                  conn.release();
                  callback(err);
                });
              }

              conn.release();
              callback(null, content_id);
            });
          });
        });
      });
    });
  });
}

/**
 * spot_idごとの投稿＋画像一覧取得
 */
function getPostsBySpot(spot_id, callback = () => {}) {
  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    conn.query(
      'SELECT * FROM post WHERE spot_id = ? ORDER BY content_id DESC',
      [spot_id],
      (err, posts) => {
        if (err) {
          conn.release();
          return callback(err);
        }
        if (!posts || posts.length === 0) {
          conn.release();
          return callback(null, []);
        }

        const contentIds = posts.map(p => p.content_id);
        conn.query(
          `SELECT * FROM post_image WHERE content_id IN (?) ORDER BY image_id`,
          [contentIds],
          (err, images) => {
            conn.release();
            if (err) return callback(err);

            const result = posts.map(post => ({
              ...post,
              images: images
                .filter(img => img.content_id === post.content_id)
                .map(img => ({
                  image_id: img.image_id,
                  image_url: img.image_url,
                  uploaded_at: img.uploaded_at,
                })),
            }));

            callback(null, result);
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
