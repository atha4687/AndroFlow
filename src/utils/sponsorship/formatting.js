export const yesValues = new Set([
  "yes",
  "y",
  "true",
  "sponsors",
  "sponsored",
  "available",
]);

export const noValues = new Set([
  "no",
  "n",
  "false",
  "none",
  "unavailable",
  "does not sponsor",
]);

export const unknownFreshness = {
  label: "Unverified",
  classes: "border-slate-700 bg-slate-800 text-slate-300",
  ageLabel: "Age unavailable",
  message: "No valid verification date is available.",
};

export const normalizeValue = (value) => {
  if (value === null || value === undefined) {
    return "unknown";
  }

  if (typeof value === "boolean") {
    return value ? "yes" : "no";
  }

  if (typeof value === "number") {
    if (value === 1) {
      return "yes";
    }

    if (value === 0) {
      return "no";
    }

    return String(value).toLowerCase();
  }

  const normalizedValue = String(value).trim().toLowerCase();

  if (!normalizedValue) {
    return "unknown";
  }

  if (yesValues.has(normalizedValue)) {
    return "yes";
  }

  if (noValues.has(normalizedValue)) {
    return "no";
  }

  return normalizedValue;
};

export const formatValue = (value, fallback = "Unknown") => {
  const normalizedValue = normalizeValue(value);

  if (normalizedValue === "unknown") {
    return fallback;
  }

  if (normalizedValue === "yes") {
    return "Yes";
  }

  if (normalizedValue === "no") {
    return "No";
  }

  return String(value).trim() || fallback;
};

export const parseValidDate = (dateValue) => {
  if (!dateValue) {
    return null;
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
};

export const formatDate = (dateValue) => {
  const date = parseValidDate(dateValue);

  if (!date) {
    return "Not verified";
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export const getFreshness = (dateValue) => {
  const verifiedDate = parseValidDate(dateValue);

  if (!verifiedDate) {
    return unknownFreshness;
  }

  const today = new Date();

  if (verifiedDate.getTime() > today.getTime()) {
    return {
      ...unknownFreshness,
      message:
        "This verification date is in the future, so it needs review.",
    };
  }

  const differenceInMilliseconds =
    today.getTime() - verifiedDate.getTime();

  const differenceInDays = Math.floor(
    differenceInMilliseconds / (1000 * 60 * 60 * 24)
  );

  const ageLabel =
    differenceInDays === 0
      ? "Verified today"
      : `${differenceInDays} ${
          differenceInDays === 1 ? "day" : "days"
        } ago`;

  if (differenceInDays <= 90) {
    return {
      label: "Current",
      classes:
        "border-green-500/30 bg-green-500/10 text-green-300",
      ageLabel,
      message: "This verification is recent.",
    };
  }

  if (differenceInDays <= 180) {
    return {
      label: "Review Soon",
      classes:
        "border-amber-500/30 bg-amber-500/10 text-amber-300",
      ageLabel,
      message: "This verification is getting older.",
    };
  }

  return {
    label: "Outdated",
    classes:
      "border-red-500/30 bg-red-500/10 text-red-300",
    ageLabel,
    message: "This verification should be reviewed before relying on it.",
  };
};

export const getSafeHttpUrl = (urlValue) => {
  if (!urlValue) {
    return "";
  }

  try {
    const url = new URL(String(urlValue));

    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
};

export const getBadgeClasses = (value) => {
  const normalizedValue = normalizeValue(value);

  if (
    normalizedValue === "yes" ||
    normalizedValue === "verified" ||
    normalizedValue === "high"
  ) {
    return "border-green-500/30 bg-green-500/10 text-green-300";
  }

  if (
    normalizedValue === "medium" ||
    normalizedValue === "needs review"
  ) {
    return "border-amber-500/30 bg-amber-500/10 text-amber-300";
  }

  if (normalizedValue === "no" || normalizedValue === "low") {
    return "border-red-500/30 bg-red-500/10 text-red-300";
  }

  return "border-slate-700 bg-slate-800 text-slate-300";
};
