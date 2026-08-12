import { getFreshness, normalizeValue } from "./formatting";

export const getRecommendation = (score) => {
  if (score >= 85) {
    return {
      label: "Strong Target",
      action: "Apply and prioritize networking.",
      description:
        "This company shows strong evidence of supporting international students.",
    };
  }

  if (score >= 70) {
    return {
      label: "Worth Applying",
      action: "Apply and research the specific role.",
      description:
        "This company appears promising, but sponsorship may depend on the position.",
    };
  }

  if (score >= 50) {
    return {
      label: "Research First",
      action: "Ask a recruiter before investing significant time.",
      description:
        "Some positive evidence exists, but important information is still unclear.",
    };
  }

  if (score >= 30) {
    return {
      label: "High Risk",
      action: "Treat this company as a lower-priority target.",
      description:
        "The available evidence does not strongly support international hiring.",
    };
  }

  return {
    label: "Avoid for Now",
    action: "Focus on companies with stronger evidence.",
    description:
      "There is currently insufficient evidence that this company supports international candidates.",
  };
};

export const getStrategy = (company, scoreDetails) => {
  const score = scoreDetails.total;
  const recommendation = getRecommendation(score);
  const sponsorship = normalizeValue(company?.sponsors);
  const cpt = normalizeValue(company?.cpt_friendly);
  const opt = normalizeValue(company?.opt_friendly);
  const stemOpt = normalizeValue(company?.stem_opt_friendly);
  const h1bHistory = normalizeValue(company?.h1b_history);
  const confidence = normalizeValue(company?.confidence);
  const verificationStatus = normalizeValue(
    company?.verification_status
  );

  const nextSteps = [];

  if (score >= 85) {
    nextSteps.push("Apply and prioritize networking.");
  } else if (score >= 70) {
    nextSteps.push("Apply and research the specific role.");
  } else if (score >= 50) {
    nextSteps.push(
      "Ask a recruiter before investing significant time."
    );
  } else if (score >= 30) {
    nextSteps.push(
      "Treat this company as a backup until stronger evidence is available."
    );
  } else {
    nextSteps.push(
      "Avoid investing significant time unless new evidence appears."
    );
  }

  if (sponsorship !== "yes") {
    nextSteps.push("Confirm sponsorship policy with a recruiter.");
  }

  if (stemOpt !== "yes" || opt !== "yes") {
    nextSteps.push("Verify OPT and STEM OPT eligibility.");
  }

  if (confidence !== "high" || verificationStatus !== "verified") {
    nextSteps.push("Review the company current careers policy.");
  }

  if (cpt !== "yes") {
    nextSteps.push("Confirm CPT support before applying for internships.");
  }

  if (h1bHistory !== "high" && score < 70) {
    nextSteps.push("Prioritize companies with stronger H-1B history.");
  }

  return {
    priority: recommendation.label,
    main: recommendation.action,
    description: recommendation.description,
    nextSteps: [...new Set(nextSteps)].slice(0, 4),
  };
};

export const getConfidenceExplanation = (company) => {
  const confidence = normalizeValue(company?.confidence);
  const freshness = getFreshness(company?.last_verified);
  const verificationStatus = normalizeValue(
    company?.verification_status
  );

  if (
    confidence === "high" &&
    verificationStatus === "verified" &&
    freshness.label === "Current"
  ) {
    return "Strong and recently verified evidence is available.";
  }

  if (confidence === "medium" || verificationStatus === "needs review") {
    return "Positive evidence exists, but one or more important fields remain unclear.";
  }

  return "Evidence is limited, outdated, unverified, or conflicting.";
};
