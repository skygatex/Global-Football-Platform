-- Global Football Platform: Stage 1 Core PostgreSQL Schema (Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS continents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(10) UNIQUE NOT NULL,
  name_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS confederations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) UNIQUE NOT NULL,
  name_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  iso_code VARCHAR(10) UNIQUE,
  name_en TEXT NOT NULL,
  flag_url TEXT,
  continent_id UUID REFERENCES continents(id),
  confederation_id UUID REFERENCES confederations(id)
);

CREATE TABLE IF NOT EXISTS competitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES countries(id),
  name_en TEXT NOT NULL,
  type VARCHAR(30) DEFAULT 'league',
  logo_url TEXT,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  label VARCHAR(30) NOT NULL,
  start_year INT NOT NULL,
  end_year INT,
  UNIQUE (competition_id, label)
);

CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES countries(id),
  name_en TEXT NOT NULL,
  short_name VARCHAR(30),
  logo_url TEXT,
  team_type VARCHAR(20) DEFAULT 'club',
  founded_year INT,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id UUID NOT NULL REFERENCES competitions(id),
  season_id UUID REFERENCES seasons(id),
  home_team_id UUID NOT NULL REFERENCES teams(id),
  away_team_id UUID NOT NULL REFERENCES teams(id),
  match_date DATE NOT NULL,
  kickoff_at TIMESTAMPTZ,
  status VARCHAR(30) DEFAULT 'scheduled',
  elapsed_minutes INT,
  round_name TEXT,
  neutral_venue BOOLEAN DEFAULT FALSE,
  attendance INT,
  last_synced_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_scores (
  match_id UUID PRIMARY KEY REFERENCES matches(id) ON DELETE CASCADE,
  home_halftime INT,
  away_halftime INT,
  home_fulltime INT,
  away_fulltime INT,
  home_extra_time INT,
  away_extra_time INT,
  home_penalties INT,
  away_penalties INT,
  home_current_score INT,
  away_current_score INT
);

CREATE TABLE IF NOT EXISTS provider_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name VARCHAR(50) NOT NULL,
  entity_type VARCHAR(30) NOT NULL,
  internal_id UUID NOT NULL,
  external_id TEXT NOT NULL,
  last_synced_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (provider_name, entity_type, external_id)
);

CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(match_date);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_competition ON matches(competition_id);
CREATE INDEX IF NOT EXISTS idx_matches_home_team ON matches(home_team_id);
CREATE INDEX IF NOT EXISTS idx_matches_away_team ON matches(away_team_id);

-- Public read-only Row Level Security
ALTER TABLE countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read countries" ON countries FOR SELECT USING (true);
CREATE POLICY "Public read competitions" ON competitions FOR SELECT USING (true);
CREATE POLICY "Public read teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Public read matches" ON matches FOR SELECT USING (true);
CREATE POLICY "Public read match_scores" ON match_scores FOR SELECT USING (true);