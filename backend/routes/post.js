const pool = require('../db');
const path = require('path');
const fs = require('fs');

async function addPost(user_id, spot_id, content, score, imageUrls = [], files = []) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 投稿本体
    const [result] = await conn.execute(
      'INSERT INTO post (user_id, spot_id, content, score) VALUES (?, ?, ?, ?)',
      [user_id, spot_id, content, score]
    );
    const content_id = result.insertId;

    // 画像URL（外部/すでにURL指定されているもの）
    for (const image_url of imageUrls) {
      await conn.execute(
        'INSERT INTO post_image (content_id, image_url) VALUES (?, ?)',
        [content_id, image_url]
      );
    }

    // アップロードされたファイルを保存し、そのパスをDB登録
    for (const file of files) {
      // ここではファイルはすでに「uploads/」に保存されている（multerによる）
      // 必要ならここでリネーム・移動処理も可
      const image_url = '/uploads/' + path.basename(file.path);
      await conn.execute(
        'INSERT INTO post_image (content_id, image_url) VALUES (?, ?)',
        [content_id, image_url]
      );
    }

    await conn.commit();
    return content_id;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

// spot_idごとに投稿＋画像一覧取得
async function getPostsBySpot(spot_id) {
  // 投稿一覧取得
  const [posts] = await pool.query(
    'SELECT * FROM post WHERE spot_id = ? ORDER BY content_id DESC',
    [spot_id]
  );
  if (posts.length === 0) return [];

  // 投稿ID一覧
  const contentIds = posts.map(p => p.content_id);

  // 画像まとめて取得
  let images = [];
  if (contentIds.length > 0) {
    // 複数IDでIN句（?に[ids]でOK：mysql2は配列を自動展開）
    const [rows] = await pool.query(
      `SELECT * FROM post_image WHERE content_id IN (?) ORDER BY image_id`,
      [contentIds]
    );
    images = rows;
  }

  // 投稿ごとにimages配列を付与
  return posts.map(post => ({
    ...post,
    images: images
      .filter(img => img.content_id === post.content_id)
      .map(img => ({
        image_id: img.image_id,
        image_url: img.image_url,
        uploaded_at: img.uploaded_at
      }))
  }));
}

module.exports = {
  addPost,
  getPostsBySpot
};
