import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, List, MapPinned, MessageCircle, SlidersHorizontal } from "lucide-react";
import FacilityMap from "../components/map/FacilityMap";
import FacilityCard from "../components/search/FacilityCard";
import SectionTitle from "../components/common/SectionTitle";
import { useFacilities } from "../hooks/useFacilities";
import { criteriaFromParams } from "../utils/criteria";
import { buildRelaxationSuggestions, searchFacilities } from "../services/search";
import { getFavoriteIds, saveSearchLog, toggleFavorite } from "../services/storage";
import { formatAge } from "../utils/age";

export default function ResultsPage() {
  const [params] = useSearchParams();
  const { facilities } = useFacilities();
  const criteria = useMemo(() => criteriaFromParams(params), [params]);
  const [view, setView] = useState<"list" | "map">("list");
  const [sort, setSort] = useState<"score" | "distance" | "open">("score");
  const [favorites, setFavorites] = useState<string[]>([]);

  const results = useMemo(() => {
    const items = searchFacilities(facilities, criteria);
    return [...items].sort((a, b) => {
      if (sort === "distance") return a.distanceKm - b.distanceKm;
      if (sort === "open") return Number(b.openNow) - Number(a.openNow) || b.score - a.score;
      return b.score - a.score || a.distanceKm - b.distanceKm;
    });
  }, [criteria, facilities, sort]);

  useEffect(() => setFavorites(getFavoriteIds()), []);

  useEffect(() => {
    if (facilities.length) saveSearchLog(criteria, results.length);
  }, [criteria, facilities.length, results.length]);

  const suggestions = buildRelaxationSuggestions(facilities, criteria);
  const nextDayParams = new URLSearchParams(params);
  const nextDay = new Date(`${criteria.requestedDate}T00:00:00`);
  nextDay.setDate(nextDay.getDate() + 1);
  nextDayParams.set("requestedDate", nextDay.toISOString().slice(0, 10));
  const widerParams = new URLSearchParams(params);
  widerParams.set("maxDistanceKm", String(criteria.maxDistanceKm + 2));
  const consultationParams = new URLSearchParams(params);
  consultationParams.set("purpose", "consultation");
  consultationParams.set("indoorOutdoor", "either");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle title="検索結果">
          出発地点: {criteria.areaName} / {formatAge(criteria.childAgeMonths)} / {criteria.requestedDate} {criteria.requestedTime}
        </SectionTitle>
        <Link to={`/search?${params.toString()}`} className="inline-flex items-center gap-2 rounded border border-moss px-4 py-2 font-bold text-moss">
          <SlidersHorizontal size={18} aria-hidden="true" />
          条件変更
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded border border-leaf bg-white p-3">
        <span className="font-bold">{results.length}件</span>
        <button className={buttonClass(view === "list")} onClick={() => setView("list")} type="button">
          <List size={17} aria-hidden="true" />
          一覧
        </button>
        <button className={buttonClass(view === "map")} onClick={() => setView("map")} type="button">
          <MapPinned size={17} aria-hidden="true" />
          地図
        </button>
        <select className="ml-auto rounded border border-leaf p-2" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
          <option value="score">条件一致度順</option>
          <option value="distance">距離順</option>
          <option value="open">開館中を優先</option>
        </select>
      </div>
      {results.length === 0 ? (
        <section className="rounded border border-coral/40 bg-white p-5">
          <h2 className="text-xl font-bold">現在の条件に完全に一致する施設はありませんでした。</h2>
          <p className="mt-2 text-ink/75">条件を少し広げると候補が見つかる場合があります。</p>
          <ul className="mt-4 space-y-2">
            {suggestions.map((suggestion) => (
              <li key={suggestion} className="rounded bg-skysoft px-3 py-2">
                {suggestion}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to={`/results?${nextDayParams.toString()}`} className="inline-flex items-center gap-2 rounded bg-moss px-4 py-3 font-bold text-white">
              <CalendarDays size={18} aria-hidden="true" />
              翌日の候補を見る
            </Link>
            <Link to={`/results?${widerParams.toString()}`} className="inline-flex items-center gap-2 rounded border border-moss px-4 py-3 font-bold text-moss">
              <MapPinned size={18} aria-hidden="true" />
              出発地点から広げる
            </Link>
            <Link to={`/results?${consultationParams.toString()}`} className="inline-flex items-center gap-2 rounded border border-moss px-4 py-3 font-bold text-moss">
              <MessageCircle size={18} aria-hidden="true" />
              相談窓口を見る
            </Link>
          </div>
        </section>
      ) : view === "map" ? (
        <FacilityMap results={results} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {results.map((result) => (
            <FacilityCard
              key={result.facility.facilityId}
              result={result}
              favorite={favorites.includes(result.facility.facilityId)}
              onFavorite={() => setFavorites(toggleFavorite(result.facility.facilityId))}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function buttonClass(active: boolean) {
  return `inline-flex items-center gap-1 rounded border px-3 py-2 font-bold ${
    active ? "border-moss bg-leaf text-moss" : "border-leaf bg-white"
  }`;
}
