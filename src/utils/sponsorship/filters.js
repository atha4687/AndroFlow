import { normalizeValue } from "./formatting";
import { getRecommendation } from "./recommendations";
import { calculateScore } from "./scoring";

export const filters = [
  "All",
  "Strong Target",
  "Research First",
  "Avoid for Now",
  "High Confidence",
  "Needs Review",
];

export const matchesFilter = (company, filter) => {
  const score = calculateScore(company);
  const recommendation = getRecommendation(score);

  if (filter === "All") {
    return true;
  }

  if (filter === "High Confidence") {
    return normalizeValue(company.confidence) === "high";
  }

  if (filter === "Needs Review") {
    return (
      normalizeValue(company.verification_status) === "needs review"
    );
  }

  return recommendation.label === filter;
};
