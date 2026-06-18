import { Icon } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { Link } from "react-router-dom";
import type { Facility, FacilitySearchResult, PopulationArea, SearchLog } from "../../types";
import { MUSASHINO_CENTER } from "../../data/constants";

const markerIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function FacilityMap({
  facilities,
  results,
  population,
  logs
}: {
  facilities?: Facility[];
  results?: FacilitySearchResult[];
  population?: PopulationArea[];
  logs?: SearchLog[];
}) {
  const items = results?.map((result) => result.facility) ?? facilities ?? [];
  return (
    <MapContainer center={[MUSASHINO_CENTER.latitude, MUSASHINO_CENTER.longitude]} zoom={13} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {items.map((facility) => (
        <Marker key={facility.facilityId} position={[facility.latitude, facility.longitude]} icon={markerIcon}>
          <Popup>
            <strong>{facility.name}</strong>
            <br />
            {facility.areaName}
            <br />
            <Link to={`/facilities/${facility.facilityId}`}>詳細を見る</Link>
          </Popup>
        </Marker>
      ))}
      {population?.map((area) => (
        <Marker key={area.areaName} position={[area.latitude, area.longitude]} icon={markerIcon}>
          <Popup>
            <strong>{area.areaName}</strong>
            <br />
            0〜5歳人口: {area.age0To5}人
            <br />
            検索需要: {logs?.filter((log) => log.areaName === area.areaName).length ?? 0}件
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
