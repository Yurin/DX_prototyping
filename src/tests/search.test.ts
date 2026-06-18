import { describe, expect, it } from "vitest";
import type { Facility } from "../types";
import { searchFacilities, buildRelaxationSuggestions, matchesAge, matchesIndoorOutdoor } from "../services/search";
import { defaultCriteria } from "../utils/criteria";
import { haversineDistanceKm } from "../utils/distance";
import { isFacilityOpen } from "../utils/opening";
import { normalizeAreaName } from "../utils/area";
import { accessShortageScore, facilitySupplyRate, safeDivide, zeroResultRate } from "../utils/metrics";
import { formatAge, formatAgeRange } from "../utils/age";

const testFacilities: Facility[] = [
  {
    facilityId: "test-indoor",
    name: "テスト屋内施設",
    category: "indoor_play",
    purposeTags: ["play", "consultation"],
    address: "武蔵野市吉祥寺本町",
    latitude: 35.7059,
    longitude: 139.5795,
    areaName: "吉祥寺本町",
    targetAgeMinMonths: 0,
    targetAgeMaxMonths: 72,
    openingDays: [1, 2, 3, 4, 5, 6],
    openingTime: "09:30",
    closingTime: "17:00",
    indoorOutdoor: "indoor",
    reservationRequired: false,
    nursingRoom: true,
    diaperStation: true,
    strollerAccessible: true
  },
  {
    facilityId: "test-park",
    name: "テスト公園",
    category: "park",
    purposeTags: ["play", "park"],
    address: "武蔵野市桜堤",
    latitude: 35.709,
    longitude: 139.5364,
    areaName: "桜堤",
    targetAgeMinMonths: 12,
    targetAgeMaxMonths: 120,
    openingDays: [0, 1, 2, 3, 4, 5, 6],
    openingTime: "06:00",
    closingTime: "18:00",
    indoorOutdoor: "outdoor",
    reservationRequired: false
  }
];

describe("facility search", () => {
  it("filters by age", () => {
    const park = testFacilities[1];
    expect(matchesAge(park, 6)).toBe(false);
    expect(matchesAge(park, 24)).toBe(true);
  });

  it("checks opening day and time", () => {
    const facility = testFacilities[0];
    expect(isFacilityOpen(facility, "2026-06-17", "10:00")).toBe(true);
    expect(isFacilityOpen(facility, "2026-06-17", "19:00")).toBe(false);
  });

  it("calculates distance", () => {
    const distance = haversineDistanceKm({ latitude: 35.7058, longitude: 139.5796 }, { latitude: 35.7068, longitude: 139.5796 });
    expect(distance).toBeGreaterThan(0.09);
    expect(distance).toBeLessThan(0.13);
  });

  it("matches indoor and outdoor conditions", () => {
    expect(matchesIndoorOutdoor(testFacilities[0], "indoor")).toBe(true);
    expect(matchesIndoorOutdoor(testFacilities[0], "outdoor")).toBe(false);
    expect(matchesIndoorOutdoor(testFacilities[0], "either")).toBe(true);
  });

  it("suggests relaxed conditions when no results", () => {
    const suggestions = buildRelaxationSuggestions(testFacilities, {
      ...defaultCriteria(),
      requestedTime: "23:00",
      maxDistanceKm: 0.1,
      nursingRoom: true,
      diaperStation: true
    });
    expect(suggestions).toHaveLength(5);
  });

  it("returns matching facilities for default criteria", () => {
    const results = searchFacilities(testFacilities, defaultCriteria());
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].score).toBeGreaterThan(50);
  });
});

describe("admin utilities", () => {
  it("normalizes area names", () => {
    expect(normalizeAreaName("東京都武蔵野市 吉祥寺本町一丁目")).toBe("吉祥寺本町1丁目");
    expect(normalizeAreaName("武蔵野市境南町 ２丁目")).toBe("境南町2丁目");
  });

  it("calculates metrics and prevents division by zero", () => {
    expect(safeDivide(3, 0)).toBe(0);
    expect(zeroResultRate(2, 4)).toBe(0.5);
    expect(facilitySupplyRate(2, 100)).toBe(0.02);
    expect(accessShortageScore(0.25, 200)).toBe(50);
  });
});

describe("age display", () => {
  it("formats months as an easy-to-read age", () => {
    expect(formatAge(8)).toBe("生後8か月");
    expect(formatAge(60)).toBe("5歳");
    expect(formatAge(63)).toBe("5歳3か月");
    expect(formatAgeRange(6, 72)).toBe("生後6か月〜6歳");
  });
});
