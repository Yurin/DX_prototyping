import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MapPinned } from "lucide-react";
import KpiCard from "../components/admin/KpiCard";
import SectionTitle from "../components/common/SectionTitle";
import { purposeOptions, weatherOptions } from "../data/constants";
import { useAdminData } from "../hooks/useAdminData";
import { safeDivide, zeroResultRate } from "../utils/metrics";

export default function AdminDashboardPage() {
  const { logs } = useAdminData();
  const total = logs.length;
  const zero = logs.filter((log) => log.resultCount === 0).length;
  const selected = logs.filter((log) => log.selected).length;
  const ageData = countBy(logs, "childAgeGroup");
  const purposeData = countBy(logs, "purpose").map((row) => ({
    ...row,
    name: purposeOptions.find((purpose) => purpose.value === row.name)?.label ?? row.name
  }));
  const timeData = countBy(logs, "requestedTimeSlot");
  const weatherData = countBy(logs, "weather").map((row) => ({
    ...row,
    name: weatherOptions.find((weather) => weather.value === row.name)?.label ?? row.name
  }));
  const weekdayData = countWeekday(logs);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle title="行政ダッシュボード">
          匿名化された検索条件と検索結果を集計します。行政判断を自動化するものではありません。
        </SectionTitle>
        <Link to="/admin/map" className="inline-flex items-center gap-2 rounded bg-moss px-4 py-3 font-bold text-white">
          <MapPinned size={18} aria-hidden="true" />
          需給マップ
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="総検索件数" value={total} />
        <KpiCard label="検索結果ゼロ件数" value={zero} />
        <KpiCard label="検索結果ゼロ率" value={`${Math.round(zeroResultRate(zero, total) * 100)}%`} note="0除算防止済み" />
        <KpiCard label="施設選択率" value={`${Math.round(safeDivide(selected, total) * 100)}%`} />
      </div>
      <p className="rounded border border-coral/30 bg-white p-3 text-sm">
        注意: 表示される指標は追加調査が必要な地域や時間帯を見つけるための参考です。
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <Chart title="年齢別検索件数" data={ageData} summary={summary(ageData)} />
        <Chart title="利用目的別検索件数" data={purposeData} summary={summary(purposeData)} />
        <Chart title="曜日別検索件数" data={weekdayData} summary={summary(weekdayData)} />
        <Chart title="時間帯別検索件数" data={timeData} summary={summary(timeData)} />
        <Chart title="天候・状況別検索件数" data={weatherData} summary={summary(weatherData)} />
      </div>
    </div>
  );
}

function Chart({ title, data, summary }: { title: string; data: { name: string; count: number }[]; summary: string }) {
  return (
    <section className="rounded border border-leaf bg-white p-4">
      <h2 className="font-bold">{title}</h2>
      <div className="mt-3 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" name="件数" fill="#e40a72" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-sm text-ink/70">要約: {summary}</p>
    </section>
  );
}

function countBy<T extends object>(items: T[], key: keyof T) {
  const counts = new Map<string, number>();
  items.forEach((item) => {
    const name = String(item[key] ?? "未設定");
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}

function countWeekday(items: { requestedDate?: string }[]) {
  const labels = ["日", "月", "火", "水", "木", "金", "土"];
  const counts = new Map(labels.map((label) => [label, 0]));
  items.forEach((item) => {
    const date = item.requestedDate ? new Date(`${item.requestedDate}T00:00:00`) : null;
    const label = date && !Number.isNaN(date.getTime()) ? labels[date.getDay()] : "未設定";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}

function summary(data: { name: string; count: number }[]) {
  const top = [...data].sort((a, b) => b.count - a.count)[0];
  return top ? `${top.name} が ${top.count}件で最多です。` : "表示できるログがありません。";
}
