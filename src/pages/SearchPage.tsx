import { FormEvent, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SectionTitle from "../components/common/SectionTitle";
import DataNotice from "../components/common/DataNotice";
import { areaCenters, purposeOptions, weatherOptions } from "../data/constants";
import { useMusashinoWeather } from "../hooks/useMusashinoWeather";
import { criteriaFromParams, criteriaToParams } from "../utils/criteria";
import type { SearchCriteria } from "../types";

export default function SearchPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [criteria, setCriteria] = useState<SearchCriteria>(criteriaFromParams(params));
  const { suggestion: weatherSuggestion, loading: weatherLoading, error: weatherError } = useMusashinoWeather(
    criteria.requestedDate,
    criteria.requestedTime
  );
  const childAgeYears = Math.floor(criteria.childAgeMonths / 12);
  const childAgeRemainingMonths = criteria.childAgeMonths % 12;

  function update<K extends keyof SearchCriteria>(key: K, value: SearchCriteria[K]) {
    const next = { ...criteria, [key]: value };
    if (key === "areaName") {
      const area = areaCenters.find((item) => item.areaName === value);
      if (area) next.origin = { latitude: area.latitude, longitude: area.longitude };
    }
    setCriteria(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    navigate(`/results?${criteriaToParams(criteria)}`);
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <SectionTitle title="検索条件">片手でも押しやすいよう、大きめの選択肢にしています。</SectionTitle>
      <DataNotice />
      <div className="grid gap-5 lg:grid-cols-2">
        <label className="block rounded border border-leaf bg-white p-4">
          <span className="font-bold">出発地点</span>
          <select
            className="mt-2 w-full rounded border border-leaf p-3"
            value={criteria.areaName}
            onChange={(event) => update("areaName", event.target.value)}
          >
            {areaCenters.map((area) => (
              <option key={area.areaName}>{area.areaName}</option>
            ))}
          </select>
          <span className="mt-2 block text-sm text-ink/70">いまいる場所に近い町名を選んでください。</span>
        </label>
        <fieldset className="rounded border border-leaf bg-white p-4">
          <legend className="px-1 font-bold">子どもの年齢</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label>
              <span className="text-sm text-ink/70">年齢</span>
              <select
                className="mt-1 w-full rounded border border-leaf p-3"
                value={childAgeYears}
                onChange={(event) =>
                  update("childAgeMonths", Number(event.target.value) * 12 + childAgeRemainingMonths)
                }
              >
                {Array.from({ length: 7 }, (_, age) => (
                  <option key={age} value={age}>
                    {age}歳
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-sm text-ink/70">月</span>
              <select
                className="mt-1 w-full rounded border border-leaf p-3"
                value={childAgeRemainingMonths}
                onChange={(event) =>
                  update("childAgeMonths", childAgeYears * 12 + Number(event.target.value))
                }
              >
                {Array.from({ length: 12 }, (_, month) => (
                  <option key={month} value={month}>
                    {month}か月
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-2 text-sm text-ink/70">例：5歳3か月の場合は「5歳」「3か月」を選択します。</p>
        </fieldset>
        <label className="block rounded border border-leaf bg-white p-4">
          <span className="font-bold">利用日</span>
          <input
            className="mt-2 w-full rounded border border-leaf p-3"
            type="date"
            value={criteria.requestedDate}
            onChange={(event) => update("requestedDate", event.target.value)}
          />
        </label>
        <label className="block rounded border border-leaf bg-white p-4">
          <span className="font-bold">利用時間</span>
          <input
            className="mt-2 w-full rounded border border-leaf p-3"
            type="time"
            value={criteria.requestedTime}
            onChange={(event) => update("requestedTime", event.target.value)}
          />
        </label>
      </div>
      <section className="rounded border border-leaf bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">武蔵野市の天気</h2>
            <p className="mt-1 text-sm text-ink/70">
              {weatherLoading
                ? "取得中です。"
                : weatherSuggestion
                  ? `${weatherSuggestion.summary} / 出典: ${weatherSuggestion.sourceName}`
                  : weatherError
                    ? "天気を取得できませんでした。手動で選択してください。"
                    : "天気情報はありません。"}
            </p>
          </div>
          {weatherSuggestion ? (
            <button
              type="button"
              onClick={() => update("weather", weatherSuggestion.condition)}
              className="rounded border border-moss px-4 py-3 font-bold text-moss"
            >
              {weatherSuggestion.label}を反映
            </button>
          ) : null}
        </div>
      </section>
      <Fieldset title="利用目的">
        {purposeOptions.map((purpose) => (
          <Chip
            key={purpose.value}
            selected={criteria.purpose === purpose.value}
            onClick={() => update("purpose", purpose.value)}
          >
            {purpose.label}
          </Chip>
        ))}
      </Fieldset>
      <Fieldset title="当日の状況">
        {weatherOptions.map((weather) => (
          <Chip
            key={weather.value}
            selected={criteria.weather === weather.value}
            onClick={() => update("weather", weather.value)}
          >
            {weather.label}
          </Chip>
        ))}
      </Fieldset>
      <Fieldset title="屋内・屋外">
        {[
          ["either", "どちらでも"],
          ["indoor", "屋内"],
          ["outdoor", "屋外"]
        ].map(([value, label]) => (
          <Chip
            key={value}
            selected={criteria.indoorOutdoor === value}
            onClick={() => update("indoorOutdoor", value as SearchCriteria["indoorOutdoor"])}
          >
            {label}
          </Chip>
        ))}
      </Fieldset>
      <Fieldset title="移動手段">
        {[
          ["walk", "徒歩"],
          ["stroller", "ベビーカー"],
          ["bicycle", "自転車"],
          ["public_transport", "公共交通"],
          ["car", "車"]
        ].map(([value, label]) => (
          <Chip
            key={value}
            selected={criteria.transportType === value}
            onClick={() => update("transportType", value as SearchCriteria["transportType"])}
          >
            {label}
          </Chip>
        ))}
      </Fieldset>
      <label className="block rounded border border-leaf bg-white p-4">
        <span className="font-bold">出発地点から: {criteria.maxDistanceKm}km以内</span>
        <input
          className="mt-3 w-full"
          type="range"
          min={1}
          max={8}
          step={0.5}
          value={criteria.maxDistanceKm}
          onChange={(event) => update("maxDistanceKm", Number(event.target.value))}
        />
        <span className="mt-2 block text-sm text-ink/70">GPSによる正確な現在地や住所は使いません。</span>
      </label>
      <Fieldset title="必要な条件">
        <Check label="予約不要のみ" checked={criteria.reservationFreeOnly} onChange={(value) => update("reservationFreeOnly", value)} />
        <Check label="授乳室あり" checked={criteria.nursingRoom} onChange={(value) => update("nursingRoom", value)} />
        <Check label="おむつ交換台あり" checked={criteria.diaperStation} onChange={(value) => update("diaperStation", value)} />
        <Check label="ベビーカー対応" checked={criteria.strollerAccessible} onChange={(value) => update("strollerAccessible", value)} />
      </Fieldset>
      <button type="submit" className="w-full rounded bg-moss px-5 py-4 text-lg font-bold text-white sm:w-auto">
        この条件で探す
      </button>
    </form>
  );
}

function Fieldset({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded border border-leaf bg-white p-4">
      <legend className="px-1 font-bold">{title}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-12 rounded border px-4 py-2 font-bold ${
        selected ? "border-moss bg-leaf text-moss" : "border-leaf bg-white"
      }`}
    >
      {children}
    </button>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-12 items-center gap-2 rounded border border-leaf px-3">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="font-bold">{label}</span>
    </label>
  );
}
