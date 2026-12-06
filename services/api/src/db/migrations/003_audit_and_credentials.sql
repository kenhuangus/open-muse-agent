CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY,
  request_id TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  decision TEXT NOT NULL,
  denial_reason TEXT,
  target_resource TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_tool_idx ON audit_logs (tool_id);

CREATE TABLE IF NOT EXISTS credentials (
  id UUID PRIMARY KEY,
  owner_id TEXT NOT NULL,
  connector_id TEXT NOT NULL,
  label TEXT NOT NULL,
  ciphertext TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS credentials_owner_idx ON credentials (owner_id);
