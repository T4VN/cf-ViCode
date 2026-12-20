-- CF-ViCode Baseline D1 Schema
-- Apply locally: npm run db:migrate:local
-- Apply remote:  npm run db:migrate:remote

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  privacy_consented_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Example optional tables (uncomment and adapt per feature; always index email/slug/user_id):
-- CREATE TABLE IF NOT EXISTS sessions (
--   id TEXT PRIMARY KEY,
--   user_id TEXT NOT NULL,
--   expires_at TEXT NOT NULL,
--   created_at TEXT NOT NULL DEFAULT (datetime('now'))
-- );
-- CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
--
-- CREATE TABLE IF NOT EXISTS posts (
--   id TEXT PRIMARY KEY,
--   user_id TEXT NOT NULL,
--   slug TEXT NOT NULL,
--   title TEXT NOT NULL,
--   content TEXT NOT NULL,
--   published_at TEXT,
--   created_at TEXT NOT NULL DEFAULT (datetime('now'))
-- );
-- CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
-- CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
