import { useEffect, useState } from "react";

import { API_BASE_URL } from "../config/api";
import { filters, matchesFilter } from "../utils/sponsorship/filters";
import {
  formatDate,
  formatValue,
  getBadgeClasses,
  getFreshness,
  getSafeHttpUrl,
} from "../utils/sponsorship/formatting";
import {
  getConfidenceExplanation,
  getRecommendation,
  getStrategy,
} from "../utils/sponsorship/recommendations";
import {
  calculateScore,
  getScoreClasses,
  getScoreDetails,
} from "../utils/sponsorship/scoring";

function Sponsorship() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/sponsorship`
        );

        if (!response.ok) {
          throw new Error("Could not load sponsorship companies");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "Unexpected sponsorship API response format"
          );
        }

        const companyList = data;

        setCompanies(companyList);
        setSelectedCompany((currentCompany) => {
          if (!currentCompany) {
            return companyList[0] || null;
          }

          const refreshedCompany = companyList.find(
            (company) =>
              String(company.id) === String(currentCompany.id)
          );

          return refreshedCompany || companyList[0] || null;
        });
      } catch (error) {
        console.error("Sponsorship page error:", error);
        setError("Unable to load sponsorship intelligence.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredCompanies = companies.filter((company) => {
    const matchesSearch = String(company.company || "")
      .toLowerCase()
      .includes(normalizedSearchTerm);

    return matchesSearch && matchesFilter(company, activeFilter);
  });

  const summaryStats = companies.reduce(
    (stats, company) => {
      const score = calculateScore(company);
      const recommendation = getRecommendation(score);

      if (recommendation.label === "Strong Target") {
        stats.strongTargets += 1;
      }

      if (recommendation.label === "Research First") {
        stats.researchNeeded += 1;
      }

      if (recommendation.label === "Avoid for Now") {
        stats.avoidForNow += 1;
      }

      return stats;
    },
    {
      total: companies.length,
      strongTargets: 0,
      researchNeeded: 0,
      avoidForNow: 0,
    }
  );

  const selectedScoreDetails = getScoreDetails(selectedCompany);
  const selectedScore = selectedScoreDetails.total;
  const recommendation = getRecommendation(selectedScore);
  const freshness = getFreshness(selectedCompany?.last_verified);
  const strategy = getStrategy(selectedCompany, selectedScoreDetails);
  const scoreClasses = getScoreClasses(selectedScore);
  const safeSourceUrl = getSafeHttpUrl(
    selectedCompany?.source_url
  );

  const intelligenceItems = selectedCompany
    ? [
        {
          label: "Sponsorship",
          value: selectedCompany.sponsors,
        },
        {
          label: "CPT Friendly",
          value: selectedCompany.cpt_friendly,
        },
        {
          label: "OPT Friendly",
          value: selectedCompany.opt_friendly,
        },
        {
          label: "STEM OPT",
          value: selectedCompany.stem_opt_friendly,
        },
        {
          label: "H-1B History",
          value: selectedCompany.h1b_history,
        },
        {
          label: "E-Verify",
          value: selectedCompany.e_verify,
        },
      ]
    : [];

  if (loading) {
    return (
      <main className="flex-1 p-8">
        <h1 className="text-4xl font-bold">
          Sponsorship Intelligence
        </h1>

        <p className="mt-4 text-slate-400">
          Loading sponsorship intelligence...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 p-8">
        <h1 className="text-4xl font-bold">
          Sponsorship Intelligence
        </h1>

        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Sponsorship Intelligence
        </h1>

        <p className="mt-2 text-slate-400">
          Evidence-based company insights for international
          students.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Companies"
          value={summaryStats.total}
          detail="Loaded from sponsorship data"
        />
        <SummaryCard
          label="Strong Targets"
          value={summaryStats.strongTargets}
          detail="Score category is Strong Target"
        />
        <SummaryCard
          label="Research Needed"
          value={summaryStats.researchNeeded}
          detail="Score category is Research First"
        />
        <SummaryCard
          label="Avoid for Now"
          value={summaryStats.avoidForNow}
          detail="Score category is Avoid for Now"
        />
      </div>

      <div className="mb-6 space-y-4">
        <div>
          <label
            className="mb-2 block text-sm font-medium text-slate-300"
            htmlFor="company-search"
          >
            Search companies
          </label>

          <input
            id="company-search"
            type="text"
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-5 py-4 text-white outline-none transition focus:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          />
        </div>

        <div
          aria-label="Filter companies"
          className="flex flex-wrap gap-2"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter;

            return (
              <button
                key={filter}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
                  isActive
                    ? "border-blue-500 bg-blue-500/20 text-blue-200"
                    : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="mb-4 px-2">
            <h2 className="text-lg font-semibold">Companies</h2>

            <p className="text-sm text-slate-400">
              {filteredCompanies.length} results
            </p>
          </div>

          <div className="max-h-[760px] space-y-3 overflow-y-auto pr-1">
            {filteredCompanies.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 text-center text-slate-400">
                No companies match your search and filter.
              </div>
            ) : (
              filteredCompanies.map((company) => {
                const scoreDetails = getScoreDetails(company);
                const score = scoreDetails.total;
                const companyRecommendation =
                  getRecommendation(score);
                const companyScoreClasses = getScoreClasses(score);
                const isSelected =
                  selectedCompany?.id === company.id;

                return (
                  <button
                    key={company.id}
                    type="button"
                    onClick={() =>
                      setSelectedCompany(company)
                    }
                    className={`w-full rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-800 bg-slate-950 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-white">
                          {formatValue(
                            company.company,
                            "Unknown Company"
                          )}
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          {companyRecommendation.label}
                        </p>
                      </div>

                      <div
                        className={`shrink-0 rounded-xl border px-3 py-2 text-lg font-bold ${companyScoreClasses.badge}`}
                      >
                        {score}
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 text-xs text-slate-400 sm:grid-cols-2">
                      <CompactField
                        label="Confidence"
                        value={formatValue(company.confidence)}
                      />
                      <CompactField
                        label="Verified"
                        value={formatDate(company.last_verified)}
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getBadgeClasses(
                          company.sponsors
                        )}`}
                      >
                        Sponsor: {formatValue(company.sponsors)}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getBadgeClasses(
                          company.cpt_friendly
                        )}`}
                      >
                        CPT: {formatValue(company.cpt_friendly)}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getBadgeClasses(
                          company.opt_friendly
                        )}`}
                      >
                        OPT: {formatValue(company.opt_friendly)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:p-8">
          {!selectedCompany ? (
            <div className="flex min-h-[500px] items-center justify-center text-center text-slate-400">
              Select a company to view its sponsorship
              intelligence.
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-6 border-b border-slate-800 pb-8 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
                    Company Intelligence
                  </p>

                  <h2 className="mt-3 break-words text-3xl font-bold sm:text-4xl">
                    {formatValue(
                      selectedCompany.company,
                      "Unknown Company"
                    )}
                  </h2>

                  <div className="mt-4 inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300">
                    {recommendation.label}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center">
                  <p className="text-sm text-slate-400">
                    International Student Score
                  </p>

                  <div className="mt-2">
                    <span
                      className={`text-5xl font-bold ${scoreClasses.text}`}
                    >
                      {selectedScore}
                    </span>

                    <span className="text-xl text-slate-500">
                      /100
                    </span>
                  </div>

                  <p className="mt-3 max-w-xs text-xs text-slate-500">
                    Based on available evidence. This score does
                    not guarantee sponsorship.
                  </p>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
                <p className="text-sm font-medium uppercase tracking-wide text-blue-300">
                  Recommended Action
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-300">
                    {strategy.priority}
                  </span>
                  <h3 className="text-2xl font-semibold">
                    {strategy.main}
                  </h3>
                </div>

                <p className="mt-2 text-slate-400">
                  {strategy.description}
                </p>

                <ul className="mt-5 space-y-3 text-sm text-slate-300">
                  {strategy.nextSteps.map((step) => (
                    <li key={step} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <details className="mt-8 rounded-2xl border border-slate-800 bg-slate-950 p-5">
                <summary className="cursor-pointer text-lg font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
                  How this score is calculated
                </summary>

                <div className="mt-5 space-y-4">
                  {selectedScoreDetails.factors.map((factor) => (
                    <div
                      key={factor.key}
                      className="rounded-xl border border-slate-800 bg-slate-900 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-white">
                            {factor.label}
                          </p>
                          <p className="mt-1 text-sm text-slate-400">
                            {factor.reason}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-sm font-semibold ${getScoreClasses(
                            factor.maxPoints
                              ? Math.round(
                                  (factor.points /
                                    factor.maxPoints) *
                                    100
                                )
                              : 0
                          ).badge}`}
                        >
                          {factor.points}/{factor.maxPoints}
                        </span>
                      </div>

                      <div className="mt-3 h-2 rounded-full bg-slate-800">
                        <div
                          className={`h-2 rounded-full ${getScoreClasses(
                            factor.maxPoints
                              ? Math.round(
                                  (factor.points /
                                    factor.maxPoints) *
                                    100
                                )
                              : 0
                          ).bar}`}
                          style={{
                            width: `${Math.round(
                              (factor.points / factor.maxPoints) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </details>

              <div className="mt-8">
                <h3 className="text-xl font-semibold">
                  Work Authorization Intelligence
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {intelligenceItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-slate-800 bg-slate-950 p-5"
                    >
                      <p className="text-sm text-slate-400">
                        {item.label}
                      </p>

                      <span
                        className={`mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-medium ${getBadgeClasses(
                          item.value
                        )}`}
                      >
                        {formatValue(item.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-semibold">
                  Evidence & Verification
                </h3>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                    <p className="text-sm text-slate-400">
                      Verification Status
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-medium ${getBadgeClasses(
                        selectedCompany.verification_status
                      )}`}
                    >
                      {formatValue(
                        selectedCompany.verification_status,
                        "Unverified"
                      )}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                    <p className="text-sm text-slate-400">
                      Confidence
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-medium ${getBadgeClasses(
                        selectedCompany.confidence
                      )}`}
                    >
                      {formatValue(
                        selectedCompany.confidence,
                        "Low"
                      )}
                    </span>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {getConfidenceExplanation(selectedCompany)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                    <p className="text-sm text-slate-400">
                      Source Type
                    </p>

                    <p className="mt-3 font-medium">
                      {formatValue(
                        selectedCompany.source_type,
                        "No source provided"
                      )}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm text-slate-400">
                          Last Verified
                        </p>

                        <p className="mt-3 font-medium">
                          {formatDate(
                            selectedCompany.last_verified
                          )}
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          {freshness.ageLabel}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-400">
                          {freshness.message}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${freshness.classes}`}
                      >
                        {freshness.label}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 md:col-span-2">
                    <p className="text-sm text-slate-400">
                      Recent H-1B Filings
                    </p>

                    <p className="mt-3 text-2xl font-semibold">
                      {selectedCompany.h1b_filings_recent ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950 p-6">
                <h3 className="text-xl font-semibold">
                  Analyst Notes
                </h3>

                <p className="mt-3 leading-7 text-slate-300">
                  {selectedCompany.notes ||
                    "No notes are currently available for this company."}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                {safeSourceUrl && (
                  <a
                    href={safeSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    View Source
                  </a>
                )}

                <p className="text-sm text-slate-500">
                  Sponsorship policies may vary by role, team,
                  location, and hiring cycle.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function SummaryCard({ label, value, detail }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

function CompactField({ label, value }) {
  return (
    <p>
      <span className="text-slate-500">{label}: </span>
      <span className="text-slate-300">{value}</span>
    </p>
  );
}

export default Sponsorship;
