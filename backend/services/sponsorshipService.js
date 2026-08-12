const pool = require("../db");

const RECENT_H1B_FISCAL_YEAR_LOOKBACK = 2;
const H1B_HISTORY_THRESHOLDS = Object.freeze({
  high: 100,
  medium: 10,
  low: 1,
});

const getSponsorshipCompanies = async () => {
  const result = await pool.query(
    `
      WITH annual_h1b_by_year AS (
        SELECT
          company_id,
          fiscal_year,
          MAX(lca_filed_count) AS lca_filed_count
        FROM annual_h1b_stats
        GROUP BY company_id, fiscal_year
      ),
      latest_h1b_year AS (
        SELECT MAX(fiscal_year) AS fiscal_year
        FROM annual_h1b_by_year
      ),
      recent_h1b_stats AS (
        SELECT
          annual_h1b_by_year.company_id,
          SUM(annual_h1b_by_year.lca_filed_count)::INTEGER
            AS h1b_filings_recent
        FROM annual_h1b_by_year
        CROSS JOIN latest_h1b_year
        WHERE latest_h1b_year.fiscal_year IS NOT NULL
          AND annual_h1b_by_year.fiscal_year >=
            latest_h1b_year.fiscal_year - $1
        GROUP BY annual_h1b_by_year.company_id
      )
      SELECT
        companies.id,
        companies.canonical_name AS company,
        CASE company_sponsorship_profiles.sponsors
          WHEN TRUE THEN 'Yes'
          WHEN FALSE THEN 'No'
          ELSE 'Unknown'
        END AS sponsors,
        CASE company_sponsorship_profiles.cpt_friendly
          WHEN TRUE THEN 'Yes'
          WHEN FALSE THEN 'No'
          ELSE 'Unknown'
        END AS cpt_friendly,
        CASE company_sponsorship_profiles.opt_friendly
          WHEN TRUE THEN 'Yes'
          WHEN FALSE THEN 'No'
          ELSE 'Unknown'
        END AS opt_friendly,
        CASE company_sponsorship_profiles.stem_opt_friendly
          WHEN TRUE THEN 'Yes'
          WHEN FALSE THEN 'No'
          ELSE 'Unknown'
        END AS stem_opt_friendly,
        CASE company_sponsorship_profiles.e_verify
          WHEN TRUE THEN 'Yes'
          WHEN FALSE THEN 'No'
          ELSE 'Unknown'
        END AS e_verify,
        CASE company_sponsorship_profiles.confidence
          WHEN 'high' THEN 'High'
          WHEN 'medium' THEN 'Medium'
          WHEN 'low' THEN 'Low'
          ELSE 'Unknown'
        END AS confidence,
        CASE company_sponsorship_profiles.verification_status
          WHEN 'verified' THEN 'Verified'
          WHEN 'needs_review' THEN 'Needs Review'
          WHEN 'unverified' THEN 'Unverified'
          ELSE 'Unverified'
        END AS verification_status,
        company_sponsorship_profiles.source_type,
        company_sponsorship_profiles.source_url,
        company_sponsorship_profiles.last_verified,
        COALESCE(recent_h1b_stats.h1b_filings_recent, 0)
          AS h1b_filings_recent,
        CASE
          WHEN COALESCE(recent_h1b_stats.h1b_filings_recent, 0) >= $2
            THEN 'High'
          WHEN COALESCE(recent_h1b_stats.h1b_filings_recent, 0) >= $3
            THEN 'Medium'
          WHEN COALESCE(recent_h1b_stats.h1b_filings_recent, 0) >= $4
            THEN 'Low'
          ELSE 'Unknown'
        END AS h1b_history,
        company_sponsorship_profiles.notes
      FROM companies
      LEFT JOIN company_sponsorship_profiles
        ON company_sponsorship_profiles.company_id = companies.id
      LEFT JOIN recent_h1b_stats
        ON recent_h1b_stats.company_id = companies.id
      ORDER BY companies.canonical_name ASC
    `,
    [
      RECENT_H1B_FISCAL_YEAR_LOOKBACK,
      H1B_HISTORY_THRESHOLDS.high,
      H1B_HISTORY_THRESHOLDS.medium,
      H1B_HISTORY_THRESHOLDS.low,
    ]
  );

  return result.rows;
};

module.exports = {
  getSponsorshipCompanies,
};
