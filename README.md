# こそだてアクセス武蔵野

東京都武蔵野市を対象にした、子育て支援施設検索と行政向け需要把握のWebアプリです。保護者は子どもの年齢、日時、目的、移動条件から施設を探せます。行政向け画面では匿名化された検索ログを集計し、検索結果ゼロの地域や時間帯を確認できます。

## 使用技術

- React / TypeScript / Vite
- Tailwind CSS
- React Router
- Leaflet / React Leaflet / OpenStreetMap
- Recharts
- Papa Parse
- Vitest

## セットアップ

```bash
npm install
```

## 起動

```bash
npm run dev
```

表示されたURLをブラウザで開きます。

## ビルド

```bash
npm run build
```

## テスト

```bash
npm test
```

## 画面

- `/` トップ画面
- `/search` 検索条件
- `/results` 検索結果
- `/facilities/:facilityId` 施設詳細
- `/favorites` お気に入り
- `/admin` 行政ダッシュボード
- `/admin/map` 需給マップ

## 設計図

### 画面遷移図

[PDF版を開く](output/pdf/kosodate-access-screen-flow.pdf)

![こそだてアクセス武蔵野の画面遷移図](output/pdf/kosodate-access-screen-flow.png)

### シーケンス図

[PDF版を開く](output/pdf/kosodate-access-sequence-diagram.pdf)

![こそだてアクセス武蔵野のシーケンス図](output/pdf/kosodate-access-sequence-diagram.png)

## 市職員が更新するファイル

更新対象は次のExcelファイルだけです。

```text
data/manual/master_data.xlsx
```

Excelには次のシートがあります。

- `施設`: `enabled=true` の行をアプリに掲載します。
- `人口`: 町丁別の0歳、1〜2歳、3〜5歳人口を入力します。
- `使い方`: 入力値の形式と注意事項を記載しています。

Excelを保存してから `npm run dev` または `npm run build` を実行すると、アプリ用データが自動生成されます。
手動でデータ変換だけを行う場合は、次を実行します。

```bash
npm run prepare:data
```

`public/data/processed` 以下のJSON・CSVは自動生成物です。直接編集しないでください。

## 初期データについて

- `master_data.xlsx` の施設名・住所・位置は、武蔵野市オープンデータから取り込んだ初期値です。
- 元データは2018年時点のため、各施設の現況を公式情報で確認してください。
- 開館日時、対象年齢、設備、予約要否、料金、公式URL、確認日はExcelで補完してください。
- 保育所・幼稚園は一般利用可否の確認が必要なため、初期状態では `enabled=false` です。
- デモ施設およびデモ検索ログは使用していません。

`data/raw` は初期Excelや境界データを再生成するための原本です。通常の更新作業では触りません。

## 天気情報について

- 検索画面では、武蔵野市中心座標の天気予報をOpen-Meteo APIから取得し、雨・暑い・寒い・通常の検索条件へ反映できます。
- Open-Meteoの無料APIは非商用利用向けです。広告、課金、商用提供を行う場合は有料プランまたは別契約を確認してください。
- ウェザーニュースのサイト表示内容は、事前許諾なしの転載・転用が利用規約で制限されているため、無料の自動取得元としては使っていません。

## 既知の制約

- 本番認証、予約、決済、外部行政システム連携はありません。
- 検索ログは利用者のブラウザ内のlocalStorageに最大200件保存します。
- 正確な現在地や住所はログに保存しません。

## 今後の拡張案

- 実施設データの項目定義に合わせた変換処理
- 町丁ポリゴン単位の塗り分け表示
- 多言語対応
- 行政向けCSVエクスポート
- コンポーネントテストとE2Eテストの追加
