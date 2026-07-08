import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ExternalLink, Heart, Phone } from "lucide-react";
import FacilityMap from "../components/map/FacilityMap";
import SectionTitle from "../components/common/SectionTitle";
import DataNotice from "../components/common/DataNotice";
import { useFacilities } from "../hooks/useFacilities";
import { defaultCriteria } from "../utils/criteria";
import { scoreFacility } from "../services/search";
import { getFavoriteIds, markSelectedFacility, toggleFavorite } from "../services/storage";
import { categoryLabels, weekdayLabels } from "../data/constants";
import { formatAgeRange } from "../utils/age";

export default function FacilityDetailPage() {
  const { facilityId } = useParams();
  const { facilities } = useFacilities();
  const facility = facilities.find((item) => item.facilityId === facilityId);
  const [favorites, setFavorites] = useState<string[]>([]);
  const result = useMemo(() => (facility ? scoreFacility(facility, defaultCriteria()) : null), [facility]);

  useEffect(() => setFavorites(getFavoriteIds()), []);
  useEffect(() => {
    if (facilityId) markSelectedFacility(facilityId);
  }, [facilityId]);

  if (!facility || !result) {
    return <p className="rounded border border-leaf bg-white p-4">施設が見つかりませんでした。</p>;
  }

  const favorite = favorites.includes(facility.facilityId);
  const verifiedLabel = verificationLabel(facility.lastVerifiedAt ?? facility.sourceUpdatedAt);

  return (
    <div className="space-y-5">
      <DataNotice />
      <section className="rounded border border-leaf bg-white p-5">
        <p className="text-sm font-semibold text-moss">{categoryLabels[facility.category]}</p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold">{facility.name}</h1>
          <button
            type="button"
            onClick={() => setFavorites(toggleFavorite(facility.facilityId))}
            className="inline-flex items-center gap-2 rounded border border-leaf px-4 py-2 font-bold text-coral"
          >
            <Heart fill={favorite ? "currentColor" : "none"} size={18} aria-hidden="true" />
            {favorite ? "保存済み" : "お気に入り"}
          </button>
        </div>
        <p className="mt-3 text-ink/75">{facility.description}</p>
        <p className="mt-3 rounded bg-skysoft px-3 py-2 text-sm font-semibold text-moss">{verifiedLabel}</p>
      </section>
      <FacilityMap facilities={[facility]} />
      <section>
        <SectionTitle title="施設情報" />
        <dl className="grid gap-3 rounded border border-leaf bg-white p-4 sm:grid-cols-2">
          <Info label="住所" value={facility.address} />
          <Info label="距離" value={`${result.distanceKm.toFixed(1)}km / 約${result.travelMinutes}分`} />
          <Info label="対象年齢" value={formatAgeRange(facility.targetAgeMinMonths, facility.targetAgeMaxMonths)} />
          <Info label="開館曜日" value={facility.openingDays?.map((day) => weekdayLabels[day]).join("・") ?? "未設定"} />
          <Info label="開館時間" value={`${facility.openingTime ?? "未設定"}〜${facility.closingTime ?? "未設定"}`} />
          <Info label="予約" value={facility.reservationRequired ? "必要" : "不要"} />
          <Info label="料金" value={facility.feeDescription ?? "未設定"} />
          <Info label="ベビーカー" value={facility.strollerAccessible ? "対応" : "未確認"} />
          <Info label="授乳室" value={facility.nursingRoom ? "あり" : "未確認"} />
          <Info label="おむつ交換台" value={facility.diaperStation ? "あり" : "未確認"} />
          <Info label="駐輪場" value={facility.bicycleParking ? "あり" : "未確認"} />
          <Info label="駐車場" value={facility.carParking ? "あり" : "未確認"} />
          <Info label="情報更新日" value={facility.sourceUpdatedAt ?? "未設定"} />
          <Info label="確認日" value={facility.lastVerifiedAt ?? "未設定"} />
        </dl>
      </section>
      <div className="flex flex-wrap gap-3">
        {facility.phone ? (
          <a href={`tel:${facility.phone}`} className="inline-flex items-center gap-2 rounded bg-moss px-4 py-3 font-bold text-white">
            <Phone size={18} aria-hidden="true" />
            電話
          </a>
        ) : null}
        {facility.websiteUrl ? (
          <a
            href={facility.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded border border-moss px-4 py-3 font-bold text-moss"
          >
            <ExternalLink size={18} aria-hidden="true" />
            公式サイト
          </a>
        ) : null}
        <Link to="/results" className="rounded border border-leaf px-4 py-3 font-bold">
          結果へ戻る
        </Link>
      </div>
    </div>
  );
}

function verificationLabel(dateText?: string) {
  if (!dateText) return "施設情報は未確認です。公式情報もあわせて確認してください。";
  const verifiedAt = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(verifiedAt.getTime())) return `最終確認: ${dateText}`;
  const days = Math.floor((Date.now() - verifiedAt.getTime()) / 86400000);
  if (days > 180) return `最終確認: ${dateText}。情報が古い可能性があります。`;
  return `最終確認: ${dateText}`;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-ink/60">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
