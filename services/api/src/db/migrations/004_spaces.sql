CREATE TABLE IF NOT EXISTS space_state (
  owner_id TEXT NOT NULL,
  space_id TEXT NOT NULL,
  state JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, space_id)
);
