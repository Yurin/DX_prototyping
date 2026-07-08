import { useEffect, useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import FacilityMap from "../components/map/FacilityMap";
import FacilityCard from "../components/search/FacilityCard";
import SectionTitle from "../components/common/SectionTitle";
import { useFacilities } from "../hooks/useFacilities";
import { defaultCriteria } from "../utils/criteria";
import { scoreFacility } from "../services/search";
import { getFavoriteIds, toggleFavorite } from "../services/storage";

export default function FavoritesPage() {
  const { facilities } = useFacilities();
  const [params] = useSearchParams();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  useEffect(() => setFavorites(getFavoriteIds()), []);
  const sharedIds = (params.get("ids") ?? "").split(",").filter(Boolean);
  const visibleIds = sharedIds.length ? sharedIds : favorites;
  const favoriteFacilities = facilities.filter((facility) => visibleIds.includes(facility.facilityId));
  const results = useMemo(() => favoriteFacilities.map((facility) => scoreFacility(facility, defaultCriteria())), [favoriteFacilities]);
  const shareUrl = `${window.location.origin}/favorites?ids=${favorites.join(",")}`;

  async function copyShareUrl() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle title={sharedIds.length ? "共有された候補" : "お気に入り"}>
          {sharedIds.length ? "家族から共有された行き先候補です。" : "ユーザー登録なしで、この端末のlocalStorageに保存します。"}
        </SectionTitle>
        {!sharedIds.length && favorites.length ? (
          <button type="button" onClick={copyShareUrl} className="inline-flex items-center gap-2 rounded border border-moss px-4 py-3 font-bold text-moss">
            <Share2 size={18} aria-hidden="true" />
            {copied ? "共有リンクをコピー済み" : "家族に共有"}
          </button>
        ) : null}
      </div>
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
