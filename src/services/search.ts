import type { Facility, FacilitySearchResult, SearchCriteria } from "../types";
import { haversineDistanceKm, estimateTravelMinutes } from "../utils/distance";
import { isFacilityOpen } from "../utils/opening";

export function searchFacilities(facilities: Facility[], criteria: SearchCriteria): FacilitySearchResult[] {
  return facilities
    .map((facility) => scoreFacility(facility, criteria))
    .filter((result) => passesRequired(result, criteria))
    .sort((a, b) => b.score - a.score || a.distanceKm - b.distanceKm);
}

export function scoreFacility(facility: Facility, criteria: SearchCriteria): FacilitySearchResult {
  const distanceKm = haversineDistanceKm(criteria.origin, {
    latitude: facility.latitude,
    longitude: facility.longitude
  });
  const openNow = isFacilityOpen(facility, criteria.requestedDate, criteria.requestedTime);
  const reasons: string[] = [];
  let points = 30;

  if (matchesAge(facility, criteria.childAgeMonths)) {
    points += 15;
    reasons.push("対象年齢");
  }
  if (openNow) {
    points += 10;
    reasons.push("開館時間");
  }
  if (matchesIndoorOutdoor(facility, criteria.indoorOutdoor)) {
    points += 10;
    reasons.push(criteria.indoorOutdoor === "outdoor" ? "屋外" : criteria.indoorOutdoor === "indoor" ? "屋内" : "屋内外");
  }
  if (matchesWeather(facility, criteria.weather)) {
    points += criteria.weather === "clear" ? 0 : 8;
    if (criteria.weather !== "clear") reasons.push("天候に合う");
  }
  if (facility.purposeTags.includes(criteria.purpose)) {
    points += 15;
    reasons.push("利用目的");
  }
  if (!criteria.reservationFreeOnly || !facility.reservationRequired) {
    points += 5;
    if (criteria.reservationFreeOnly) reasons.push("予約不要");
  }
  if (!criteria.nursingRoom || facility.nursingRoom) {
    points += criteria.nursingRoom ? 5 : 0;
    if (criteria.nursingRoom) reasons.push("授乳室");
  }
  if (!criteria.diaperStation || facility.diaperStation) {
    points += criteria.diaperStation ? 5 : 0;
    if (criteria.diaperStation) reasons.push("おむつ交換台");
  }
  if (!criteria.strollerAccessible || facility.strollerAccessible) {
    points += criteria.strollerAccessible ? 5 : 0;
    if (criteria.strollerAccessible) reasons.push("ベビーカー対応");
  }
  if (distanceKm <= criteria.maxDistanceKm) points += 5;

  return {
    facility,
    distanceKm,
    travelMinutes: estimateTravelMinutes(distanceKm, criteria.transportType),
    score: Math.min(100, Math.round(points)),
    reasons,
    openNow
  };
}

function passesRequired(result: FacilitySearchResult, criteria: SearchCriteria) {
  const hasConfirmedOpeningHours = Boolean(
    result.facility.openingDays?.length &&
    result.facility.openingTime &&
    result.facility.closingTime
  );
  return (
    matchesAge(result.facility, criteria.childAgeMonths) &&
    matchesIndoorOutdoor(result.facility, criteria.indoorOutdoor) &&
    matchesWeather(result.facility, criteria.weather) &&
    (!hasConfirmedOpeningHours || result.openNow) &&
    result.distanceKm <= criteria.maxDistanceKm &&
    (!criteria.reservationFreeOnly || !result.facility.reservationRequired) &&
    (!criteria.nursingRoom || result.facility.nursingRoom) &&
    (!criteria.diaperStation || result.facility.diaperStation)
  );
}

export function matchesWeather(facility: Facility, weather: SearchCriteria["weather"]) {
  if (weather === "clear") return true;
  if (weather === "rain" || weather === "hot" || weather === "cold") {
    return facility.indoorOutdoor === "indoor" || facility.indoorOutdoor === "both" || facility.indoorOutdoor === "unknown";
  }
  return true;
}

export function matchesAge(facility: Facility, childAgeMonths: number) {
  const min = facility.targetAgeMinMonths ?? 0;
  const max = facility.targetAgeMaxMonths ?? 240;
  return childAgeMonths >= min && childAgeMonths <= max;
}

export function matchesIndoorOutdoor(facility: Facility, requested: SearchCriteria["indoorOutdoor"]) {
  if (requested === "either") return true;
  return facility.indoorOutdoor === requested || facility.indoorOutdoor === "both" || facility.indoorOutdoor === "unknown";
}

export function buildRelaxationSuggestions(facilities: Facility[], criteria: SearchCriteria) {
  const wider = searchFacilities(facilities, { ...criteria, maxDistanceKm: criteria.maxDistanceKm + 2 });
  const either = searchFacilities(facilities, { ...criteria, indoorOutdoor: "either" });
  const later = searchFacilities(facilities, { ...criteria, requestedTime: "10:00" });
  const noEquipment = searchFacilities(facilities, { ...criteria, nursingRoom: false, diaperStation: false });
  const weatherRelaxed = searchFacilities(facilities, { ...criteria, weather: "clear", indoorOutdoor: "either" });
  return [
    `移動範囲を約2km広げると${wider.length}件見つかります。`,
    `屋内・屋外条件を緩めると${either.length}件見つかります。`,
    `時間条件を午前10時に変えると${later.length}件見つかります。`,
    `設備条件を外すと${noEquipment.length}件見つかります。`,
    `天候条件を外すと${weatherRelaxed.length}件見つかります。`,
    "オンライン相談や電話相談など、直接支援につながる窓口も確認できます。"
  ];
}
