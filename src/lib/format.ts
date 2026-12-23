/** "2026-12-24T09:00:00.000Z" -> "09:00" */
export function formatTime(iso: string): string {
  return iso.slice(11, 16);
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

export function formatFee(fee: string | number | null): string {
  if (fee === null) return "Fee not set";
  return `BDT ${fee}`;
}
