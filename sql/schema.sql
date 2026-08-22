CREATE TABLE IF NOT EXISTS logs (
  id BIGSERIAL PRIMARY KEY,
  event_id VARCHAR(80) NOT NULL UNIQUE,
  category VARCHAR(48) NOT NULL,
  action VARCHAR(96) NOT NULL,
  message VARCHAR(512),
  severity VARCHAR(16) NOT NULL DEFAULT 'info',
  player_name VARCHAR(128),
  server_id INTEGER,
  discord_id VARCHAR(32),
  license VARCHAR(128),
  actor_name VARCHAR(128),
  actor_discord_id VARCHAR(32),
  target_name VARCHAR(128),
  target_server_id INTEGER,
  resource_name VARCHAR(128),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS logs_occurred_idx ON logs (occurred_at DESC);
CREATE INDEX IF NOT EXISTS logs_category_idx ON logs (category, occurred_at DESC);
CREATE INDEX IF NOT EXISTS logs_discord_idx ON logs (discord_id);
CREATE INDEX IF NOT EXISTS logs_license_idx ON logs (license);
