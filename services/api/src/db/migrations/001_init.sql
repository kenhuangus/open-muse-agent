CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS agent_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  objective TEXT NOT NULL,
  state TEXT NOT NULL,
  priority INT NOT NULL DEFAULT 0,
  authorization_scope JSONB NOT NULL DEFAULT '[]',
  execution_budget JSONB,
  plan JSONB NOT NULL DEFAULT '[]',
  tool_history JSONB NOT NULL DEFAULT '[]',
  intermediate_results JSONB NOT NULL DEFAULT '{}',
  completion_criteria TEXT,
  outcome TEXT,
  parent_task_id UUID,
  worker_agent_role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  last_checkpoint_sequence INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS task_checkpoints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES agent_tasks(id) ON DELETE CASCADE,
  sequence INT NOT NULL,
  state TEXT NOT NULL,
  plan JSONB NOT NULL,
  tool_history JSONB NOT NULL,
  intermediate_results JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (task_id, sequence)
);

CREATE TABLE IF NOT EXISTS memories (
  id UUID PRIMARY KEY,
  owner_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  namespace TEXT NOT NULL DEFAULT 'personal',
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  source JSONB NOT NULL,
  confidence REAL NOT NULL DEFAULT 0.8,
  sensitivity TEXT NOT NULL DEFAULT 'personal',
  expires_at TIMESTAMPTZ,
  graph_refs JSONB,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS memories_owner_idx ON memories(owner_id);
CREATE INDEX IF NOT EXISTS memories_content_fts ON memories USING gin(to_tsvector('english', content));

CREATE TABLE IF NOT EXISTS memory_embeddings (
  memory_id UUID PRIMARY KEY REFERENCES memories(id) ON DELETE CASCADE,
  embedding vector(1024)
);

CREATE TABLE IF NOT EXISTS artifacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id TEXT NOT NULL,
  task_id UUID REFERENCES agent_tasks(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  provenance JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scheduled_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  cron TEXT,
  natural_schedule TEXT,
  payload JSONB NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  last_run_at TIMESTAMPTZ,
  next_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id TEXT NOT NULL,
  task_id UUID,
  action JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);