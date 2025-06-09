const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'mysql',           // ←ここを「mysql」に！（docker-composeのサービス名！）
  port: 3306,              // ←コンテナ間通信ならMySQLのデフォルト3306！
  user: 'toriaezu',
  password: 'toriaezu',
  database: 'toriaezu_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
