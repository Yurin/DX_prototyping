import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import XLSX from "xlsx";

type DbfRow = string[];

const root = process.cwd();
const output = path.join(root, "data/manual/master_data.xlsx");
const supportZip = path.join(root, "data/raw/2_1_2kosodatesiensisetu.zip");
const childcareZip = path.join(root, "data/raw/2_1_1hoikujo_youchien.zip");
const force = process.argv.includes("--force");

if (fs.existsSync(output) && !force) {
  throw new Error("data/manual/master_data.xlsx は既にあります。上書きする場合は --force を付けてください");
}

function archiveEntry(zipPath: string, pattern: string) {
  return execFileSync("unzip", ["-p", zipPath, pattern], { maxBuffer: 20 * 1024 * 1024 });
}

function parseDbf(buffer: Buffer): DbfRow[] {
  const recordCount = buffer.readUInt32LE(4);
  const headerLength = buffer.readUInt16LE(8);
  const recordLength = buffer.readUInt16LE(10);
  const fieldLengths: number[] = [];
  for (let offset = 32; buffer[offset] !== 0x0d; offset += 32) fieldLengths.push(buffer[offset + 16]);

  const decoder = new TextDecoder("shift_jis");
  return Array.from({ length: recordCount }, (_, index) => {
    let offset = headerLength + index * recordLength + 1;
    return fieldLengths.map((length) => {
      const value = decoder.decode(buffer.subarray(offset, offset + length)).trim();
      offset += length;
      return value;
    });
  });
}

function parsePointShp(buffer: Buffer) {
  const points: Array<{ latitude: number; longitude: number }> = [];
  let offset = 100;
  while (offset + 28 <= buffer.length) {
    const contentLength = buffer.readInt32BE(offset + 4) * 2;
    const shapeType = buffer.readInt32LE(offset + 8);
    if (shapeType === 1) {
      points.push({
        longitude: buffer.readDoubleLE(offset + 12),
        latitude: buffer.readDoubleLE(offset + 20)
      });
    }
    offset += 8 + contentLength;
  }
  return points;
}

const areaNames = [
  "吉祥寺南町",
  "吉祥寺東町",
  "吉祥寺本町",
  "吉祥寺北町",
  "境南町",
  "御殿山",
  "西久保",
  "八幡町",
  "桜堤",
  "関前",
  "中町",
  "緑町",
  "境"
];

function areaFromAddress(address: string) {
  return areaNames.find((name) => address.includes(name)) ?? "";
}

function supportCategory(type: string) {
  if (type.includes("一時保育")) return "temporary_childcare";
  if (type.includes("病児") || type.includes("病後児")) return "medical";
  if (type.includes("ファミリー")) return "consultation";
  return "indoor_play";
}

function supportPurposes(type: string) {
  if (type.includes("一時保育")) return "temporary_childcare";
  if (type.includes("病児") || type.includes("病後児")) return "medical";
  if (type.includes("ファミリー")) return "consultation";
  return "play;consultation";
}

function slugPart(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[^a-zA-Z0-9一-龠ぁ-んァ-ヶ]+/g, "-")
    .replace(/^-|-$/g, "");
}

const supportRows = parseDbf(archiveEntry(supportZip, "*.dbf"));
const supportPoints = parsePointShp(archiveEntry(supportZip, "*.shp"));
const childcareRows = parseDbf(archiveEntry(childcareZip, "*.dbf"));
const childcarePoints = parsePointShp(archiveEntry(childcareZip, "*.shp"));

const supportFacilities = supportRows.map((row, index) => {
  const [no, type, name, address] = row;
  const point = supportPoints[index];
  return {
    enabled: true,
    facilityId: `official-support-${slugPart(type)}-${Number(no)}`,
    name,
    category: supportCategory(type),
    purposeTags: supportPurposes(type),
    address,
    latitude: point?.latitude ?? "",
    longitude: point?.longitude ?? "",
    areaName: areaFromAddress(address),
    targetAgeMinMonths: "",
    targetAgeMaxMonths: "",
    openingDays: "",
    openingTime: "",
    closingTime: "",
    indoorOutdoor: "indoor",
    reservationRequired: "",
    feeDescription: "",
    strollerAccessible: "",
    nursingRoom: "",
    diaperStation: "",
    bicycleParking: "",
    carParking: "",
    phone: "",
    websiteUrl: "",
    description: `${type}。利用条件は公式情報で要確認。`,
    sourceName: "武蔵野市オープンデータ（子育て支援施設）",
    sourceUpdatedAt: "2018-08-06",
    lastVerifiedAt: ""
  };
});

const childcareFacilities = childcareRows.map((row, index) => {
  const [no, type, name, phone, capacity] = row;
  const point = childcarePoints[index];
  return {
    enabled: false,
    facilityId: `official-childcare-${Number(no)}-${slugPart(name)}`,
    name,
    category: "childcare_center",
    purposeTags: "",
    address: "",
    latitude: point?.latitude ?? "",
    longitude: point?.longitude ?? "",
    areaName: "",
    targetAgeMinMonths: "",
    targetAgeMaxMonths: "",
    openingDays: "",
    openingTime: "",
    closingTime: "",
    indoorOutdoor: "indoor",
    reservationRequired: "",
    feeDescription: "",
    strollerAccessible: "",
    nursingRoom: "",
    diaperStation: "",
    bicycleParking: "",
    carParking: "",
    phone: phone ? `0422-${phone}` : "",
    websiteUrl: "",
    description: `${type}（定員 ${capacity || "未確認"}人）。一般利用できる施設か確認後に enabled を true にしてください。`,
    sourceName: "武蔵野市オープンデータ（保育所・幼稚園等）",
    sourceUpdatedAt: "2018-08-06",
    lastVerifiedAt: ""
  };
});

const areaCenters = [
  ["吉祥寺東町", 35.7093, 139.585],
  ["吉祥寺南町", 35.6978, 139.584],
  ["御殿山", 35.7005, 139.573],
  ["吉祥寺本町", 35.7058, 139.5796],
  ["吉祥寺北町", 35.7169, 139.5784],
  ["中町", 35.7069, 139.5619],
  ["西久保", 35.7137, 139.5608],
  ["緑町", 35.7172, 139.565],
  ["八幡町", 35.717, 139.554],
  ["関前", 35.714, 139.548],
  ["境", 35.7027, 139.5447],
  ["境南町", 35.6964, 139.5442],
  ["桜堤", 35.7092, 139.5362]
].map(([areaName, latitude, longitude]) => ({
  areaName,
  age0: "",
  age1To2: "",
  age3To5: "",
  age0To5: "",
  latitude,
  longitude,
  sourceName: "",
  sourceUpdatedAt: "",
  notes: "町丁別0〜5歳人口を確認して入力"
}));

const instructions = [
  ["実データ入力マスター", ""],
  ["使い方", "「施設」と「人口」シートを編集後、npm run prepare:data を実行します。"],
  ["施設", "enabled=true の行だけがアプリに出ます。2018年の公的データを初期値にしているため、利用条件と現況を必ず確認してください。"],
  ["開館曜日", "日=0、月=1、火=2、水=3、木=4、金=5、土=6。例: 1;2;3;4;5"],
  ["複数の利用目的", "play;consultation のようにセミコロンで区切ります。"],
  ["未確認項目", "空欄のままにします。false と入力すると「なし／不要」として扱われます。"],
  ["人口", "町丁別の age0、age1To2、age3To5 を入力します。根拠資料名と更新日も残してください。"],
  ["注意", "検索結果の表示前に lastVerifiedAt を入力し、公式URLを websiteUrl に記録することを推奨します。"]
];

const workbook = XLSX.utils.book_new();
const instructionSheet = XLSX.utils.aoa_to_sheet(instructions);
instructionSheet["!cols"] = [{ wch: 20 }, { wch: 100 }];

const facilitySheet = XLSX.utils.json_to_sheet([...supportFacilities, ...childcareFacilities]);
facilitySheet["!autofilter"] = { ref: facilitySheet["!ref"]! };
facilitySheet["!freeze"] = { xSplit: 3, ySplit: 1 };
facilitySheet["!cols"] = [
  { wch: 10 }, { wch: 38 }, { wch: 28 }, { wch: 22 }, { wch: 24 }, { wch: 44 },
  { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 12 }, { wch: 12 }, { wch: 18 },
  { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 20 }
];

const populationSheet = XLSX.utils.json_to_sheet(areaCenters);
populationSheet["!autofilter"] = { ref: populationSheet["!ref"]! };
populationSheet["!freeze"] = { xSplit: 1, ySplit: 1 };
populationSheet["!cols"] = [
  { wch: 20 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
  { wch: 14 }, { wch: 14 }, { wch: 38 }, { wch: 16 }, { wch: 36 }
];

XLSX.utils.book_append_sheet(workbook, instructionSheet, "使い方");
XLSX.utils.book_append_sheet(workbook, facilitySheet, "施設");
XLSX.utils.book_append_sheet(workbook, populationSheet, "人口");
XLSX.writeFile(workbook, output);
console.log(`wrote ${path.relative(root, output)} (${supportFacilities.length} enabled, ${childcareFacilities.length} disabled)`);
