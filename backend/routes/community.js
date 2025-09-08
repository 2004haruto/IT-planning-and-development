// routes/community.js
require('dotenv').config();
const express = require('express');
const router = express.Router();
const pool = require('../db');

// ----------------------------- helpers -----------------------------
function numOrNull(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function isFiniteNumber(v) {
  const n = Number(v);
  return Number.isFinite(n);
}

/**
 * タイトル（必要なら公開日も）で community_creations を検索。
 * なければ新規作成して ID を返す。
 * ※ 既存 unique(title, release_date) を尊重。テーブル/列追加なし。
 */
async function findOrCreateCommunityCreationByTitle({ title, release_date = null, poster_url = null, description = null, user_id = null }) {
  if (!title) throw new Error('title is required');

  // 1) 厳密一致（release_date 指定時は両方一致）
  const where = ['title = ?'];
  const params = [title];
  if (release_date) {
    where.push('release_date = ?');
    params.push(release_date);
  }
  const sqlSel = `
    SELECT community_creation_id
    FROM community_creations
    WHERE ${where.join(' AND ')}
    LIMIT 1
  `;
  const existingId = await new Promise((resolve, reject) => {
    pool.query(sqlSel, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows?.[0]?.community_creation_id || null);
    });
  });
  if (existingId) return existingId;

  // 2) release_date 未指定なら、同タイトルが既にあればそれを流用して重複生成を抑制
  if (!release_date) {
    const sqlAny = `
      SELECT community_creation_id
      FROM community_creations
      WHERE title = ?
      ORDER BY created_at ASC
      LIMIT 1
    `;
    const anyId = await new Promise((resolve, reject) => {
      pool.query(sqlAny, [title], (err, rows) => {
        if (err) return reject(err);
        resolve(rows?.[0]?.community_creation_id || null);
      });
    });
    if (anyId) return anyId;
  }

  // 3) 新規作成
  const sqlIns = `
    INSERT INTO community_creations (user_id, title, poster_url, release_date, description)
    VALUES (?, ?, ?, ?, ?)
  `;
  const newId = await new Promise((resolve, reject) => {
    pool.query(sqlIns, [user_id, title, poster_url, release_date || null, description], (err, r) => {
      if (err) return reject(err);
      resolve(r.insertId);
    });
  });
  return newId;
}

// -------------------- creations: 作品（みんなの登録） --------------------

/**
 * POST /community/creations
 * body: { user_id?, title, poster_url?, release_date?, description? }
 */
router.post('/creations', (req, res) => {
  const { user_id = null, title, poster_url = null, release_date = null, description = null } = req.body || {};
  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: 'title は必須です' });
  }

  const sql = `
    INSERT INTO community_creations (user_id, title, poster_url, release_date, description)
    VALUES (?, ?, ?, ?, ?)
  `;
  pool.query(sql, [user_id, title, poster_url, release_date || null, description], (err, r) => {
    if (err) {
      console.error('insert community_creations error:', err);
      return res.status(500).json({ error: 'コミュニティ作品の登録に失敗しました' });
    }
    const id = r.insertId;
    pool.query(`SELECT * FROM community_creations WHERE community_creation_id = ? LIMIT 1`, [id], (e2, rows) => {
      if (e2) return res.status(500).json({ error: '登録後の取得に失敗しました' });
      res.json(rows[0]);
    });
  });
});

/**
 * GET /community/creations/search?query=xxx
 */
router.get('/creations/search', (req, res) => {
  const q = (req.query.query || '').trim();
  if (!q) return res.json([]);
  const like = `%${q}%`;
  const sql = `
    SELECT community_creation_id, user_id, title, poster_url, release_date, description, created_at
    FROM community_creations
    WHERE title LIKE ? OR description LIKE ?
    ORDER BY created_at DESC
    LIMIT 100
  `;
  pool.query(sql, [like, like], (err, rows) => {
    if (err) {
      console.error('search community_creations error:', err);
      return res.status(500).json({ error: '検索に失敗しました' });
    }
    res.json(rows);
  });
});

/**
 * GET /community/creations/:id
 */
router.get('/creations/:id', (req, res) => {
  const id = numOrNull(req.params.id);
  if (!id) return res.status(400).json({ error: 'id が不正です' });
  pool.query(`SELECT * FROM community_creations WHERE community_creation_id = ? LIMIT 1`, [id], (err, rows) => {
    if (err) return res.status(500).json({ error: '取得に失敗しました' });
    if (rows.length === 0) return res.status(404).json({ error: '見つかりませんでした' });
    res.json(rows[0]);
  });
});

// -------------------- spots: 聖地（みんなの聖地） ------------------------

/**
 * POST /community/spots
 * body: { community_creation_id, user_id?, name, domicile, latitude, longitude, scene }
 * → ID で紐付ける標準登録（コミュニティ作品）
 */
router.post('/spots', (req, res) => {
  const ccid = numOrNull(req.body.community_creation_id);
  const { user_id = null, name, domicile, scene } = req.body || {};
  const lat = Number(req.body.latitude);
  const lng = Number(req.body.longitude);

  if (!ccid || !name || !domicile || !scene || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ error: '必須項目（community_creation_id/name/domicile/scene/lat/lng）が不足しています' });
  }

  const sql = `
    INSERT INTO community_spots (community_creation_id, user_id, name, domicile, latitude, longitude, scene)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  pool.query(sql, [ccid, user_id, name, domicile, lat, lng, scene], (err, r) => {
    if (err) {
      console.error('insert community_spots error:', err);
      return res.status(500).json({ error: '聖地の登録に失敗しました' });
    }
    res.json({ community_spot_id: r.insertId, community_creation_id: ccid });
  });
});

/**
 * POST /community/spots/register_by_title
 * body: {
 *   title, release_date?, poster_url?, description?,   // 作品情報
 *   user_id?, name, domicile, latitude, longitude, scene
 * }
 * → 映画・アニメ（公式）など ID が無いケースで、タイトルで作品を特定して登録。
 * → 必要なら community_creations を新規作成してから community_spots へ INSERT。
 */
router.post('/spots/register_by_title', async (req, res) => {
  try {
    const {
      title,
      release_date = null,
      poster_url = null,
      description = null,
      user_id = null,
      name,
      domicile,
      latitude,
      longitude,
      scene
    } = req.body || {};

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!title || !name || !domicile || !scene || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ error: 'title/name/domicile/scene/latitude/longitude は必須です' });
    }

    const ccid = await findOrCreateCommunityCreationByTitle({ title, release_date, poster_url, description, user_id });

    const sql = `
      INSERT INTO community_spots (community_creation_id, user_id, name, domicile, latitude, longitude, scene)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    pool.query(sql, [ccid, user_id, name, domicile, lat, lng, scene], (err, r) => {
      if (err) {
        console.error('insert community_spots(by_title) error:', err);
        return res.status(500).json({ error: '聖地の登録に失敗しました' });
      }
      res.json({ community_spot_id: r.insertId, community_creation_id: ccid });
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'サーバエラー' });
  }
});

/**
 * GET /community/spots?community_creation_id=xxx
 * → ID指定で取得（コミュニティ作品）
 */
router.get('/spots', (req, res) => {
  const ccid = numOrNull(req.query.community_creation_id);
  if (!ccid) return res.status(400).json({ error: 'community_creation_id が必要です' });

  const sql = `
    SELECT community_spot_id, community_creation_id, user_id, name, domicile,
           latitude, longitude, scene, created_at
    FROM community_spots
    WHERE community_creation_id = ?
    ORDER BY community_spot_id DESC
  `;
  pool.query(sql, [ccid], (err, rows) => {
    if (err) {
      console.error('select community_spots error:', err);
      return res.status(500).json({ error: '取得に失敗しました' });
    }
    res.json(rows);
  });
});

/**
 * GET /community/spots/by_title?title=...&release_date=...&sort=...
 * → タイトル（＋任意の公開日）で作品を特定し、該当作品の聖地を取得。
 * → sort: latest|oldest|name_asc|name_desc|domicile（既定 latest）
 */
router.get('/spots/by_title', (req, res) => {
  const title = (req.query.title || '').trim();
  const release_date = (req.query.release_date || '').trim() || null;
  const sort = (req.query.sort || 'latest').trim().toLowerCase();

  if (!title) return res.json([]);

  // サニタイズ済み ORDER BY
  const SORT_SQL = {
    latest:  'cs.created_at DESC',
    oldest:  'cs.created_at ASC',
    name_asc:  'cs.name ASC, cs.community_spot_id DESC',
    name_desc: 'cs.name DESC, cs.community_spot_id DESC',
    domicile:  'cs.domicile ASC, cs.name ASC, cs.community_spot_id DESC',
  };
  const orderBy = SORT_SQL[sort] || SORT_SQL.latest;

  let where = 'cc.title = ?';
  const params = [title];
  if (release_date) {
    where += ' AND cc.release_date = ?';
    params.push(release_date);
  }

  const sql = `
    SELECT cs.community_spot_id, cs.community_creation_id, cs.user_id, cs.name, cs.domicile,
           cs.latitude, cs.longitude, cs.scene, cs.created_at
    FROM community_spots cs
    JOIN community_creations cc ON cs.community_creation_id = cc.community_creation_id
    WHERE ${where}
    ORDER BY ${orderBy}
  `;
  pool.query(sql, params, (err, rows) => {
    if (err) {
      console.error('select community_spots by title error:', err);
      return res.status(500).json({ error: '取得に失敗しました' });
    }
    res.json(rows);
  });
});

module.exports = router;
