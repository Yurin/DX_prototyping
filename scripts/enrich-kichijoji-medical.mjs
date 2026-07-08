import XLSX from "xlsx";

const workbookPath = "data/manual/master_data.xlsx";
const sheetName = "施設";
const sourceSearchUrl =
  "https://www.musashino-med.or.jp/medical/search/subject?sinryo_category%5B7%5D=1&area%5B1%5D=1&area%5B2%5D=1&area%5B3%5D=1&area%5B4%5D=1";

const facilities = [
  {
    facilityId: "musashino-med-2-ono-ent",
    name: "医療法人社団幹友会小野耳鼻咽喉科",
    address: "武蔵野市吉祥寺東町1-1-22",
    latitude: 35.707251,
    longitude: 139.57998,
    areaName: "吉祥寺東町",
    openingDays: "0;1;2;3;4;5",
    openingTime: "09:00",
    closingTime: "18:00",
    phone: "0422-22-8650",
    websiteUrl: "http://www.ono-iin.com/",
    sourceUpdatedAt: "2025-07-18",
    description: "耳鼻咽喉科・小児科。午前9:00-12:00、午後15:00-18:00を基本に診療。受診前に公式情報または電話で確認してください。"
  },
  {
    facilityId: "musashino-med-7-matsumoto-iin",
    name: "松本医院",
    address: "武蔵野市吉祥寺東町1-23-3",
    latitude: 35.708291,
    longitude: 139.586273,
    areaName: "吉祥寺東町",
    openingDays: "1;3;4;5;6",
    openingTime: "09:00",
    closingTime: "19:00",
    phone: "0422-22-5755",
    websiteUrl: "",
    sourceUpdatedAt: "2026-04-14",
    description:
      "内科・小児科。午前9:00-12:00、午後18:00-19:00を基本に診療。金曜日は予約のみ、発熱外来は要予約の案内があります。受診前に電話で確認してください。"
  },
  {
    facilityId: "musashino-med-14-hasegawa-child-clinic",
    name: "長谷川小児科医院",
    address: "武蔵野市吉祥寺北町2-8-5",
    latitude: 35.713555,
    longitude: 139.579555,
    areaName: "吉祥寺北町",
    openingDays: "1;2;3;4;5;6",
    openingTime: "09:00",
    closingTime: "18:00",
    phone: "0422-22-6804",
    websiteUrl: "https://subdomain.hasegawa-child-clinic.jp/",
    sourceUpdatedAt: "2026-06-29",
    description:
      "小児科（一般、アレルギー、皮膚）、発達相談。一般外来、腎外来、乳幼児健診、予防接種などは予約案内があります。受診前に公式情報または電話で確認してください。"
  },
  {
    facilityId: "musashino-med-16-watanabe-pediatrics",
    name: "わたなべ小児科",
    address: "武蔵野市吉祥寺北町1-18-7",
    latitude: 35.708857,
    longitude: 139.576777,
    areaName: "吉祥寺北町",
    openingDays: "1;2;4;5;6",
    openingTime: "09:30",
    closingTime: "18:00",
    phone: "0422-28-1222",
    websiteUrl: "http://www.shujii.com/0422281222/i/",
    sourceUpdatedAt: "2026-04-15",
    description:
      "小児科・アレルギー科・皮膚科。火・木・金曜午後は予防接種・健診枠があり、診察開始時刻に注意が必要です。インターネット予約案内があります。受診前に公式情報または電話で確認してください。"
  },
  {
    facilityId: "musashino-med-29-narukawa-family-clinic",
    name: "吉祥寺なるかわファミリークリニック",
    address: "武蔵野市吉祥寺本町1-11-26 渡辺ビル4階",
    latitude: 35.705612,
    longitude: 139.580671,
    areaName: "吉祥寺本町",
    openingDays: "0;1;3;4;5;6",
    openingTime: "09:00",
    closingTime: "19:00",
    phone: "0422-29-3913",
    websiteUrl: "https://narukawahospital.jp/",
    sourceUpdatedAt: "2026-04-15",
    description:
      "内科・小児科・血液内科・血液小児科。吉祥寺駅徒歩圏。月曜午後・火曜・祝日休診、受付終了は診療終了15分前の案内があります。受診前に公式情報または電話で確認してください。"
  },
  {
    facilityId: "musashino-med-62-takizawa-iin",
    name: "瀧澤医院",
    address: "武蔵野市吉祥寺南町2-10-11",
    latitude: 35.702505,
    longitude: 139.582718,
    areaName: "吉祥寺南町",
    openingDays: "1;2;3;5;6",
    openingTime: "09:00",
    closingTime: "18:00",
    phone: "0422-43-3221",
    websiteUrl: "",
    sourceUpdatedAt: "2026-04-14",
    description: "内科・小児科。午前9:00-12:00、午後15:00-18:00を基本に診療。受診前に電話で確認してください。"
  },
  {
    facilityId: "musashino-med-194-family-care-kichijoji",
    name: "ファミリーケアクリニック吉祥寺",
    address: "武蔵野市吉祥寺東町2-7-3",
    latitude: 35.71115,
    longitude: 139.581548,
    areaName: "吉祥寺東町",
    openingDays: "1;2;3;4;5",
    openingTime: "09:00",
    closingTime: "17:00",
    phone: "0422-21-4800",
    websiteUrl: "https://f-care.org",
    sourceUpdatedAt: "2025-07-22",
    description: "内科・小児科・皮膚科・精神科。午前9:00-12:00、午後12:00-17:00を基本に診療。受診前に公式情報または電話で確認してください。"
  },
  {
    facilityId: "musashino-med-196-kagami-pediatrics",
    name: "加賀美小児科",
    address: "武蔵野市吉祥寺北町2-2-17",
    latitude: 35.7131,
    longitude: 139.582181,
    areaName: "吉祥寺北町",
    openingDays: "1;2;3;5;6",
    openingTime: "09:00",
    closingTime: "18:00",
    phone: "0422-20-3715",
    websiteUrl: "",
    sourceUpdatedAt: "2025-12-23",
    description: "小児科・内科・アレルギー科。木曜・日曜・祝祭日休診の案内があります。受診前に電話で確認してください。"
  }
];

function baseFacility(row) {
  return {
    enabled: true,
    facilityId: row.facilityId,
    name: row.name,
    category: "medical",
    purposeTags: "medical",
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    areaName: row.areaName,
    targetAgeMinMonths: 0,
    targetAgeMaxMonths: 216,
    openingDays: row.openingDays,
    openingTime: row.openingTime,
    closingTime: row.closingTime,
    indoorOutdoor: "indoor",
    reservationRequired: "",
    feeDescription: "保険診療等。受診前に確認してください。",
    strollerAccessible: "",
    nursingRoom: "",
    diaperStation: "",
    bicycleParking: "",
    carParking: "",
    phone: row.phone,
    websiteUrl: row.websiteUrl,
    description: row.description,
    sourceName: `武蔵野市医師会 医療機関検索（${sourceSearchUrl}）`,
    sourceUpdatedAt: row.sourceUpdatedAt,
    lastVerifiedAt: "2026-07-08"
  };
}

const workbook = XLSX.readFile(workbookPath);
const sheet = workbook.Sheets[sheetName];
if (!sheet) throw new Error(`sheet not found: ${sheetName}`);

const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
const existingIds = new Set(rows.map((row) => String(row.facilityId)));
const additions = facilities.map(baseFacility).filter((row) => !existingIds.has(row.facilityId));
const nextRows = [...rows, ...additions];

const nextSheet = XLSX.utils.json_to_sheet(nextRows, { header: Object.keys(rows[0]) });
nextSheet["!autofilter"] = { ref: nextSheet["!ref"] };
nextSheet["!freeze"] = sheet["!freeze"];
nextSheet["!cols"] = sheet["!cols"];
workbook.Sheets[sheetName] = nextSheet;
XLSX.writeFile(workbook, workbookPath);

console.log(`added ${additions.length} Kichijoji medical facilities to ${workbookPath}`);
