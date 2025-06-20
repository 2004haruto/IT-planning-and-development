// history.js
const pool = require('../db'); // 例: db.jsでpoolをエクスポートしている場合

// 巡礼履歴 登録
async function addHistory(user_id, creations_id, spot_id) {
  const sql = 'INSERT INTO history (user_id, creations_id, spot_id) VALUES (?, ?, ?)';
  const [result] = await pool.execute(sql, [user_id, creations_id, spot_id]);
  return result.insertId;
}

// 巡礼履歴 取得（ユーザー別）
async function getHistoryByUser(user_id) {
  const sql = 'SELECT * FROM history WHERE user_id = ?';
  const [rows] = await pool.execute(sql, [user_id]);
  return rows;
}

module.exports = {
  addHistory,
  getHistoryByUser
};
