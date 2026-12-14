export const SITE_TIMEZONE = process.env.SITE_TIMEZONE || "Asia/Shanghai";
export const SITE_UTC_OFFSET_MINUTES = Number(
  process.env.SITE_UTC_OFFSET_MINUTES || 480
);

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("sv-SE", {
      timeZone: SITE_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
      d.getDate()
    )} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
}

export function formatDate(value: Date | string | null | undefined): string {
  return formatDateTime(value).slice(0, 10);
}

/** 返回站点时区下的 YYYY-MM-DD / YYYY-MM */
function siteParts(value: Date | string) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SITE_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value || "";
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function getMonthKey(value: Date | string): string {
  const p = siteParts(value);
  return p ? `${p.year}-${p.month}` : "";
}

export function getYearMonth(value: Date | string): {
  year: string;
  month: string;
} {
  const p = siteParts(value);
  return p ? { year: p.year, month: p.month } : { year: "", month: "" };
}

/**
 * 解析不带时区的时间字符串，按站点时区（默认东八区）理解。
 * 例如后台 datetime-local 的 "2026-11-20T10:00" => 2026-11-20T10:00+08:00
 */
export function parseSiteDateTime(value: string): Date {
  const s = value.trim().replace(" ", "T");
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(s)) return new Date(s);
  const sign = SITE_UTC_OFFSET_MINUTES >= 0 ? "+" : "-";
  const abs = Math.abs(SITE_UTC_OFFSET_MINUTES);
  const offset = `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
  return new Date(`${s}${offset}`);
}

/** 给定 YYYY-MM，返回站点时区下该月的 UTC 起止时间 [start, end) */
export function getMonthRange(month: string): [Date, Date] | null {
  const match = month.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const m = Number(match[2]);
  if (m < 1 || m > 12) return null;
  const start = parseSiteDateTime(`${year}-${pad(m)}-01T00:00:00`);
  const nextYear = m === 12 ? year + 1 : year;
  const nextMonth = m === 12 ? 1 : m + 1;
  const end = parseSiteDateTime(`${nextYear}-${pad(nextMonth)}-01T00:00:00`);
  return [start, end];
}
