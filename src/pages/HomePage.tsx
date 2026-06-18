import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Heart, Search } from "lucide-react";
import DataNotice from "../components/common/DataNotice";
import SectionTitle from "../components/common/SectionTitle";
import FacilityCard from "../components/search/FacilityCard";
import { useFacilities } from "../hooks/useFacilities";
import { defaultCriteria } from "../utils/criteria";
import { scoreFacility } from "../services/search";
import { purposeOptions } from "../data/constants";

export default function HomePage() {
  const { facilities } = useFacilities();
  const criteria = defaultCriteria();
  const recommended = facilities.slice(0, 3).map((facility) => scoreFacility(facility, criteria));

  return (
    <div className="space-y-8">
      <section className="grid gap-5 rounded bg-leaf p-5 sm:grid-cols-[1.2fr_0.8fr] sm:p-8">
        <div>
          <p className="text-sm font-semibold text-moss">武蔵野市で子育てする人のための施設検索</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-5xl">こそだてアクセス武蔵野</h1>
          <p className="mt-4 max-w-2xl text-base leading-7">
            子どもの年齢、行きたい時間、目的、移動手段から、今利用しやすい子育て施設を短時間で探せます。
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/search" className="inline-flex items-center gap-2 rounded bg-moss px-5 py-3 font-bold text-white">
              <Search size={18} aria-hidden="true" />
              今から行ける場所を探す
            </Link>
            <Link to="/admin" className="inline-flex items-center gap-2 rounded border border-moss px-5 py-3 font-bold text-moss">
              <BarChart3 size={18} aria-hidden="true" />
              行政向け画面
            </Link>
          </div>
        </div>
        <div className="rounded bg-white p-4">
          <p className="font-bold">3分で比べるポイント</p>
          <ul className="mt-3 space-y-2 text-sm leading-6">
            <li>対象年齢、開館時間、設備を一画面で確認</li>
            <li>地図と一覧の両方で場所を確認</li>
            <li>検索結果ゼロも潜在需要として集計</li>
          </ul>
        </div>
      </section>
      <DataNotice />
      <section>
        <SectionTitle title="目的から探す">よく使う目的を選んで検索画面へ進めます。</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-5">
          {purposeOptions.map((purpose) => (
            <Link
              key={purpose.value}
              to={`/search?purpose=${purpose.value}`}
              className="rounded border border-leaf bg-white px-4 py-4 font-bold hover:bg-skysoft"
            >
              {purpose.label}
            </Link>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <SectionTitle title="吉祥寺本町周辺のおすすめ" />
          <Link to="/favorites" className="inline-flex items-center gap-1 text-sm font-bold text-moss">
            <Heart size={16} aria-hidden="true" />
            お気に入り
          </Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {recommended.map((result) => (
            <FacilityCard key={result.facility.facilityId} result={result} />
          ))}
        </div>
      </section>
      <Link to="/search" className="inline-flex items-center gap-2 font-bold text-moss">
        条件を入れて探す <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}
