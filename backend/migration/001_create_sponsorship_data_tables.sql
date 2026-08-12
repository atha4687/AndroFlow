CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  canonical_name VARCHAR(255) NOT NULL UNIQUE,
  normalized_canonical_name VARCHAR(255) NOT NULL UNIQUE,
  legal_name VARCHAR(255),
  website VARCHAR(500),
  industry VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS company_aliases (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL
    REFERENCES companies(id)
    ON DELETE CASCADE,
  alias_name VARCHAR(255) NOT NULL,
  normalized_alias_name VARCHAR(255) NOT NULL,
  alias_type VARCHAR(50) NOT NULL DEFAULT 'legal',
  source VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT chk_company_aliases_alias_type
    CHECK (
      alias_type IN (
        'legal',
        'trade',
        'dba',
        'former',
        'subsidiary',
        'parent',
        'manual'
      )
    ),

  CONSTRAINT uq_company_alias
    UNIQUE (company_id, normalized_alias_name)
);

CREATE TABLE IF NOT EXISTS import_logs (
  id SERIAL PRIMARY KEY,
  import_type VARCHAR(100) NOT NULL,
  source_file VARCHAR(255),
  source_version VARCHAR(100),
  records_read INTEGER DEFAULT 0,
  records_matched INTEGER DEFAULT 0,
  records_unmatched INTEGER DEFAULT 0,
  records_inserted INTEGER DEFAULT 0,
  records_updated INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  error_details JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'running',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,

  CONSTRAINT chk_import_logs_status
    CHECK (
      status IN (
        'running',
        'completed',
        'partial',
        'failed'
      )
    )
);

CREATE TABLE IF NOT EXISTS annual_h1b_stats (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL
    REFERENCES companies(id)
    ON DELETE CASCADE,
  fiscal_year INTEGER NOT NULL,
  lca_filed_count INTEGER NOT NULL DEFAULT 0,
  lca_certified_count INTEGER NOT NULL DEFAULT 0,
  lca_certified_withdrawn_count INTEGER NOT NULL DEFAULT 0,
  lca_withdrawn_count INTEGER NOT NULL DEFAULT 0,
  lca_denied_count INTEGER NOT NULL DEFAULT 0,
  lca_workers_count INTEGER NOT NULL DEFAULT 0,
  source_version VARCHAR(100),
  import_id INTEGER
    REFERENCES import_logs(id)
    ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT chk_annual_h1b_stats_fiscal_year
    CHECK (fiscal_year BETWEEN 2000 AND 2100),

  CONSTRAINT chk_annual_h1b_stats_counts
    CHECK (
      lca_filed_count >= 0
      AND lca_certified_count >= 0
      AND lca_certified_withdrawn_count >= 0
      AND lca_withdrawn_count >= 0
      AND lca_denied_count >= 0
      AND lca_workers_count >= 0
    ),

  CONSTRAINT uq_company_year_source
    UNIQUE (company_id, fiscal_year, source_version)
);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE INDEX IF NOT EXISTS idx_company_aliases_normalized
  ON company_aliases(normalized_alias_name);

CREATE INDEX IF NOT EXISTS idx_companies_industry
  ON companies(industry);

CREATE INDEX IF NOT EXISTS idx_annual_h1b_stats_company
  ON annual_h1b_stats(company_id);

CREATE INDEX IF NOT EXISTS idx_annual_h1b_stats_year
  ON annual_h1b_stats(fiscal_year);

CREATE INDEX IF NOT EXISTS idx_import_logs_status
  ON import_logs(status);

DROP TRIGGER IF EXISTS trg_companies_set_updated_at
  ON companies;

CREATE TRIGGER trg_companies_set_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_annual_h1b_stats_set_updated_at
  ON annual_h1b_stats;

CREATE TRIGGER trg_annual_h1b_stats_set_updated_at
  BEFORE UPDATE ON annual_h1b_stats
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

