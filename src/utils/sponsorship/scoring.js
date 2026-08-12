import { normalizeValue } from "./formatting";

export const getScoreDetails = (company) => {
  if (!company) {
    return {
      total: 0,
      factors: [],
    };
  }

  const sponsorship = normalizeValue(company.sponsors);
  const cpt = normalizeValue(company.cpt_friendly);
  const opt = normalizeValue(company.opt_friendly);
  const stemOpt = normalizeValue(company.stem_opt_friendly);
  const eVerify = normalizeValue(company.e_verify);
  const h1bHistory = normalizeValue(company.h1b_history);
  const confidence = normalizeValue(company.confidence);
  const verificationStatus = normalizeValue(
    company.verification_status
  );

  const factors = [
    {
      key: "sponsorship",
      label: "Sponsorship",
      points: sponsorship === "yes" ? 25 : 0,
      maxPoints: 25,
      reason:
        sponsorship === "yes"
          ? "Company is marked as sponsoring."
          : "No sponsorship confirmation is available.",
    },
    {
      key: "cpt",
      label: "CPT",
      points: cpt === "yes" ? 15 : 0,
      maxPoints: 15,
      reason:
        cpt === "yes"
          ? "Company is marked as CPT friendly."
          : "CPT friendliness is not confirmed.",
    },
    {
      key: "opt",
      label: "OPT",
      points: opt === "yes" ? 10 : 0,
      maxPoints: 10,
      reason:
        opt === "yes"
          ? "Company is marked as OPT friendly."
          : "OPT friendliness is not confirmed.",
    },
    {
      key: "stem_opt",
      label: "STEM OPT",
      points: stemOpt === "yes" ? 10 : 0,
      maxPoints: 10,
      reason:
        stemOpt === "yes"
          ? "Company is marked as STEM OPT friendly."
          : "STEM OPT support is not confirmed.",
    },
    {
      key: "e_verify",
      label: "E-Verify",
      points: eVerify === "yes" ? 10 : 0,
      maxPoints: 10,
      reason:
        eVerify === "yes"
          ? "Company is marked as using E-Verify."
          : "E-Verify status is not confirmed.",
    },
    {
      key: "h1b_history",
      label: "H-1B History",
      points:
        h1bHistory === "high"
          ? 20
          : h1bHistory === "medium"
            ? 12
            : h1bHistory === "low"
              ? 5
              : 0,
      maxPoints: 20,
      reason:
        h1bHistory === "high"
          ? "H-1B history is marked high."
          : h1bHistory === "medium"
            ? "H-1B history is marked medium."
            : h1bHistory === "low"
              ? "H-1B history is marked low."
              : "H-1B history is unknown.",
    },
    {
      key: "confidence",
      label: "Confidence",
      points:
        confidence === "high" ? 5 : confidence === "medium" ? 3 : 0,
      maxPoints: 5,
      reason:
        confidence === "high"
          ? "Evidence confidence is high."
          : confidence === "medium"
            ? "Evidence confidence is medium."
            : "Evidence confidence is low or unknown.",
    },
    {
      key: "verification_status",
      label: "Verification Status",
      points:
        verificationStatus === "verified"
          ? 5
          : verificationStatus === "needs review"
            ? 2
            : 0,
      maxPoints: 5,
      reason:
        verificationStatus === "verified"
          ? "The company record is verified."
          : verificationStatus === "needs review"
            ? "The record needs review but has partial credit."
            : "The record is not verified.",
    },
  ];

  const total = factors.reduce(
    (score, factor) => score + factor.points,
    0
  );

  return {
    total: Math.min(total, 100),
    factors,
  };
};

export const calculateScore = (company) => {
  return getScoreDetails(company).total;
};

export const getScoreClasses = (score) => {
  if (score >= 90) {
    return {
      badge: "border-green-500/30 bg-green-500/10 text-green-300",
      text: "text-green-300",
      bar: "bg-green-400",
    };
  }

  if (score >= 70) {
    return {
      badge: "border-blue-500/30 bg-blue-500/10 text-blue-300",
      text: "text-blue-300",
      bar: "bg-blue-400",
    };
  }

  if (score >= 50) {
    return {
      badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
      text: "text-amber-300",
      bar: "bg-amber-400",
    };
  }

  return {
    badge: "border-red-500/30 bg-red-500/10 text-red-300",
    text: "text-red-300",
    bar: "bg-red-400",
  };
};
