const pool = require('./db');
const mysql = require('mysql2/promise');

// 口コミ登録（INSERT）
async function addPost(user_id, spot_id, content, score) {
  const sql = 'INSERT INTO post (user_id, spot_id, content, score) VALUES (?, ?, ?, ?)';
  const [result] = await pool.execute(sql, [user_id, spot_id, content, score]);
  return result.insertId; // 登録されたcontent_id
}

// 口コミ一覧取得（SELECT）
async function getPostsBySpot(spot_id) {
  const sql = 'SELECT * FROM post WHERE spot_id = ? ORDER BY content_id DESC';
  const [rows] = await pool.execute(sql, [spot_id]);
  return rows;
}

module.exports = {
  addPost,
  getPostsBySpot
};




// //テスト用
// (async () => {
//   // 口コミを新規登録
//   const content_id = await addPost(1, 1, "最高の場所だった！", 5);
//   const content_id2 = await addPost(1, 1, "変った場所です", 2);
//   console.log("登録したcontent_id:", content_id);

//   // 口コミを取得
//   const posts = await getPostsBySpot(1);
//   console.log("口コミ一覧:", posts);
// })();
