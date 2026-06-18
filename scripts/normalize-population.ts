import fs from "node:fs";
import path from "node:path";
import XLSX from "xlsx";

const root = process.cwd();
const input = path.join(root, "data/manual/master_data.xlsx");
const output = path.join(root, "public/data/processed/population_by_age.csv");
const headers = ["areaName", "age0", "age1To2", "age3To5", "age0To5", "latitude", "longitude"];

if (!fs.existsSync(input)) {
  fs.writeFileSync(output, `${headers.join(",")}\n`);
  console.log("master_data.xlsx missing; wrote empty population CSV");
  process.exit(0);
}

const workbook = XLSX.readFile(input);
const sheet = workbook.Sheets["人口"];
if (!sheet) throw new Error("master_data.xlsx に「人口」シートがありません");

const sourceRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
const rows = sourceRows
  .filter(
    (row) =>
      String(row.areaName ?? "").trim() &&
      [row.age0, row.age1To2, row.age3To5, row.age0To5].some((value) => String(value ?? "").trim())
  )
  .map((row) => {
    const age0 = Number(row.age0 || 0);
    const age1To2 = Number(row.age1To2 || 0);
    const age3To5 = Number(row.age3To5 || 0);
    const suppliedTotal = Number(row.age0To5);
    return {
      areaName: String(row.areaName).trim(),
      age0,
      age1To2,
      age3To5,
      age0To5: Number.isFinite(suppliedTotal) && String(row.age0To5).trim() ? suppliedTotal : age0 + age1To2 + age3To5,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude)
    };
  })
  .filter((row) => Number.isFinite(row.latitude) && Number.isFinite(row.longitude));

const csv = rows.length
  ? XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(rows, { header: headers }))
  : `${headers.join(",")}\n`;
fs.writeFileSync(output, csv);
console.log(`wrote ${rows.length} population areas from data/manual/master_data.xlsx`);
