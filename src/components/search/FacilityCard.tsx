import { Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { FacilitySearchResult } from "../../types";
import { categoryLabels, weekdayLabels } from "../../data/constants";
import { formatAgeRange } from "../../utils/age";

export default function FacilityCard({
  result,
  favorite,
  onFavorite
}: {
  result: FacilitySearchResult;
  favorite?: boolean;
  onFavorite?: () => void;
}) {
  const facility = result.facility;
  const equipment = [
    facility.strollerAccessible ? "ベビーカー" : "",
    facility.nursingRoom ? "授乳室" : "",
    facility.diaperStation ? "おむつ交換台" : "",
    facility.bicycleParking ? "駐輪場" : ""
  ].filter(Boolean);

  return (
    <article className="rounded border border-leaf bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-moss">{categoryLabels[facility.category]}</p>
          <h3 className="mt-1 text-lg font-bold">
            <Link to={`/facilities/${facility.facilityId}`}>{facility.name}</Link>
          </h3>
        </div>
        {onFavorite ? (
          <button
            type="button"
            onClick={onFavorite}
            aria-label={favorite ? "お気に入りから外す" : "お気に入りに追加"}
            className="rounded border border-leaf p-2 text-coral"
          >
            <Heart fill={favorite ? "currentColor" : "none"} size={20} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-ink/60">距離</dt>
          <dd className="font-semibold">{result.distanceKm.toFixed(1)}km / 約{result.travelMinutes}分</dd>
        </div>
        <div>
          <dt className="text-ink/60">一致度</dt>
          <dd className="font-semibold">{result.score}点</dd>
        </div>
        <div>
          <dt className="text-ink/60">対象年齢</dt>
          <dd>{formatAgeRange(facility.targetAgeMinMonths, facility.targetAgeMaxMonths)}</dd>
        </div>
        <div>
          <dt className="text-ink/60">開館</dt>
          <dd>{result.openNow ? "条件日時に開館" : "条件日時は対象外"}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm">
        {facility.indoorOutdoor === "indoor" ? "屋内" : facility.indoorOutdoor === "outdoor" ? "屋外" : "屋内外"} /{" "}
        {facility.reservationRequired ? "予約が必要" : "予約不要"}
      </p>
      <p className="mt-2 text-sm text-ink/70">
        {facility.openingDays?.map((day) => weekdayLabels[day]).join("・")} {facility.openingTime}〜{facility.closingTime}
      </p>
      <p className="mt-2 flex items-start gap-1 text-sm text-ink/70">
        <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        {facility.address}
      </p>
      <p className="mt-3 text-sm">一致理由: {result.reasons.length ? result.reasons.join("、") : "基本条件を確認しました"}</p>
      {equipment.length ? <p className="mt-2 text-sm text-moss">設備: {equipment.join(" / ")}</p> : null}
    </article>
  );
}
