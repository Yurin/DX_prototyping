import type { FacilityCategory } from "../types";

export const MUSASHINO_CENTER = { latitude: 35.7177, longitude: 139.5661 };

export const areaCenters = [
  { areaName: "吉祥寺本町", latitude: 35.7058, longitude: 139.5796 },
  { areaName: "吉祥寺北町", latitude: 35.7169, longitude: 139.5784 },
  { areaName: "中町", latitude: 35.7069, longitude: 139.5619 },
  { areaName: "西久保", latitude: 35.7137, longitude: 139.5608 },
  { areaName: "境", latitude: 35.7027, longitude: 139.5447 },
  { areaName: "境南町", latitude: 35.6964, longitude: 139.5442 },
  { areaName: "桜堤", latitude: 35.7092, longitude: 139.5362 }
];

export const purposeOptions = [
  { value: "play", label: "親子で遊ぶ" },
  { value: "consultation", label: "相談したい" },
  { value: "temporary_childcare", label: "一時預かり" },
  { value: "park", label: "外で遊ぶ" },
  { value: "medical", label: "健康・医療" }
];

export const weatherOptions = [
  { value: "clear", label: "通常" },
  { value: "rain", label: "雨" },
  { value: "hot", label: "暑い" },
  { value: "cold", label: "寒い" }
] as const;

export const categoryLabels: Record<FacilityCategory, string> = {
  childcare_center: "保育・幼児施設",
  indoor_play: "屋内ひろば",
  park: "公園",
  temporary_childcare: "一時預かり",
  medical: "医療・健康",
  consultation: "相談窓口",
  public_facility: "公共施設",
  other: "その他"
};

export const weekdayLabels = ["日", "月", "火", "水", "木", "金", "土"];
