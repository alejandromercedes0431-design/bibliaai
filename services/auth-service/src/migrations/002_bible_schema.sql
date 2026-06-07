-- ============================================================
-- BibliaAI — Bible Database Schema
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- función inmutable para búsqueda full-text
CREATE OR REPLACE FUNCTION immutable_unaccent(text)
RETURNS text AS $$
  SELECT unaccent($1);
$$ LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE;

-- ============================================================
-- TESTAMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS testaments (
  id    SMALLINT PRIMARY KEY,
  name  VARCHAR(30) NOT NULL,
  slug  VARCHAR(20) NOT NULL UNIQUE
);

-- ============================================================
-- BIBLE VERSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS bible_versions (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  code        VARCHAR(10)  NOT NULL UNIQUE,
  name        VARCHAR(100) NOT NULL,
  language    VARCHAR(10)  NOT NULL DEFAULT 'es',
  is_default  BOOLEAN      NOT NULL DEFAULT false,
  is_active   BOOLEAN      NOT NULL DEFAULT true,
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bible_versions_language ON bible_versions(language);
CREATE INDEX IF NOT EXISTS idx_bible_versions_default  ON bible_versions(is_default) WHERE is_default = true;

-- ============================================================
-- BOOKS
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
  id              SMALLINT PRIMARY KEY,
  testament_id    SMALLINT    NOT NULL REFERENCES testaments(id),
  name            VARCHAR(50) NOT NULL,
  short_name      VARCHAR(10) NOT NULL,
  slug            VARCHAR(50) NOT NULL UNIQUE,
  canonical_order SMALLINT    NOT NULL,
  total_chapters  SMALLINT    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_books_testament ON books(testament_id);
CREATE INDEX IF NOT EXISTS idx_books_order     ON books(canonical_order);

-- ============================================================
-- CHAPTERS
-- ============================================================
CREATE TABLE IF NOT EXISTS chapters (
  id           UUID     PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id      SMALLINT NOT NULL REFERENCES books(id),
  number       SMALLINT NOT NULL,
  total_verses SMALLINT NOT NULL,
  UNIQUE (book_id, number)
);

CREATE INDEX IF NOT EXISTS idx_chapters_book ON chapters(book_id);

-- ============================================================
-- VERSES
-- ============================================================
CREATE TABLE IF NOT EXISTS verses (
  id         UUID     PRIMARY KEY DEFAULT uuid_generate_v4(),
  chapter_id UUID     NOT NULL REFERENCES chapters(id),
  book_id    SMALLINT NOT NULL REFERENCES books(id),
  version_id UUID     NOT NULL REFERENCES bible_versions(id),
  number     SMALLINT NOT NULL,
  text       TEXT     NOT NULL,
  search_text TSVECTOR,
  UNIQUE (chapter_id, version_id, number)
);

CREATE INDEX IF NOT EXISTS idx_verses_chapter     ON verses(chapter_id);
CREATE INDEX IF NOT EXISTS idx_verses_book        ON verses(book_id);
CREATE INDEX IF NOT EXISTS idx_verses_version     ON verses(version_id);
CREATE INDEX IF NOT EXISTS idx_verses_search_text ON verses USING GIN(search_text);
CREATE INDEX IF NOT EXISTS idx_verses_trgm        ON verses USING GIN(text gin_trgm_ops);

-- trigger para actualizar search_text automáticamente
CREATE OR REPLACE FUNCTION update_verse_search_text()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_text := to_tsvector('spanish', immutable_unaccent(NEW.text));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_verses_search_text
  BEFORE INSERT OR UPDATE ON verses
  FOR EACH ROW EXECUTE FUNCTION update_verse_search_text();

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id         UUID         PRIMARY KEY,
  email      VARCHAR(255) NOT NULL UNIQUE,
  name       VARCHAR(100) NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- USER PREFERENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id            UUID     PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  default_version_id UUID     REFERENCES bible_versions(id),
  font_size          SMALLINT NOT NULL DEFAULT 16,
  theme              VARCHAR(20) NOT NULL DEFAULT 'light',
  daily_reminder     BOOLEAN  NOT NULL DEFAULT false,
  reminder_time      TIME,
  updated_at         TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FAVORITES
-- ============================================================
CREATE TABLE IF NOT EXISTS favorites (
  id         UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  verse_id   UUID      NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
  note       TEXT,
  color      VARCHAR(7),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, verse_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user       ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_verse      ON favorites(verse_id);
CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON favorites(user_id, created_at DESC);

-- ============================================================
-- READING HISTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS reading_history (
  id           UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id   UUID      NOT NULL REFERENCES chapters(id),
  version_id   UUID      NOT NULL REFERENCES bible_versions(id),
  read_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  time_spent_s SMALLINT,
  completed    BOOLEAN   NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_reading_history_user    ON reading_history(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_history_read_at ON reading_history(user_id, read_at DESC);
CREATE INDEX IF NOT EXISTS idx_reading_history_chapter ON reading_history(chapter_id);

-- ============================================================
-- READING PLANS
-- ============================================================
CREATE TABLE IF NOT EXISTS reading_plans (
  id          UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  total_days  SMALLINT     NOT NULL,
  is_active   BOOLEAN      NOT NULL DEFAULT true,
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reading_plan_days (
  id         UUID     PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_id    UUID     NOT NULL REFERENCES reading_plans(id) ON DELETE CASCADE,
  day_number SMALLINT NOT NULL,
  chapter_id UUID     NOT NULL REFERENCES chapters(id),
  UNIQUE (plan_id, day_number, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_plan_days_plan ON reading_plan_days(plan_id);

CREATE TABLE IF NOT EXISTS user_reading_plans (
  id           UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id      UUID      NOT NULL REFERENCES reading_plans(id),
  started_at   TIMESTAMP NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP,
  current_day  SMALLINT  NOT NULL DEFAULT 1,
  UNIQUE (user_id, plan_id)
);

CREATE INDEX IF NOT EXISTS idx_user_reading_plans_user ON user_reading_plans(user_id);

-- ============================================================
-- VERSE OF THE DAY
-- ============================================================
CREATE TABLE IF NOT EXISTS verse_of_the_day (
  id           UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  verse_id     UUID      NOT NULL REFERENCES verses(id),
  scheduled_at DATE      NOT NULL UNIQUE,
  created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_votd_date ON verse_of_the_day(scheduled_at DESC);

-- ============================================================
-- AI CONVERSATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_conversations (
  id         UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      VARCHAR(200),
  verse_id   UUID      REFERENCES verses(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_date ON ai_conversations(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_messages (
  id              UUID       PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID       NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role            VARCHAR(10) NOT NULL CHECK (role IN ('user','assistant')),
  content         TEXT       NOT NULL,
  tokens_used     SMALLINT,
  created_at      TIMESTAMP  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON ai_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_created_at   ON ai_messages(conversation_id, created_at ASC);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id                   UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id              UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan                 VARCHAR(20) NOT NULL DEFAULT 'free' CHECK (plan IN ('free','premium','annual')),
  status               VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','expired','trial')),
  provider             VARCHAR(20),
  provider_sub_id      VARCHAR(255),
  current_period_start TIMESTAMP,
  current_period_end   TIMESTAMP,
  created_at           TIMESTAMP   NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMP   NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user   ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_expiry ON subscriptions(current_period_end) WHERE status = 'active';

-- ============================================================
-- TRIGGERS updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_ai_conversations_updated_at
  BEFORE UPDATE ON ai_conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
