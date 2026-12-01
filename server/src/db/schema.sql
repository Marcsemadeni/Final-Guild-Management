-- Guild Management schema. Mirrors docs/data-model.md.
-- Idempotent: safe to re-run with `npm run db:migrate`.
-- Calculated values (scores, averages, completion %, at-risk) are NOT stored.

CREATE TABLE IF NOT EXISTS guild_masters (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name  text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS guilds (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id             uuid NOT NULL UNIQUE REFERENCES guild_masters (id) ON DELETE CASCADE,
  name                 text NOT NULL,
  score_threshold      integer NOT NULL DEFAULT 60 CHECK (score_threshold BETWEEN 0 AND 100),
  completion_threshold integer NOT NULL DEFAULT 50 CHECK (completion_threshold BETWEEN 0 AND 100),
  theme                text
);

CREATE TABLE IF NOT EXISTS groups (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id     uuid NOT NULL REFERENCES guilds (id) ON DELETE CASCADE,
  name         text NOT NULL CHECK (length(trim(name)) > 0),
  description  text NOT NULL DEFAULT '',
  banner_color text NOT NULL DEFAULT '#5c3a21',
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS groups_guild_id_idx ON groups (guild_id);

CREATE TABLE IF NOT EXISTS adventurers (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id         uuid NOT NULL REFERENCES guilds (id) ON DELETE CASCADE,
  -- Disbanding a group moves its members to Unassigned (NULL), never deletes them.
  group_id         uuid REFERENCES groups (id) ON DELETE SET NULL,
  name             text NOT NULL CHECK (length(trim(name)) > 0),
  adventurer_class text NOT NULL,
  level            integer NOT NULL CHECK (level > 0),
  status           text NOT NULL DEFAULT 'Active'
                   CHECK (status IN ('Active', 'Resting', 'Injured', 'Retired')),
  notes            text NOT NULL DEFAULT '',
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS adventurers_guild_id_idx ON adventurers (guild_id);
CREATE INDEX IF NOT EXISTS adventurers_group_id_idx ON adventurers (group_id);

CREATE TABLE IF NOT EXISTS quests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id     uuid NOT NULL REFERENCES guilds (id) ON DELETE CASCADE,
  -- Proposal doesn't say what happens to quests when a group is disbanded.
  -- SET NULL keeps quest history and ratings intact (see docs/data-model.md).
  group_id     uuid REFERENCES groups (id) ON DELETE SET NULL,
  title        text NOT NULL CHECK (length(trim(title)) > 0),
  description  text NOT NULL DEFAULT '',
  type         text NOT NULL CHECK (type IN ('Ordinary', 'Epic')),
  difficulty   text NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard', 'Legendary')),
  due_date     date NOT NULL,
  status       text NOT NULL DEFAULT 'Not Started'
               CHECK (status IN ('Not Started', 'In Progress', 'Completed', 'Failed')),
  completed_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quests_guild_id_idx ON quests (guild_id);
CREATE INDEX IF NOT EXISTS quests_group_id_idx ON quests (group_id);

CREATE TABLE IF NOT EXISTS quest_stages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id    uuid NOT NULL REFERENCES quests (id) ON DELETE CASCADE,
  title       text NOT NULL CHECK (length(trim(title)) > 0),
  position    integer NOT NULL,
  is_complete boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS quest_stages_quest_id_idx ON quest_stages (quest_id);

CREATE TABLE IF NOT EXISTS quest_results (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id     uuid NOT NULL REFERENCES quests (id) ON DELETE CASCADE,
  -- Dismissing an adventurer also removes their quest results.
  adventurer_id uuid NOT NULL REFERENCES adventurers (id) ON DELETE CASCADE,
  rating       integer NOT NULL CHECK (rating BETWEEN 0 AND 100),
  UNIQUE (quest_id, adventurer_id)
);
CREATE INDEX IF NOT EXISTS quest_results_adventurer_id_idx ON quest_results (adventurer_id);
