export type FacilityCategory =
  | "childcare_center"
  | "indoor_play"
  | "park"
  | "temporary_childcare"
  | "medical"
  | "consultation"
  | "public_facility"
  | "other";

export type IndoorOutdoor = "indoor" | "outdoor" | "both" | "unknown";

export interface Facility {
  facilityId: string;
  name: string;
  category: FacilityCategory;
  purposeTags: string[];
  address: string;
  latitude: number;
  longitude: number;
  areaName?: string;
  targetAgeMinMonths?: number;
  targetAgeMaxMonths?: number;
  openingDays?: number[];
  openingTime?: string;
  closingTime?: string;
  indoorOutdoor: IndoorOutdoor;
  reservationRequired?: boolean;
  feeDescription?: string;
  strollerAccessible?: boolean;
  nursingRoom?: boolean;
  diaperStation?: boolean;
  bicycleParking?: boolean;
  carParking?: boolean;
  phone?: string;
  websiteUrl?: string;
  description?: string;
  sourceName?: string;
  sourceUpdatedAt?: string;
  lastVerifiedAt?: string;
}

export interface SearchLog {
  searchId: string;
  searchedAt: string;
  areaName?: string;
  childAgeGroup?: "0" | "1-2" | "3-5";
  purpose?: string;
  requestedDate?: string;
  requestedTimeSlot?: "morning" | "afternoon" | "evening";
  transportType?: "walk" | "stroller" | "bicycle" | "public_transport" | "car";
  weather?: "clear" | "rain" | "hot" | "cold";
  indoorOutdoor?: "indoor" | "outdoor" | "either";
  maxDistanceKm?: number;
  resultCount: number;
  selectedFacilityId?: string;
  selected: boolean;
}

export interface SearchCriteria {
  areaName?: string;
  childAgeMonths: number;
  requestedDate: string;
  requestedTime: string;
  purpose: string;
  weather: NonNullable<SearchLog["weather"]>;
  indoorOutdoor: "indoor" | "outdoor" | "either";
  transportType: SearchLog["transportType"];
  maxDistanceKm: number;
  reservationFreeOnly: boolean;
  nursingRoom: boolean;
  diaperStation: boolean;
  strollerAccessible: boolean;
  origin: {
    latitude: number;
    longitude: number;
  };
}

export interface PolicySimulation {
  extendedHoursAreas: string[];
  temporaryOutreachAreas: string[];
  addPublicFacilityAreas: string[];
}

export interface FacilitySearchResult {
  facility: Facility;
  distanceKm: number;
  travelMinutes: number;
  score: number;
  reasons: string[];
  openNow: boolean;
}

export interface PopulationArea {
  areaName: string;
  age0: number;
  age1To2: number;
  age3To5: number;
  age0To5: number;
  latitude: number;
  longitude: number;
}
