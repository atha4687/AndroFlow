CREATE TABLE IF NOT EXISTS company_sponsorship_profiles (
  company_id INTEGER PRIMARY KEY
    REFERENCES companies(id)
    ON DELETE CASCADE,

  sponsors BOOLEAN,
  cpt_friendly BOOLEAN,
  opt_friendly BOOLEAN,
  stem_opt_friendly BOOLEAN,
  e_verify BOOLEAN,

  confidence VARCHAR(20),
  verification_status VARCHAR(30),

  source_type VARCHAR(100),
  source_url VARCHAR(500),
  last_verified DATE,
  notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_company_sponsorship_profiles_confidence
    CHECK (
      confidence IS NULL
      OR confidence IN ('high', 'medium', 'low')
    ),

  CONSTRAINT chk_company_sponsorship_profiles_verification_status
    CHECK (
      verification_status IS NULL
      OR verification_status IN (
        'verified',
        'needs_review',
        'unverified'
      )
    ),

  CONSTRAINT chk_company_sponsorship_profiles_source_type_not_blank
    CHECK (
      source_type IS NULL
      OR LENGTH(TRIM(source_type)) > 0
    ),

  CONSTRAINT chk_company_sponsorship_profiles_source_url_not_blank
    CHECK (
      source_url IS NULL
      OR LENGTH(TRIM(source_url)) > 0
    ),

  CONSTRAINT chk_company_sponsorship_profiles_source_url_protocol
    CHECK (
      source_url IS NULL
      OR source_url ~* '^https?://'
    )
);

CREATE INDEX IF NOT EXISTS idx_company_sponsorship_profiles_last_verified
  ON company_sponsorship_profiles(last_verified);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = 'trg_company_sponsorship_profiles_set_updated_at'
      AND tgrelid = 'company_sponsorship_profiles'::regclass
  ) THEN
    CREATE TRIGGER trg_company_sponsorship_profiles_set_updated_at
      BEFORE UPDATE ON company_sponsorship_profiles
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  END IF;
END;
$$;

