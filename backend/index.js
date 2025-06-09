const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser'); // ← 追加！

const app = express();
const PORT = 3000;

app.use(bodyParser.json()); // ← JSONボディを扱えるようにする

const pool = mysql.createPool({
  host: 'my-mysql',
  user: 'toriaezu',
  password: 'toriaezu',
  database: 'toriaezu_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// DB接続をリトライする関数
const waitForDB = (retries = 10, delay = 2000) => {
  return new Promise((resolve, reject) => {
    const attempt = () => {
      pool.getConnection((err, conn) => {
        if (err) {
          if (retries <= 0) return reject(err);
          console.log(`❌ DB接続失敗。リトライ中... (${retries})`);
          setTimeout(() => attempt(--retries), delay);
        } else {
          console.log('✅ データベース接続成功 🎉');
          conn.release();
          resolve();
        }
      });
    };
    attempt();
  });
};

waitForDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Node.js app running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ 最終的にDBに接続できませんでした:', err);
    process.exit(1);
  });

// ルートエンドポイント
app.get('/', (req, res) => {
  pool.query('SELECT NOW() AS time', (err, result) => {
    if (err) {
      console.error('DBクエリエラー:', err);
      return res.status(500).send('DBエラー');
    }
    res.send(`DB time: ${result[0].time}`);
  });
});


// POST /users → ユーザー登録
app.post('/users', (req, res) => {
  const { nickname, icon, genre, stamp = 0, email, password } = req.body;

  if (!nickname || !email || !password) {
    return res.status(400).json({ error: 'nicknameとemailとpasswordは必須です' });
  }

  const sql = `
    INSERT INTO user (nickname, icon, genre, stamp, email, password)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  pool.query(sql, [nickname, icon, genre, stamp, email, password], (err, result) => {
    if (err) {
      console.error('ユーザー登録エラー:', err);
      return res.status(500).json({ error: '登録に失敗しました' });
    }

    res.status(201).json({
      message: 'ユーザー登録成功',
      user_id: result.insertId
    });
  });
});

// ユーザー一覧取得API
app.get('/users', (req, res) => {
  pool.query('SELECT * FROM user', (err, results) => {
    if (err) {
      console.error('ユーザー取得エラー:', err);
      return res.status(500).send('ユーザー取得に失敗しました');
    }
    res.json(results);
  });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  // バリデーション
  if (!email || !password) {
    return res.status(400).json({ error: 'emailとpasswordは必須です' });
  }

  // DBクエリでユーザーを検索
  const sql = 'SELECT * FROM user WHERE email = ? AND password = ?';
  pool.query(sql, [email, password], (err, results) => {
    if (err) {
      console.error('ログイン処理中にエラー:', err);
      return res.status(500).json({ error: 'サーバーエラー' });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: 'メールアドレスまたはパスワードが正しくありません' });
    }

    // ログイン成功 → ユーザー情報を返す
    const user = results[0];
    res.json({
      message: 'ログイン成功',
      user: {
        user_id: user.user_id,
        nickname: user.nickname,
        email: user.email,
        icon: user.icon,
        genre: user.genre,
        stamp: user.stamp
      }
    });
  });
});