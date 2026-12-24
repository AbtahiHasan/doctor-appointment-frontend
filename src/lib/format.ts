/** "2026-12-24T09:00:00.000Z" -> "09:00" */
export function formatTime(iso: string): string {
  return iso.slice(11, 16);
}

function toTimeLabel(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** "09:00:00" -> "9:00 AM" */
export function formatTimeLabel(value: string): string {
  const time = value.includes("T") ? value.slice(11, 19) : value;
  return toTimeLabel(time.slice(0, 5));
}

/** "2026-12-24" (or ISO datetime) -> "Wed, 24 Dec 2026" */
export function formatDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "2026-12-24" -> "24 Dec" */
export function formatDateShort(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "2026-12-24" -> "Wednesday, 24 December 2026" */
export function formatDateLong(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** ISO date (YYYY-MM-DD) for today in local time. */
export function todayISO(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function formatDayLabel(iso: string): string {
  const today = todayISO();
  if (iso === today) return "Today";
  if (iso === addDaysISO(today, 1)) return "Tomorrow";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
  });
}

export function formatDayNumber(iso: string): string {
  return String(Number(iso.slice(8, 10)));
}

export function formatMonthShort(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    month: "short",
  });
}

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Builds the next `count` ISO dates starting today. */
export function upcomingDates(count: number): string[] {
  const start = todayISO();
  return Array.from({ length: count }, (_, index) => addDaysISO(start, index));
}

export function formatFee(fee: string | number | null): string {
  if (fee === null || fee === "") return "Fee on request";
  const amount = typeof fee === "string" ? Number(fee) : fee;
  if (Number.isNaN(amount)) return `৳${fee}`;
  return `৳${amount.toLocaleString("en-US", {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  })}`;
}

export function formatRelativeTime(value: string): string {
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateShort(value);
}

export function isUpcomingAppointment(dateISO: string): boolean {
  return dateISO.slice(0, 10) >= todayISO();
}
