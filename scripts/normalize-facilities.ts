import fs from "node:fs";
import path from "node:path";
import XLSX from "xlsx";
import type { Facility, FacilityCategory, IndoorOutdoor } from "../src/types";

const root = process.cwd();
const input = path.join(root, "data/manual/master_data.xlsx");
const output = path.join(root, "public/data/processed/facilities.json");

function text(value: unknown) {
  return String(value ?? "").trim();
}

function optionalText(value: unknown) {
  const result = text(value);
  return result || undefined;
}

function numberOrUndefined(value: unknown) {
  const result = Number(value);
  return text(value) && Number.isFinite(result) ? result : undefined;
}

function booleanOrUndefined(value: unknown) {
  const result = text(value).toLowerCase();
  if (["true", "1", "yes", "あり", "必要", "対応"].includes(result)) return true;
  if (["false", "0", "no", "なし", "不要", "未対応"].includes(result)) return false;
  return undefined;
}

function list(value: unknown) {
  return text(value)
    .split(/[;,、]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function openingDays(value: unknown) {
  const days = list(value).map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6);
  return days.length ? days : undefined;
}

function normalizeRow(row: Record<string, unknown>): Facility | null {
  const enabled = booleanOrUndefined(row.enabled);
  if (enabled === false) return null;

  const facilityId = text(row.facilityId);
  const name = text(row.name);
  const latitude = Number(row.latitude);
  const longitude = Number(row.longitude);
  if (!facilityId || !name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    console.warn(`skipped incomplete facility: ${facilityId || name || "(blank row)"}`);
    return null;
  }

  return {
    facilityId,
    name,
    category: (text(row.category) || "other") as FacilityCategory,
    purposeTags: list(row.purposeTags),
    address: text(row.address),
    latitude,
    longitude,
    areaName: optionalText(row.areaName),
    targetAgeMinMonths: numberOrUndefined(row.targetAgeMinMonths),
    targetAgeMaxMonths: numberOrUndefined(row.targetAgeMaxMonths),
    openingDays: openingDays(row.openingDays),
    openingTime: optionalText(row.openingTime),
    closingTime: optionalText(row.closingTime),
    indoorOutdoor: (text(row.indoorOutdoor) || "unknown") as IndoorOutdoor,
    reservationRequired: booleanOrUndefined(row.reservationRequired),
    feeDescription: optionalText(row.feeDescription),
    strollerAccessible: booleanOrUndefined(row.strollerAccessible),
    nursingRoom: booleanOrUndefined(row.nursingRoom),
    diaperStation: booleanOrUndefined(row.diaperStation),
    bicycleParking: booleanOrUndefined(row.bicycleParking),
    carParking: booleanOrUndefined(row.carParking),
    phone: optionalText(row.phone),
    websiteUrl: optionalText(row.websiteUrl),
    description: optionalText(row.description),
    sourceName: optionalText(row.sourceName),
    sourceUpdatedAt: optionalText(row.sourceUpdatedAt),
    lastVerifiedAt: optionalText(row.lastVerifiedAt)
  };
}

if (!fs.existsSync(input)) {
  throw new Error("data/manual/master_data.xlsx がありません");
}

const workbook = XLSX.readFile(input);
const sheet = workbook.Sheets["施設"];
if (!sheet) throw new Error("master_data.xlsx に「施設」シートがありません");

const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
const facilities = rows.map(normalizeRow).filter((item): item is Facility => item !== null);
fs.writeFileSync(output, JSON.stringify(facilities, null, 2));
console.log(`wrote ${facilities.length} facilities from data/manual/master_data.xlsx`);
