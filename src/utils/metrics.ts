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
