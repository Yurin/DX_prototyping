import { useEffect, useMemo, useState } from "react";
import FacilityMap from "../components/map/FacilityMap";
import FacilityCard from "../components/search/FacilityCard";
import SectionTitle from "../components/common/SectionTitle";
import { useFacilities } from "../hooks/useFacilities";
import { defaultCriteria } from "../utils/criteria";
import { scoreFacility } from "../services/search";
import { getFavoriteIds, toggleFavorite } from "../services/storage";

export default function FavoritesPage() {
  const { facilities } = useFacilities();
  const [favorites, setFavorites] = useState<string[]>([]);
  useEffect(() => setFavorites(getFavoriteIds()), []);
  const favoriteFacilities = facilities.filter((facility) => favorites.includes(facility.facilityId));
  const results = useMemo(() => favoriteFacilities.map((facility) => scoreFacility(facility, defaultCriteria())), [favoriteFacilities]);

  return (
    <div className="space-y-5">
      <SectionTitle title="お気に入り">ユーザー登録なしで、この端末のlocalStorageに保存します。</SectionTitle>
      {favoriteFacilities.length ? <FacilityMap facilities={favoriteFacilities} /> : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {results.map((result) => (
          <FacilityCard
            key={result.facility.facilityId}
            result={result}
            favorite
            onFavorite={() => setFavorites(toggleFavorite(result.facility.facilityId))}
          />
        ))}
      </div>
      {!results.length ? <p className="rounded border border-leaf bg-white p-4">まだお気に入りはありません。</p> : null}
    </div>
  );
}
