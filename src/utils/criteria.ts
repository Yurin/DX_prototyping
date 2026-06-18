import type { SearchCriteria } from "../types";
import { areaCenters } from "../data/constants";

export function defaultCriteria(): SearchCriteria {
  const today = new Date().toISOString().slice(0, 10);
  return {
    areaName: "吉祥寺本町",
    childAgeMonths: 24,
    requestedDate: today,
    requestedTime: "10:00",
    purpose: "play",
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
