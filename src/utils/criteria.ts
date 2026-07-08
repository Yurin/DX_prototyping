import type { SearchCriteria } from "../types";
import { areaCenters } from "../data/constants";

export function defaultCriteria(): SearchCriteria {
  const initialDateTime = nextHourlyDateTime(new Date());
  return {
    areaName: "吉祥寺本町",
    childAgeMonths: 24,
    requestedDate: initialDateTime.date,
    requestedTime: initialDateTime.time,
    purpose: "play",
    weather: "clear",
    indoorOutdoor: "either",
    transportType: "walk",
    maxDistanceKm: 3,
    reservationFreeOnly: false,
    nursingRoom: false,
    diaperStation: false,
    strollerAccessible: false,
    origin: { latitude: 35.7058, longitude: 139.5796 }
  };
}

export function nextHourlyDateTime(now: Date) {
  const next = new Date(now);
  if (next.getMinutes() > 0 || next.getSeconds() > 0 || next.getMilliseconds() > 0) {
    next.setHours(next.getHours() + 1);
  }
  next.setMinutes(0, 0, 0);
  return {
    date: formatLocalDate(next),
    time: `${String(next.getHours()).padStart(2, "0")}:00`
  };
}

function formatLocalDate(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

export function criteriaFromParams(params: URLSearchParams): SearchCriteria {
  const fallback = defaultCriteria();
  const areaName = params.get("areaName") ?? fallback.areaName;
  const area = areaCenters.find((item) => item.areaName === areaName);
  return {
    ...fallback,
    areaName,
    childAgeMonths: Number(params.get("childAgeMonths") ?? fallback.childAgeMonths),
    requestedDate: params.get("requestedDate") ?? fallback.requestedDate,
    requestedTime: params.get("requestedTime") ?? fallback.requestedTime,
    purpose: params.get("purpose") ?? fallback.purpose,
    weather: (params.get("weather") as SearchCriteria["weather"]) ?? fallback.weather,
    indoorOutdoor: (params.get("indoorOutdoor") as SearchCriteria["indoorOutdoor"]) ?? fallback.indoorOutdoor,
    transportType: (params.get("transportType") as SearchCriteria["transportType"]) ?? fallback.transportType,
    maxDistanceKm: Number(params.get("maxDistanceKm") ?? fallback.maxDistanceKm),
    reservationFreeOnly: params.get("reservationFreeOnly") === "true",
    nursingRoom: params.get("nursingRoom") === "true",
    diaperStation: params.get("diaperStation") === "true",
    strollerAccessible: params.get("strollerAccessible") === "true",
    origin: area ? { latitude: area.latitude, longitude: area.longitude } : fallback.origin
  };
}

export function criteriaToParams(criteria: SearchCriteria) {
  const params = new URLSearchParams();
  Object.entries({
    areaName: criteria.areaName,
    childAgeMonths: String(criteria.childAgeMonths),
    requestedDate: criteria.requestedDate,
    requestedTime: criteria.requestedTime,
    purpose: criteria.purpose,
    weather: criteria.weather,
    indoorOutdoor: criteria.indoorOutdoor,
    transportType: criteria.transportType,
    maxDistanceKm: String(criteria.maxDistanceKm),
    reservationFreeOnly: String(criteria.reservationFreeOnly),
    nursingRoom: String(criteria.nursingRoom),
    diaperStation: String(criteria.diaperStation),
    strollerAccessible: String(criteria.strollerAccessible)
  }).forEach(([key, value]) => params.set(key, value ?? ""));
  return params.toString();
}
