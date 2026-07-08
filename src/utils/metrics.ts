import type { PolicySimulation } from "../types";

export function safeDivide(numerator: number, denominator: number) {
  return denominator <= 0 ? 0 : numerator / denominator;
}

export function zeroResultRate(zeroResultSearchCount: number, totalSearchCount: number) {
  return safeDivide(zeroResultSearchCount, totalSearchCount);
}

export function facilitySupplyRate(facilityCount: number, childPopulation: number) {
  return safeDivide(facilityCount, childPopulation);
}

export function accessShortageScore(zeroRate: number, childPopulation: number) {
  return zeroRate * Math.max(0, childPopulation);
}

export function simulateZeroResultReduction(
  rows: { areaName: string; zeroCount: number; searchCount: number }[],
  simulation: PolicySimulation
) {
  const reductionByArea = new Map<string, number>();
  simulation.extendedHoursAreas.forEach((areaName) => reductionByArea.set(areaName, (reductionByArea.get(areaName) ?? 0) + 0.25));
  simulation.temporaryOutreachAreas.forEach((areaName) => reductionByArea.set(areaName, (reductionByArea.get(areaName) ?? 0) + 0.35));
  simulation.addPublicFacilityAreas.forEach((areaName) => reductionByArea.set(areaName, (reductionByArea.get(areaName) ?? 0) + 0.2));

  const currentZeroCount = rows.reduce((sum, row) => sum + row.zeroCount, 0);
  const searchCount = rows.reduce((sum, row) => sum + row.searchCount, 0);
  const estimatedZeroCount = rows.reduce((sum, row) => {
    const reduction = Math.min(0.7, reductionByArea.get(row.areaName) ?? 0);
    return sum + row.zeroCount * (1 - reduction);
  }, 0);

  return {
    currentZeroRate: zeroResultRate(currentZeroCount, searchCount),
    estimatedZeroRate: zeroResultRate(estimatedZeroCount, searchCount),
    estimatedReducedZeroCount: Math.max(0, currentZeroCount - estimatedZeroCount)
  };
}
