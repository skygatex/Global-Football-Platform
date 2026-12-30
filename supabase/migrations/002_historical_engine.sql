-- Global Football Platform: Stage 4 Historical Import, Coverage & Statistics
CREATE TABLE IF NOT EXISTS data_coverage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name VARCHAR(60) NOT NULL,
  competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
  season_id UUID REFERENCES seasons(id) ON DELETE CASCADE,
  coverage_start DATE,
  coverage_end DATE,
  fixtures_available BOOLEAN DEFAULT FALSE,
  scores_available BOOLEAN DEFAULT FALSE,
  events_available BOOLEAN DEFAULT FALSE,
  lineups_available BOOLEAN DEFAULT FALSE,
  statistics_available BOOLEAN DEFAULT FALSE,
  standings_available BOOLEAN DEFAULT FALSE,
  imported_matches_count INT DEFAULT 0,
  missing_seasons_notes TEXT,
  last_checked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (provider_name, competition_id, season_id)
);

CREATE TABLE IF NOT EXISTS import_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type VARCHAR(40) NOT NULL,
  phase VARCHAR(20),
  provider_name VARCHAR(60) NOT NULL,
  competition_id UUID REFERENCES competitions(id),
  season_id UUID REFERENCES seasons(id),
  start_year INT NOT NULL DEFAULT 1960,
  end_year INT NOT NULL,
  status VARCHAR(25) NOT NULL DEFAULT 'pending',
  total_records INT DEFAULT 0,
  processed_records INT DEFAULT 0,
  successful_records INT DEFAULT 0,
  failed_records INT DEFAULT 0,
  progress_percentage NUMERIC(5,2) DEFAULT 0.00,
  checkpoint JSONB DEFAULT '{}'::jsonb,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS historical_champions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  season_label VARCHAR(30) NOT NULL,
  season_year INT NOT NULL,
  champion_team_id UUID REFERENCES teams(id),
  verified BOOLEAN DEFAULT TRUE,
  source_name VARCHAR(60),
  UNIQUE (competition_id, season_label)
);

CREATE TABLE IF NOT EXISTS team_statistics (
  team_id UUID PRIMARY KEY REFERENCES teams(id) ON DELETE CASCADE,
  date_range_start DATE,
  date_range_end DATE,
  matches_played INT DEFAULT 0,
  wins INT DEFAULT 0,
  draws INT DEFAULT 0,
  losses INT DEFAULT 0,
  goals_for INT DEFAULT 0,
  goals_against INT DEFAULT 0,
  goal_difference INT DEFAULT 0,
  clean_sheets INT DEFAULT 0,
  win_percentage NUMERIC(5,2),
  avg_goals_per_match NUMERIC(5,2),
  longest_win_streak INT DEFAULT 0,
  longest_unbeaten_streak INT DEFAULT 0,
  is_recorded_estimate BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_import_jobs_status ON import_jobs(status);
CREATE INDEX IF NOT EXISTS idx_data_coverage_provider ON data_coverage(provider_name);
CREATE INDEX IF NOT EXISTS idx_historical_champions_year ON historical_champions(season_year);

ALTER TABLE data_coverage ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_champions ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_statistics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read data_coverage" ON data_coverage FOR SELECT USING (true);
CREATE POLICY "Public read historical_champions" ON historical_champions FOR SELECT USING (true);
CREATE POLICY "Public read team_statistics" ON team_statistics FOR SELECT USING (true);