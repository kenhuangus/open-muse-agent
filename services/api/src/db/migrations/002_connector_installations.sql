CREATE TABLE IF NOT EXISTS connector_installations (
  owner_id TEXT NOT NULL,
  connector_id TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  config JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, connector_id)
);