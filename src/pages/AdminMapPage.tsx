import { useMemo, useState } from "react";
import FacilityMap from "../components/map/FacilityMap";
import KpiCard from "../components/admin/KpiCard";
import SectionTitle from "../components/common/SectionTitle";
import { useAdminData } from "../hooks/useAdminData";
import { useFacilities } from "../hooks/useFacilities";
import { accessShortageScore, facilitySupplyRate, simulateZeroResultReduction, zeroResultRate } from "../utils/metrics";
import { purposeOptions } from "../data/constants";
import type { PolicySimulation } from "../types";

export default function AdminMapPage() {
  const { logs, population } = useAdminData();
  const { facilities } = useFacilities();
  const [age, setAge] = useState("all");
  const [time, setTime] = useState("all");
  const [purpose, setPurpose] = useState("all");
  const [resultMode, setResultMode] = useState("all");
  const [simulation, setSimulation] = useState<PolicySimulation>({
    extendedHoursAreas: [],
    temporaryOutreachAreas: [],
    addPublicFacilityAreas: []
  });
  const filteredLogs = logs.filter((log) => {
    if (age !== "all" && log.childAgeGroup !== age) return false;
    if (time !== "all" && log.requestedTimeSlot !== time) return false;
    if (purpose !== "all" && log.purpose !== purpose) return false;
    if (resultMode === "zero" && log.resultCount !== 0) return false;
    if (resultMode === "has" && log.resultCount === 0) return false;
    return true;
  });

  const gapRows = useMemo(
    () =>
      population.map((area) => {
        const areaLogs = filteredLogs.filter((log) => log.areaName === area.areaName);
        const zeroCount = areaLogs.filter((log) => log.resultCount === 0).length;
        const facilityCount = facilities.filter((facility) => facility.areaName === area.areaName).length;
        const zeroRate = zeroResultRate(zeroCount, areaLogs.length);
        return {
          areaName: area.areaName,
          childPopulation: area.age0To5,
          facilityCount,
          searchCount: areaLogs.length,
          zeroCount,
          zeroRate,
          supplyRate: facilitySupplyRate(facilityCount, area.age0To5),
          shortageScore: accessShortageScore(zeroRate, area.age0To5)
        };
      }),
    [facilities, filteredLogs, population]
  );

  const topGap = [...gapRows].sort((a, b) => b.shortageScore - a.shortageScore)[0];
  const simulationResult = simulateZeroResultReduction(gapRows, simulation);

  return (
    <div className="space-y-5">
      <SectionTitle title="需給マップ">人口、施設位置、検索需要、ゼロ件数を重ねて確認します。</SectionTitle>
      <p className="rounded border border-coral/30 bg-white p-3 text-sm">
        指標は地域の課題候補を見つけるための参考です。実際の施策判断には現地調査や関係者確認が必要です。
      </p>
      <div className="grid gap-3 sm:grid-cols-4">
        <Filter label="年齢" value={age} onChange={setAge} options={[["all", "すべて"], ["0", "0歳"], ["1-2", "1〜2歳"], ["3-5", "3〜5歳"]]} />
        <Filter label="時間帯" value={time} onChange={setTime} options={[["all", "すべて"], ["morning", "午前"], ["afternoon", "午後"], ["evening", "夕方"]]} />
        <Filter
          label="目的"
          value={purpose}
          onChange={setPurpose}
          options={[["all", "すべて"], ...purposeOptions.map((item) => [item.value, item.label] as [string, string])]}
        />
        <Filter label="結果" value={resultMode} onChange={setResultMode} options={[["all", "すべて"], ["zero", "ゼロ件"], ["has", "結果あり"]]} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard label="表示中の検索件数" value={filteredLogs.length} />
        <KpiCard label="表示中のゼロ件数" value={filteredLogs.filter((log) => log.resultCount === 0).length} />
        <KpiCard label="不足候補が高い地域" value={topGap?.areaName ?? "なし"} />
      </div>
      <FacilityMap facilities={facilities} population={population} logs={filteredLogs} />
      <section className="rounded border border-leaf bg-white p-4">
        <h2 className="font-bold">施策シミュレーション</h2>
        <p className="mt-1 text-sm text-ink/70">
          検索ゼロが出ている地域に低コスト施策を仮置きし、ゼロ率の改善見込みを確認します。
        </p>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          <SimulationGroup
            title="開館時間延長"
            areas={gapRows}
            selected={simulation.extendedHoursAreas}
            onToggle={(areaName) => setSimulation((current) => toggleSimulationArea(current, "extendedHoursAreas", areaName))}
          />
          <SimulationGroup
            title="出張型ひろば"
            areas={gapRows}
            selected={simulation.temporaryOutreachAreas}
            onToggle={(areaName) => setSimulation((current) => toggleSimulationArea(current, "temporaryOutreachAreas", areaName))}
          />
          <SimulationGroup
            title="公共施設の一時活用"
            areas={gapRows}
            selected={simulation.addPublicFacilityAreas}
            onToggle={(areaName) => setSimulation((current) => toggleSimulationArea(current, "addPublicFacilityAreas", areaName))}
          />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <KpiCard label="現在のゼロ率" value={`${Math.round(simulationResult.currentZeroRate * 100)}%`} />
          <KpiCard label="試算後のゼロ率" value={`${Math.round(simulationResult.estimatedZeroRate * 100)}%`} />
          <KpiCard label="減少見込みゼロ件数" value={simulationResult.estimatedReducedZeroCount.toFixed(1)} />
        </div>
      </section>
      <div className="overflow-x-auto rounded border border-leaf bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-leaf">
            <tr>
              <th className="p-3">町丁</th>
              <th className="p-3">0〜5歳人口</th>
              <th className="p-3">施設数</th>
              <th className="p-3">検索数</th>
              <th className="p-3">ゼロ件数</th>
              <th className="p-3">ゼロ率</th>
              <th className="p-3">供給率</th>
              <th className="p-3">不足スコア</th>
            </tr>
          </thead>
          <tbody>
            {gapRows.map((row) => (
              <tr key={row.areaName} className="border-t border-leaf">
                <td className="p-3 font-bold">{row.areaName}</td>
                <td className="p-3">{row.childPopulation}</td>
                <td className="p-3">{row.facilityCount}</td>
                <td className="p-3">{row.searchCount}</td>
                <td className="p-3">{row.zeroCount}</td>
                <td className="p-3">{Math.round(row.zeroRate * 100)}%</td>
                <td className="p-3">{row.supplyRate.toFixed(3)}</td>
                <td className="p-3">{row.shortageScore.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SimulationGroup({
  title,
  areas,
  selected,
  onToggle
}: {
  title: string;
  areas: { areaName: string; shortageScore: number; zeroCount: number }[];
  selected: string[];
  onToggle: (areaName: string) => void;
}) {
  const candidates = [...areas].sort((a, b) => b.shortageScore - a.shortageScore).slice(0, 5);
  return (
    <fieldset className="rounded border border-leaf p-3">
      <legend className="px-1 text-sm font-bold">{title}</legend>
      <div className="mt-2 space-y-2">
        {candidates.map((area) => (
          <label key={area.areaName} className="flex items-center justify-between gap-3 rounded bg-skysoft px-3 py-2 text-sm">
            <span>
              <span className="font-bold">{area.areaName}</span>
              <span className="ml-2 text-ink/60">ゼロ{area.zeroCount}件</span>
            </span>
            <input type="checkbox" checked={selected.includes(area.areaName)} onChange={() => onToggle(area.areaName)} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function toggleSimulationArea<K extends keyof PolicySimulation>(simulation: PolicySimulation, key: K, areaName: string) {
  const current = new Set(simulation[key]);
  if (current.has(areaName)) current.delete(areaName);
  else current.add(areaName);
  return { ...simulation, [key]: [...current] };
}

function Filter({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block rounded border border-leaf bg-white p-3">
      <span className="text-sm font-bold">{label}</span>
      <select className="mt-2 w-full rounded border border-leaf p-2" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
