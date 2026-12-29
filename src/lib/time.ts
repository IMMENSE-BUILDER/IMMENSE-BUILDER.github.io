export const CANONICAL_TIME_ZONE = "Asia/Kolkata";
export const CANONICAL_TZ_LABEL = "IST";
export const CANONICAL_UTC_OFFSET = "UTC+5:30";

export interface GlobalClockSnapshot {
  hourStr: string;
  minuteStr: string;
  secondStr: string;
  period: string;
  hour24: number;
  hour12: number;
  minute: number;
  second: number;
  dateLabel: string;
}

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: CANONICAL_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

const hour24Formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: CANONICAL_TIME_ZONE,
  hour: "2-digit",
  hour12: false,
});

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CANONICAL_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const shortTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: CANONICAL_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export function getCanonicalClock(now: Date = new Date()): GlobalClockSnapshot {
  const parts = timeFormatter.formatToParts(now);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const hourStr = pick("hour");
  const minuteStr = pick("minute");
  const secondStr = pick("second");
  const period = pick("dayPeriod");
  const hour24 = Number(hour24Formatter.format(now)) % 24;

  return {
    hourStr,
    minuteStr,
    secondStr,
    period,
    hour24,
    hour12: parseInt(hourStr, 10) || 12,
    minute: parseInt(minuteStr, 10) || 0,
    second: parseInt(secondStr, 10) || 0,
    dateLabel: dateFormatter.format(now),
  };
}

export function getCanonicalGreeting(now: Date = new Date()): string {
  const { hour24 } = getCanonicalClock(now);
  if (hour24 >= 5 && hour24 < 12) return "Good morning";
  if (hour24 >= 12 && hour24 < 17) return "Good afternoon";
  if (hour24 >= 17 && hour24 < 22) return "Good evening";
  return "Hello";
}

export function formatSyncTimeIST(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${shortTimeFormatter.format(d)} ${CANONICAL_TZ_LABEL}`;
}

export function formatPeriodFromIso(createdIso?: string, pushedIso?: string): string {
  if (!pushedIso) return "";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const p = new Date(pushedIso);
  if (Number.isNaN(p.getTime())) return "";
  const pLabel = `${months[p.getUTCMonth()]} ${p.getUTCFullYear()}`;
  if (!createdIso) return pLabel;
  const c = new Date(createdIso);
  if (Number.isNaN(c.getTime())) return pLabel;
  if (c.getUTCFullYear() === p.getUTCFullYear() && c.getUTCMonth() === p.getUTCMonth()) {
    return pLabel;
  }
  if (c.getUTCFullYear() === p.getUTCFullYear()) {
    return `${months[c.getUTCMonth()]} – ${pLabel}`;
  }
  return `${months[c.getUTCMonth()]} ${c.getUTCFullYear()} – ${pLabel}`;
}
