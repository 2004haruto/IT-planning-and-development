require('dotenv').config(); // ← 環境変数を最初に読み込む

const express = require('express');
const bodyParser = require('body-parser');
const moviesRoute = require('./routes/movies'); // TMDb検索ルート
const questGenerator = require('./routes/questGenerator');
const rootApp = require('./routes/root');


const app = express();
const PORT = process.env.PORT || 3000;

app.use('/api/movies', moviesRoute); // /api/movies/search?query=... で利用可能
app.use(bodyParser.json({ limit: '20mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '20mb' }));
app.use('/', rootApp);

const pool = require('./db');


// DB接続リトライ機能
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

// サーバー起動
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

// 簡易チェック用ルート
app.get('/', (req, res) => {
  pool.query('SELECT NOW() AS time', (err, result) => {
    if (err) {
      console.error('DBクエリエラー:', err);
      return res.status(500).send('DBエラー');
    }
    res.send(`DB time: ${result[0].time}`);
  });
});

// ユーザー登録
app.post('/users', (req, res) => {
  const { nickname, email, password, iconBase64, genre, stamp = 0 } = req.body;
  // Base64 → Buffer（BLOB用）
  const iconBuffer = iconBase64 ? Buffer.from(iconBase64, 'base64') : null;

  const sql = `
    INSERT INTO user (nickname, icon, genre, stamp, email, password)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  pool.query(sql, [nickname, iconBuffer, genre, stamp, email, password], (err, result) => {
    if (err) {
      console.error('ユーザー登録エラー:', err);
      return res.status(500).json({ error: '登録に失敗しました' });
    }

    res.status(201).json({ message: 'ユーザー登録成功', user_id: result.insertId });
  });
});

// ユーザー一覧取得
app.get('/users', (req, res) => {
  pool.query('SELECT * FROM user', (err, results) => {
    if (err) {
      console.error('ユーザー取得エラー:', err);
      return res.status(500).send('ユーザー取得に失敗しました');
    }
    res.json(results);
  });
});

// ユーザー情報の更新
app.patch('/users/:user_id', (req, res) => {
  const user_id = req.params.user_id;
  const { nickname, email, genre, iconBase64 } = req.body;

  if (!nickname && !email && !genre && !iconBase64) {
    return res.status(400).json({ error: '更新内容がありません' });
  }

  const fields = [];
  const values = [];

  if (nickname) {
    fields.push('nickname = ?');
    values.push(nickname);
  }
  if (email) {
    fields.push('email = ?');
    values.push(email);
  }
  if (genre) {
    fields.push('genre = ?');
    values.push(genre);
  }
  if (iconBase64 !== undefined) {
    fields.push('icon = ?');
    // ここでBuffer化して入れる
    values.push(iconBase64 ? Buffer.from(iconBase64, 'base64') : null);
  }

  values.push(user_id);

  const sql = `UPDATE user SET ${fields.join(', ')} WHERE user_id = ?`;

  pool.query(sql, values, (err, result) => {
    if (err) {
      console.error('ユーザー更新エラー:', err);
      return res.status(500).json({ error: '更新に失敗しました' });
    }

    res.json({ message: 'ユーザー情報を更新しました' });
  });
});

app.delete('/users/:user_id', (req, res) => {
  const user_id = req.params.user_id;

  const sql = 'DELETE FROM user WHERE user_id = ?';
  pool.query(sql, [user_id], (err, result) => {
    if (err) {
      console.error('アカウント削除エラー:', err);
      return res.status(500).json({ error: '削除に失敗しました' });
    }

    res.json({ message: 'アカウントを削除しました' });
  });
});



// ログイン処理
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'emailとpasswordは必須です' });
  }

  const sql = 'SELECT * FROM user WHERE email = ? AND password = ?';
  pool.query(sql, [email, password], (err, results) => {
    if (err) {
      console.error('ログイン処理中にエラー:', err);
      return res.status(500).json({ error: 'サーバーエラー' });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: 'メールアドレスまたはパスワードが正しくありません' });
    }

    const user = results[0];
    // ここでiconがBufferの場合はbase64にする
    const iconBase64 = user.icon ? Buffer.from(user.icon).toString('base64') : null;
    res.json({
      message: 'ログイン成功',
      user: {
        user_id: user.user_id,
        nickname: user.nickname,
        email: user.email,
        icon: iconBase64, 
        genre: user.genre,
        stamp: user.stamp
      }
    });
  });
});

app.post('/api/saveSpot', (req, res) => {
  const { user_id, title, poster_path, release_date } = req.body;

  if (!user_id || !title || typeof title !== 'object') {
    return res.status(400).json({ error: 'user_idとtitle（romaji等）は必須です' });
  }

  const { romaji, english, native } = title;
  console.log('💡 保存前 title の中身:', title);

  // ① テーブルに必要なカラムが存在しているか要確認（romaji, english, native）

  // ② 不正な release_date を null に変換
  let validDate = null;
  if (
    release_date &&
    /^\d{4}-\d{2}-\d{2}$/.test(release_date) &&
    !isNaN(Date.parse(release_date))
  ) {
    validDate = release_date;
  }

  // ③ 既存データがあるかチェック
  const checkSql = `
  SELECT creations_id FROM creations
  WHERE romaji <=> ? AND english <=> ? AND native <=> ?
  LIMIT 1
  `;

  pool.query(checkSql, [romaji, english, native], (err, rows) => {
    if (err) {
      console.error('チェックエラー:', err);
      return res.status(500).json({ error: 'DBエラー（チェック）' });
    }

    // 既に存在する場合
    if (rows.length > 0) {
      return res.json({ message: '既に存在します', creations_id: rows[0].creations_id });
    }

    // ④ 新規挿入処理
const insertSql = `
  INSERT INTO creations (title, romaji, english, native, poster_path, release_date)
  VALUES (?, ?, ?, ?, ?, ?)
`;
pool.query(
  insertSql,
  [romaji, romaji, english, native, poster_path, validDate],
  (err, result) => {
    if (err) {
      console.error('保存エラー:', err);
      return res.status(500).json({ error: '保存に失敗しました' });
    }
    res.json({ message: '保存成功', creations_id: result.insertId });
  }
);
  });
});


// 作品のお気に入り登録
app.post('/favorites', (req, res) => {
  const { user_id, creations_id } = req.body;
  if (!user_id || !creations_id) {
    return res.status(400).json({ error: 'user_idとcreations_idは必須です' });
  }

  const sql = `
    INSERT INTO favorite_creations (user_id, creations_id)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE user_id = user_id
  `;

  pool.query(sql, [user_id, creations_id], (err, result) => {
    if (err) {
      console.error('お気に入り登録エラー:', err);
      return res.status(500).json({ error: 'お気に入り登録に失敗しました' });
    }
    res.json({ message: 'お気に入り登録完了' });
  });
});

// 作品のお気に入り解除（POST に変更）
app.post('/favorites/remove', (req, res) => {
  const { user_id, creations_id } = req.body;
  if (!user_id || !creations_id) {
    return res.status(400).json({ error: 'user_idとcreations_idは必須です' });
  }

  const sql = `DELETE FROM favorite_creations WHERE user_id = ? AND creations_id = ?`;
  pool.query(sql, [user_id, creations_id], (err, result) => {
    if (err) {
      console.error('お気に入り解除エラー:', err);
      return res.status(500).json({ error: 'お気に入り解除に失敗しました' });
    }
    res.json({ message: 'お気に入りを解除しました' });
  });
});

// 特定ユーザーのお気に入り一覧取得
app.get('/favorites/:user_id', (req, res) => {
  const user_id = req.params.user_id;

  const sql = `
    SELECT c.*
    FROM favorite_creations f
    JOIN creations c ON f.creations_id = c.creations_id
    WHERE f.user_id = ?
  `;

  pool.query(sql, [user_id], (err, results) => {
    if (err) {
      console.error('お気に入り取得エラー:', err);
      return res.status(500).json({ error: 'お気に入り取得に失敗しました' });
    }
    res.json(results);
  });
});

// 特定作品がお気に入りかどうか確認する
app.post('/api/check_favorite', (req, res) => {
  const { user_id, creations_id } = req.body;

  if (!user_id || !creations_id) {
    return res.status(400).json({ error: 'user_idとcreations_idは必須です' });
  }

  const sql = `
    SELECT 1 FROM favorite_creations
    WHERE user_id = ? AND creations_id = ?
    LIMIT 1
  `;

  pool.query(sql, [user_id, creations_id], (err, results) => {
    if (err) {
      console.error('お気に入り確認エラー:', err);
      return res.status(500).json({ error: '確認に失敗しました' });
    }

    res.json({ isFavorite: results.length > 0 });
  });
});

// 🔽 追加
const specialSpotRoutes = require('./routes/specialSpots');
app.use('/special_spots', specialSpotRoutes);


const spotsRoute = require('./routes/spot');
app.use('/', spotsRoute);

// app.js または server.js
const placesRoutes = require("./routes/places");
app.use("/places", placesRoutes);


const questRoutes = require("./routes/quest");
app.use("/quest", questRoutes);

const translateRoute = require('./routes/translate');
app.use('/translate', translateRoute);

// server.js
const spotSuggestionsRoute = require('./routes/spotSuggestions');
app.use('/spot_suggestions', spotSuggestionsRoute);

const questHistoryRoutes = require('./routes/questHistory');
app.use('/questHistory', questHistoryRoutes);

// みんなの系
const communityRoutes = require('./routes/community');
app.use('/community', communityRoutes);