CREATE TABLE IF NOT EXISTS applications (
  id SERIAL PRIMARY KEY,
  company VARCHAR(255) NOT NULL,
  role VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Applied',
  deadline DATE,
  sponsorship VARCHAR(50) NOT NULL DEFAULT 'Unknown',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_applications_company_not_blank
    CHECK (LENGTH(TRIM(company)) > 0),

  CONSTRAINT chk_applications_role_not_blank
    CHECK (LENGTH(TRIM(role)) > 0),

  CONSTRAINT chk_applications_status
    CHECK (
      status IN (
        'Saved',
        'Applied',
        'Follow Up',
        'Interview',
        'Referral',
        'Offer',
        'Rejected'
      )
    ),

  CONSTRAINT chk_applications_sponsorship
    CHECK (
      sponsorship IN (
        'Yes',
        'No',
        'Unknown'
      )
    )
);

CREATE TABLE IF NOT EXISTS contacts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  role VARCHAR(255),
  contact_type VARCHAR(50) NOT NULL DEFAULT 'Other',
  status VARCHAR(50) NOT NULL DEFAULT 'Connected',
  email VARCHAR(320),
  linkedin_url VARCHAR(500),
  last_contact DATE,
  next_follow_up DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_contacts_name_not_blank
    CHECK (LENGTH(TRIM(name)) > 0),

  CONSTRAINT chk_contacts_company_not_blank
    CHECK (company IS NULL OR LENGTH(TRIM(company)) > 0),

  CONSTRAINT chk_contacts_role_not_blank
    CHECK (role IS NULL OR LENGTH(TRIM(role)) > 0),

  CONSTRAINT chk_contacts_email_not_blank
    CHECK (email IS NULL OR LENGTH(TRIM(email)) > 0),

  CONSTRAINT chk_contacts_linkedin_url_not_blank
    CHECK (linkedin_url IS NULL OR LENGTH(TRIM(linkedin_url)) > 0),

  CONSTRAINT chk_contacts_contact_type
    CHECK (
      contact_type IN (
        'Recruiter',
        'Engineer',
        'Hiring Manager',
        'Alumni',
        'Student',
        'Friend',
        'Professor',
        'Other'
      )
    ),

  CONSTRAINT chk_contacts_status
    CHECK (
      status IN (
        'Connected',
        'Follow Up',
        'Referral',
        'Ghosted'
      )
    )
);

CREATE INDEX IF NOT EXISTS idx_applications_deadline
  ON applications(deadline);

CREATE INDEX IF NOT EXISTS idx_applications_status
  ON applications(status);

CREATE INDEX IF NOT EXISTS idx_applications_company
  ON applications(company);

CREATE INDEX IF NOT EXISTS idx_contacts_created_at
  ON contacts(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contacts_company
  ON contacts(company);

CREATE INDEX IF NOT EXISTS idx_contacts_contact_type
  ON contacts(contact_type);

CREATE INDEX IF NOT EXISTS idx_contacts_status
  ON contacts(status);

CREATE INDEX IF NOT EXISTS idx_contacts_next_follow_up
  ON contacts(next_follow_up);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = 'trg_applications_set_updated_at'
      AND tgrelid = 'applications'::regclass
  ) THEN
    CREATE TRIGGER trg_applications_set_updated_at
      BEFORE UPDATE ON applications
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = 'trg_contacts_set_updated_at'
      AND tgrelid = 'contacts'::regclass
  ) THEN
    CREATE TRIGGER trg_contacts_set_updated_at
      BEFORE UPDATE ON contacts
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  END IF;
END;
$$;

