import Papa from "papaparse";
import type { Facility, PopulationArea } from "../types";

export async function loadFacilities(): Promise<Facility[]> {
  try {
    const response = await fetch("/data/processed/facilities.json");
    if (!response.ok) throw new Error("facilities not found");
    return (await response.json()) as Facility[];
  } catch {
    return [];
  }
}

export async function loadPopulation(): Promise<PopulationArea[]> {
  try {
    const response = await fetch("/data/processed/population_by_age.csv");
    if (!response.ok) throw new Error("population not found");
    const text = await response.text();
    const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
    return parsed.data.map((row) => ({
      areaName: row.areaName,
      age0: Number(row.age0 || 0),
      age1To2: Number(row.age1To2 || 0),
      age3To5: Number(row.age3To5 || 0),
      age0To5: Number(row.age0To5 || 0),
      latitude: Number(row.latitude || 35.71),
      longitude: Number(row.longitude || 139.56)
    }));
  } catch {
    return [];
  }
}
