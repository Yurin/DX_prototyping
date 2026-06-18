import type { Facility } from "../types";

export function isFacilityOpen(facility: Facility, dateText: string, timeText: string) {
  if (!facility.openingDays?.length || !facility.openingTime || !facility.closingTime) {
    return true;
  }
  const date = new Date(`${dateText}T${timeText || "12:00"}:00`);
  const day = Number.isNaN(date.getTime()) ? new Date().getDay() : date.getDay();
  if (!facility.openingDays.includes(day)) {
    return false;
  }
  const current = toMinutes(timeText || "12:00");
  return current >= toMinutes(facility.openingTime) && current <= toMinutes(facility.closingTime);
}

export function toMinutes(timeText: string) {
  const [hour = "0", minute = "0"] = timeText.split(":");
  return Number(hour) * 60 + Number(minute);
}
