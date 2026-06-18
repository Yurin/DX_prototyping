const kanjiNumbers: Record<string, string> = {
  一: "1",
  二: "2",
  三: "3",
  四: "4",
  五: "5",
  六: "6",
  七: "7",
  八: "8",
  九: "9"
};

export function normalizeAreaName(value: string) {
  return value
    .normalize("NFKC")
    .replace(/^東京都/, "")
    .replace(/^武蔵野市/, "")
    .replace(/\s+/g, "")
    .replace(/[一二三四五六七八九]丁目/g, (match) => `${kanjiNumbers[match[0]]}丁目`)
    .trim();
}
