import XLSX from "xlsx";

const workbookPath = "data/manual/master_data.xlsx";
const sheetName = "施設";
const sourceName = "OpenStreetMap contributors (ODbL) via Overpass API";
const sourceUrl = "https://www.openstreetmap.org/";

const parks = [
  ["osm-park-38491533-honjuku", "本宿公園", "武蔵野市吉祥寺東町", 35.7073396, 139.5885685, "吉祥寺東町"],
  ["osm-park-38493074-higashimachi", "東町公園", "武蔵野市吉祥寺東町", 35.711797, 139.5837925, "吉祥寺東町"],
  ["osm-park-38747666-hachimandori", "八幡通り公園", "武蔵野市吉祥寺東町", 35.7099209, 139.5815848, "吉祥寺東町"],
  ["osm-park-41184517-hondakita", "本田北公園", "武蔵野市吉祥寺東町", 35.7074055, 139.5858275, "吉祥寺東町"],
  ["osm-park-652447076-higashimachi-fureai", "吉祥寺東町ふれあい公園", "武蔵野市吉祥寺東町", 35.7085239, 139.5881143, "吉祥寺東町"],
  ["osm-park-7877085-kichijoji", "吉祥寺公園", "武蔵野市吉祥寺南町", 35.7039837, 139.5840131, "吉祥寺南町"],
  ["osm-park-41790827-kichijoji-minami", "吉祥寺南公園", "武蔵野市吉祥寺南町", 35.7011579, 139.5803065, "吉祥寺南町"],
  ["osm-park-41791666-minamicho-ryokuchi", "南町緑地", "武蔵野市吉祥寺南町", 35.6996742, 139.5797176, "吉祥寺南町"],
  ["osm-playground-736713524-inokashira-tsukushi", "井の頭つくし児童遊園", "武蔵野市吉祥寺南町付近", 35.6956871, 139.5800127, "吉祥寺南町"],
  ["osm-park-41570804-kichijoji-nishi", "吉祥寺西公園", "武蔵野市吉祥寺本町", 35.7051025, 139.5724528, "吉祥寺本町"],
  ["osm-park-310085415-miyamoto-koji", "吉祥寺の杜 宮本小路公園", "武蔵野市吉祥寺本町", 35.7055026, 139.5838566, "吉祥寺本町"],
  ["osm-park-734099250-nakamichi", "中道公園", "武蔵野市吉祥寺本町", 35.7054987, 139.5717308, "吉祥寺本町"],
  ["osm-park-38748025-suzukake", "すずかけ公園", "武蔵野市吉祥寺北町", 35.7121142, 139.5706947, "吉祥寺北町"],
  ["osm-park-39687363-aoba", "青葉公園", "武蔵野市吉祥寺北町", 35.7136396, 139.5778753, "吉祥寺北町"],
  ["osm-playground-91609848-kitamachi-kodomo", "北町こども広場", "武蔵野市吉祥寺北町", 35.7134205, 139.5790306, "吉祥寺北町"],
  ["osm-park-174614197-hanamomiji", "はなもみじ公園", "武蔵野市吉祥寺北町", 35.7141623, 139.5773325, "吉祥寺北町"],
  ["osm-park-205040861-konohana-koji", "木の花小路公園", "武蔵野市吉祥寺北町", 35.7135598, 139.571229, "吉祥寺北町"],
  ["osm-park-554368501-kitamachi-ryokuchi", "吉祥寺北町緑地", "武蔵野市吉祥寺北町", 35.7119146, 139.5774273, "吉祥寺北町"],
  ["osm-park-1444632037-sawayaka", "さわやか公園", "武蔵野市吉祥寺北町", 35.7170985, 139.5747462, "吉祥寺北町"],
  ["osm-park-1535812342-kitaura", "北裏公園", "武蔵野市吉祥寺北町", 35.7180726, 139.5733634, "吉祥寺北町"],
  ["osm-park-1535812354-fusodori", "扶桑通り公園", "武蔵野市吉祥寺北町", 35.7176116, 139.5717351, "吉祥寺北町"],
  ["osm-park-5411501-inokashira-onshi", "井の頭恩賜公園", "武蔵野市御殿山・吉祥寺南町付近", 35.6989128, 139.5778395, "吉祥寺南町"]
];

function parkRow([facilityId, name, address, latitude, longitude, areaName]) {
  return {
    enabled: true,
    facilityId,
    name,
    category: "park",
    purposeTags: "play;park",
    address,
    latitude,
    longitude,
    areaName,
    targetAgeMinMonths: 0,
    targetAgeMaxMonths: 216,
    openingDays: "0;1;2;3;4;5;6",
    openingTime: "00:00",
    closingTime: "23:59",
    indoorOutdoor: "outdoor",
    reservationRequired: false,
    feeDescription: "無料。利用条件は現地掲示等を確認してください。",
    strollerAccessible: "",
    nursingRoom: "",
    diaperStation: "",
    bicycleParking: "",
    carParking: "",
    phone: "",
    websiteUrl: sourceUrl,
    description: "吉祥寺周辺の公園・児童遊園。外遊び、散歩、短時間の気分転換に利用しやすい屋外施設です。設備や利用条件は現地掲示等を確認してください。",
    sourceName,
    sourceUpdatedAt: "2026-07-08",
    lastVerifiedAt: "2026-07-08"
  };
}

const workbook = XLSX.readFile(workbookPath);
const sheet = workbook.Sheets[sheetName];
if (!sheet) throw new Error(`sheet not found: ${sheetName}`);

const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
const existingIds = new Set(rows.map((row) => String(row.facilityId)));
const additions = parks.map(parkRow).filter((row) => !existingIds.has(row.facilityId));
const nextRows = [...rows, ...additions];

const nextSheet = XLSX.utils.json_to_sheet(nextRows, { header: Object.keys(rows[0]) });
nextSheet["!autofilter"] = { ref: nextSheet["!ref"] };
nextSheet["!freeze"] = sheet["!freeze"];
nextSheet["!cols"] = sheet["!cols"];
workbook.Sheets[sheetName] = nextSheet;
XLSX.writeFile(workbook, workbookPath);

console.log(`added ${additions.length} Kichijoji parks to ${workbookPath}`);
