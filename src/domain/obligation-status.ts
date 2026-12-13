import type { IsoDate } from "./iso-date";

export type ObligationStatus = "upToDate" | "dueSoon" | "overdue";

export const DUE_SOON_THRESHOLD_DAYS = 30;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcDayNumber(date: IsoDate): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / MILLISECONDS_PER_DAY;
}

export function obligationStatus({
  dueDate,
  today,
}: {
  dueDate: IsoDate;
  today: IsoDate;
}): ObligationStatus {
  const daysRemaining = toUtcDayNumber(dueDate) - toUtcDayNumber(today);

  if (daysRemaining < 0) return "overdue";
  if (daysRemaining <= DUE_SOON_THRESHOLD_DAYS) return "dueSoon";
  return "upToDate";
}
