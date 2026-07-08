import type { SearchCriteria, SearchLog } from "../types";

const favoriteKey = "kosodate-access:favorites";
const logKey = "kosodate-access:search-logs";
const lastSearchKey = "kosodate-access:last-search-id";

export function getFavoriteIds() {
  return readJson<string[]>(favoriteKey, []);
}

export function toggleFavorite(facilityId: string) {
  const current = new Set(getFavoriteIds());
  if (current.has(facilityId)) current.delete(facilityId);
  else current.add(facilityId);
  localStorage.setItem(favoriteKey, JSON.stringify([...current]));
  return [...current];
}

export function saveSearchLog(criteria: SearchCriteria, resultCount: number) {
  const logs = getSearchLogs();
  const searchId = `local-${Date.now()}`;
  const log: SearchLog = {
    searchId,
    searchedAt: new Date().toISOString(),
    areaName: criteria.areaName,
    childAgeGroup: criteria.childAgeMonths < 12 ? "0" : criteria.childAgeMonths < 36 ? "1-2" : "3-5",
    purpose: criteria.purpose,
    requestedDate: criteria.requestedDate,
    requestedTimeSlot: toTimeSlot(criteria.requestedTime),
    transportType: criteria.transportType,
    weather: criteria.weather,
    indoorOutdoor: criteria.indoorOutdoor,
    maxDistanceKm: criteria.maxDistanceKm,
    resultCount,
    selected: false
  };
  localStorage.setItem(logKey, JSON.stringify([log, ...logs].slice(0, 200)));
  localStorage.setItem(lastSearchKey, searchId);
  return log;
}

export function markSelectedFacility(facilityId: string) {
  const lastSearchId = localStorage.getItem(lastSearchKey);
  const logs = getSearchLogs().map((log) =>
    log.searchId === lastSearchId ? { ...log, selected: true, selectedFacilityId: facilityId } : log
  );
  localStorage.setItem(logKey, JSON.stringify(logs));
}

export function getSearchLogs() {
  return readJson<SearchLog[]>(logKey, []);
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toTimeSlot(timeText: string): SearchLog["requestedTimeSlot"] {
  const hour = Number(timeText.split(":")[0]);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
