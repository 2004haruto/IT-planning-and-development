require('dotenv').config();
const mysql = require('mysql2');

cconst pool = mysql.createPool({
  host: 'my-mysql',
  user: 'toriaezu',
  password: 'toriaezu',
  database: 'toriaezu_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});
module.exports = pool;
