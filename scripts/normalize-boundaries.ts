import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const input = path.join(root, "data/raw/13203A1968.geojson");
const output = path.join(root, "public/data/processed/area_boundaries.geojson");

if (fs.existsSync(input)) {
  const geojson = JSON.parse(fs.readFileSync(input, "utf8"));
  fs.writeFileSync(output, JSON.stringify(geojson));
  console.log("copied municipal boundary GeoJSON to processed output");
} else {
  fs.writeFileSync(output, JSON.stringify({ type: "FeatureCollection", features: [] }));
  console.log("boundary source missing; wrote empty FeatureCollection");
}
