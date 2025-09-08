-- 使用するデータベースを選択
USE toriaezu_db;

-- 外部キー制約を一時的に無効化（依存関係無視で削除可能に）
SET FOREIGN_KEY_CHECKS = 0;

-- テーブルを削除（依存の深い順）
DROP TABLE IF EXISTS post_image;
DROP TABLE IF EXISTS post;
DROP TABLE IF EXISTS history;
DROP TABLE IF EXISTS spot;
DROP TABLE IF EXISTS creations;
DROP TABLE IF EXISTS login_sessions;
DROP TABLE IF EXISTS user;
DROP TABLE IF EXISTS saved_movies; 
DROP TABLE IF EXISTS favorite_creations;
DROP TABLE IF EXISTS quest_history;

-- 外部キー制約を再度有効化
SET FOREIGN_KEY_CHECKS = 1;

-- ↓ ここからテーブルの作成（そのまま貼り付けてOK）

-- ユーザー情報
CREATE TABLE user (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    nickname VARCHAR(50) NOT NULL,
    icon LONGBLOB,
    genre VARCHAR(50),
    stamp INT NOT NULL DEFAULT 0,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);


-- ログイン情報
CREATE TABLE login_sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    login_time DATETIME NOT NULL,
    expire_time DATETIME NOT NULL,
    CONSTRAINT fk_login_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES user(user_id)
        ON DELETE CASCADE
);

-- 作品 追加
CREATE TABLE creations (
  creations_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  poster_path TEXT,
  release_date DATE,
  genre VARCHAR(255),
  year VARCHAR(255),
  romaji VARCHAR(255),
  english VARCHAR(255),
  native VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE saved_movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  release_date DATE,
  poster_path TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(user_id)
) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- スポット
CREATE TABLE spot (
    spot_id INT AUTO_INCREMENT PRIMARY KEY,
    creations_id INT NOT NULL,
    name VARCHAR(50) NOT NULL,
    domicile VARCHAR(50) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    scene VARCHAR(100) NOT NULL,
    CONSTRAINT fk_spot_creations
        FOREIGN KEY (creations_id)
        REFERENCES creations(creations_id)
        ON DELETE CASCADE
);

-- 巡礼履歴
CREATE TABLE history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    creations_id INT NOT NULL,
    spot_id INT NOT NULL,
    CONSTRAINT fk_history_user
        FOREIGN KEY (user_id)
        REFERENCES user(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_history_creations
        FOREIGN KEY (creations_id)
        REFERENCES creations(creations_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_history_spot
        FOREIGN KEY (spot_id)
        REFERENCES spot(spot_id)
        ON DELETE CASCADE
);

-- 投稿データ
CREATE TABLE post (
    content_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    spot_id INT NULL,
    content VARCHAR(200) NOT NULL,
    title   VARCHAR(255) NOT NULL,  
    score INT NOT NULL,
    CONSTRAINT fk_post_user
        FOREIGN KEY (user_id)
        REFERENCES user(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_post_spot
        FOREIGN KEY (spot_id)
        REFERENCES spot(spot_id)
        ON DELETE CASCADE
);


CREATE TABLE post_image (
    image_id INT AUTO_INCREMENT PRIMARY KEY,
    content_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_post_image_post
        FOREIGN KEY (content_id)
        REFERENCES post(content_id)
        ON DELETE CASCADE
);

-- 作品お気に入り管理 追加
CREATE TABLE favorite_creations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    creations_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_favorite (user_id, creations_id),
    CONSTRAINT fk_fav_user
        FOREIGN KEY (user_id)
        REFERENCES user(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_fav_creations
        FOREIGN KEY (creations_id)
        REFERENCES creations(creations_id)
        ON DELETE CASCADE
);

-- クエストの履歴
CREATE TABLE quest_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  spot_title VARCHAR(255),
  scene TEXT,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('started', 'submitted', 'completed') DEFAULT 'started',
  photo_url TEXT, -- 提出時に写真URLを入れる場合
  -- 他に必要な項目があれば追加
  INDEX(user_id),
  INDEX(started_at)
);

-- CREATE TABLE creations (
--   creations_id INT AUTO_INCREMENT PRIMARY KEY,
--   romaji VARCHAR(255),
--   english VARCHAR(255),  
--   native VARCHAR(255),
--   poster_path TEXT,
--   release_date DATE,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- ALTER TABLE creations
--   ADD COLUMN romaji VARCHAR(255),
--   ADD COLUMN english VARCHAR(255),
--   ADD COLUMN native VARCHAR(255);

-- 作品（みんなの登録）
CREATE TABLE IF NOT EXISTS community_creations (
  community_creation_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,                                -- 投稿者（未ログイン許容ならNULL）
  title VARCHAR(255) NOT NULL,                     -- 作品タイトル
  poster_url TEXT NULL,                            -- 画像URL
  release_date DATE NULL,                          -- 公開日
  description TEXT NULL,                           -- 概要
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cc_title_release (title, release_date),
  INDEX idx_cc_user (user_id),
  INDEX idx_cc_title (title),
  INDEX idx_cc_created (created_at),
  CONSTRAINT fk_cc_user
    FOREIGN KEY (user_id) REFERENCES user(user_id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 聖地（みんなの聖地）
CREATE TABLE IF NOT EXISTS community_spots (
  community_spot_id INT AUTO_INCREMENT PRIMARY KEY,
  community_creation_id INT NOT NULL,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  domicile VARCHAR(100) NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,                 -- 例: 35.681236
  longitude DECIMAL(10,7) NOT NULL,                -- 例: 139.767125
  scene TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_cs_ccid (community_creation_id),
  INDEX idx_cs_user (user_id),
  KEY idx_cs_geo (latitude, longitude),
  CONSTRAINT fk_cs_cc
    FOREIGN KEY (community_creation_id) REFERENCES community_creations(community_creation_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_cs_user
    FOREIGN KEY (user_id) REFERENCES user(user_id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
