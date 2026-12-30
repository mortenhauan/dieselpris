import { isoDateToUtcNoonMs } from "@/lib/chart-time-axis";

const shortDateUtcFormatter = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
  year: "numeric",
});

const shortDateOsloFormatter = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Oslo",
  year: "numeric",
});

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/u;

/** Formats YYYY-MM-DD or ISO timestamps as Norwegian short dates, e.g. "29. des. 2026". */
export const formatNbShortDate = function formatNbShortDate(
  isoOrYmd: string | null | undefined
): string {
  if (!isoOrYmd) {
    return "—";
  }
  const trimmed = isoOrYmd.trim();
  if (YMD_RE.test(trimmed)) {
    const ms = isoDateToUtcNoonMs(trimmed);
    return Number.isFinite(ms)
      ? shortDateUtcFormatter.format(new Date(ms))
      : trimmed;
  }
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) {
    return trimmed;
  }
  return shortDateOsloFormatter.format(d);
};

export const formatNbKr = function formatNbKr(
  value: number,
  fractionDigits = 2
): string {
  return value.toLocaleString("nb-NO", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  });
};

export const formatNbKrPerLiter = function formatNbKrPerLiter(
  value: number
): string {
  return `${formatNbKr(value, 2)}\u00A0kr/l`;
};

export const formatNbPercent = function formatNbPercent(
  value: number,
  fractionDigits = 2
): string {
  return `${value.toLocaleString("nb-NO", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  })}\u00A0%`;
};

export const formatNbUsdPerTon = function formatNbUsdPerTon(
  value: number
): string {
  return `${Math.round(value).toLocaleString("nb-NO", {
    maximumFractionDigits: 0,
  })}\u00A0USD/tonn`;
};
