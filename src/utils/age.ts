export function formatAge(months: number) {
  const safeMonths = Math.max(0, Math.round(months));
  const years = Math.floor(safeMonths / 12);
  const remainingMonths = safeMonths % 12;

  if (years === 0) return `生後${remainingMonths}か月`;
  if (remainingMonths === 0) return `${years}歳`;
  return `${years}歳${remainingMonths}か月`;
}

export function formatAgeRange(minMonths = 0, maxMonths = 240) {
  return `${formatAge(minMonths)}〜${formatAge(maxMonths)}`;
}
