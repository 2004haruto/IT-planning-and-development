const pool = require('../db');
const path = require('path');
const fs = require('fs');

/**
 * 投稿追加
 */
function addPost(user_id, spot_id, title, content, score, imageUrls = [], files = [], callback) {
  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    conn.beginTransaction((err) => {
      if (err) {
        conn.release();
        return callback(err);
      }

      // ✅ title を含めた投稿本体のINSERT
      conn.query(
        'INSERT INTO post (user_id, spot_id, title, content, score) VALUES (?, ?, ?, ?, ?)',
        [user_id, spot_id, title, content, score],
        (err, result) => {
          if (err) {
            return conn.rollback(() => {
              conn.release();
              callback(err);
            });
          }
          const content_id = result.insertId;

          // 画像URLの登録
          const insertImageUrls = (done) => {
            if (!imageUrls || imageUrls.length === 0) return done();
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

          // ファイルの登録
          const insertFiles = (done) => {
            if (!files || files.length === 0) return done();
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

          // 両方完了後、stamp加算→コミット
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

              // ★ ここでスタンプ加算
              conn.query(
                'UPDATE user SET stamp = stamp + 1 WHERE user_id = ?',
                [user_id],
                (err2) => {
                  if (err2) {
                    return conn.rollback(() => {
                      conn.release();
                      callback(err2);
                    });
                  }
                  // コミット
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
                }
              );
            });
          });
        }
      );
    });
  });
}

function getPostsByTitle(title, callback) {
  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    conn.query(
      'SELECT * FROM post WHERE title = ? ORDER BY content_id DESC',
      [title],
      (err, posts) => {
        if (err) {
          conn.release();
          return callback(err);
        }
        if (!posts.length) {
          conn.release();
          return callback(null, []);
        }

        const contentIds = posts.map(p => p.content_id);
        conn.query(
          'SELECT * FROM post_image WHERE content_id IN (?) ORDER BY image_id',
          [contentIds],
          (err, images) => {
            conn.release();
            if (err) return callback(err);

            const result = posts.map(post => ({
              ...post,
              images: images.filter(img => img.content_id === post.content_id)
            }));
            callback(null, result);
          }
        );
      }
    );
  });
}

/**
 * spot_idごとの投稿＋画像一覧取得
 */
function getPostsBySpot(spot_id, callback) {
  pool.getConnection((err, conn) => {
    if (err) return callback(err);

    // 投稿一覧取得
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

        // 画像まとめて取得
        conn.query(
          `SELECT * FROM post_image WHERE content_id IN (?) ORDER BY image_id`,
          [contentIds],
          (err, images) => {
            conn.release();
            if (err) return callback(err);
            // 投稿ごとにimages配列を付与
            const result = posts.map(post => ({
              ...post,
              images: images
                .filter(img => img.content_id === post.content_id)
                .map(img => ({
                  image_id: img.image_id,
                  image_url: img.image_url,
                  uploaded_at: img.uploaded_at
                }))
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
  getPostsBySpot,
  getPostsByTitle
};
