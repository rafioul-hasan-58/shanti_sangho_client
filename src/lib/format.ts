import { format, parseISO, isValid } from "date-fns";

/**
 * Format an integer or numeric value in Bangladeshi Taka currency.
 * Always renders with tabular numbers and the '৳ ' prefix: e.g. "৳ 12,500"
 */
export function formatMoney(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") {
    return "৳ 0";
  }

  const numericValue = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(numericValue)) {
    return "৳ 0";
  }

  // Format as integer in taka according to Bangladeshi numbering locale (e.g. 1,00,000 / 10,000)
  const formatted = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.abs(numericValue));

  if (numericValue < 0) {
    return `-৳ ${formatted}`;
  }

  return `৳ ${formatted}`;
}

/**
 * Format a date string or Date object safely with fallback.
 * Default format: "dd MMM yyyy" (e.g. "21 Nov 2026")
 */
export function formatDate(
  date: string | Date | null | undefined,
  pattern: string = "dd MMM yyyy"
): string {
  if (!date) return "—";

  try {
    const d = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(d)) {
      // Fallback if ISO parse failed (e.g. standard Date constructor string)
      const fallbackDate = new Date(date);
      if (isValid(fallbackDate)) {
        return format(fallbackDate, pattern);
      }
      return "—";
    }
    return format(d, pattern);
  } catch {
    return "—";
  }
}

/**
 * Format an ISO date or timestamp into a short month label: e.g. "Nov 2026" or "Nov '26"
 */
export function formatMonthYear(date: string | Date | null | undefined): string {
  return formatDate(date, "MMM yyyy");
}

/**
 * Format a fund category enum (e.g. "IFTER_MAHFIL", "OWAJ", "SPORTS") into a user-friendly label.
 */
export function formatFundCategory(
  category: string | null | undefined,
  isBn: boolean = false
): string {
  if (!category) return isBn ? "অন্যান্য" : "Other";
  const norm = category.toUpperCase().trim();
  switch (norm) {
    case "IFTER_MAHFIL":
      return isBn ? "ইফতার মাহফিল" : "Iftar Mahfil";
    case "OWAJ":
      return isBn ? "ওয়াজ মাহফিল" : "Owaj Mahfil";
    case "SPORTS":
      return isBn ? "খেলাধুলা" : "Sports";
    case "FOOTBALL":
      return isBn ? "ফুটবল" : "Football";
    case "GPL":
      return isBn ? "জিপিএল" : "GPL";
    case "OTHERS":
    case "OTHER":
      return isBn ? "অন্যান্য" : "Others";
    default:
      return norm
        .split("_")
        .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
        .join(" ");
  }
}

/**
 * Format registration timestamp into user-friendly format: e.g. "2:30 am 25 Nov"
 * Handles Bengali conversion when isBn is true: e.g. "২:৩০ am ২৫ নভে"
 */
export function formatRegistrationTime(
  dateInput: string | Date | null | undefined,
  isBn: boolean = false
): string {
  if (!dateInput) return "—";
  try {
    const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (!d || isNaN(d.getTime())) return "—";

    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const minStr = minutes < 10 ? `0${minutes}` : `${minutes}`;

    const day = d.getDate();
    const monthEn = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ][d.getMonth()];
    const monthBn = [
      "জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন",
      "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে",
    ][d.getMonth()];

    if (isBn) {
      const toBn = (n: number | string) =>
        String(n).replace(/\d/g, (c) => "০১২৩৪৫৬৭৮৯"[parseInt(c, 10)]);
      return `${toBn(hours)}:${toBn(minStr)} ${ampm} ${toBn(day)} ${monthBn}`;
    }

    return `${hours}:${minStr} ${ampm} ${day} ${monthEn}`;
  } catch {
    return "—";
  }
}

/**
 * Extract a "yyyy-MM-dd" value from an ISO DateTime string or Date for `<input type="date">`.
 */
export function toDateInputValue(value?: string | Date | null): string {
  if (!value) return "";
  if (value instanceof Date) {
    return isValid(value) ? value.toISOString().slice(0, 10) : "";
  }
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}

/**
 * Normalize a date input ("yyyy-MM-dd" or ISO string) into an ISO-8601 DateTime string
 * for Prisma `DateTime?`, or `null` when empty.
 */
export function toIsoDateTimeOrNull(value?: string | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split("-").map(Number);
    const utc = new Date(Date.UTC(year, month - 1, day));
    if (
      utc.getUTCFullYear() === year &&
      utc.getUTCMonth() === month - 1 &&
      utc.getUTCDate() === day
    ) {
      return `${trimmed}T00:00:00.000Z`;
    }
    return null;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/**
 * Format a nullable `dateOfBirth` ISO DateTime string without timezone day-shift.
 */
export function formatDateOfBirth(
  value?: string | null,
  isBn: boolean = false
): string {
  if (!value || typeof value !== "string") return "—";
  const trimmed = value.trim();
  if (!trimmed) return "—";

  let utcDate: Date;
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const [year, month, day] = trimmed.slice(0, 10).split("-").map(Number);
    utcDate = new Date(Date.UTC(year, month - 1, day));
  } else {
    utcDate = new Date(trimmed);
  }

  if (Number.isNaN(utcDate.getTime())) return "—";
  return utcDate.toLocaleDateString(isBn ? "bn-BD" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
