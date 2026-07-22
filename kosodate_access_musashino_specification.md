# 「こそだてアクセス武蔵野」要件・機能仕様書／クラス図／状態遷移図

- 文書版数: 1.1
- 作成日: 2026-07-21
- 対象: 2026-07-21時点のMVP実装、および未実装バックログ・将来拡張
- システム名: 子育てサービス需給・アクセス可視化システム「こそだてアクセス武蔵野」

---

## 0. 文書の位置付け

本書は、以下の一次情報と、2026-07-21に確認した意思決定を基に、開発チームが設計・実装・試験に着手できる粒度へ具体化したものである。

### 0.1 一次情報

1. `DX企画書 創案.docx`
2. `DX特論システム要件定義書.docx`
3. `企画書(1).docx`

### 0.2 情報の扱い

- **確定事項**: 一次情報で一貫している事項、または利用者回答で選択された事項。
- **仮定**: 実装詳細が不足しているため、実装可能性を確保する目的で暫定設定した事項。変更可能な設定値またはインターフェースとして実装する。
- **確認事項**: 資料間の矛盾、または意思決定に必要な情報が不足しており、現時点では確定しない事項。
- 利用者回答は、一次情報におけるMVP範囲の曖昧さを解消するための決定記録として扱う。

### 0.3 利用者回答による決定記録

| ID | 決定事項 | 決定内容 | 影響 |
|---|---|---|---|
| D-001 | 対象範囲 | MVPを必須要件、将来機能を拡張要件として併記する | 本書では各機能に「MVP」「将来」を明記する |
| D-002 | 検索ログ保存先 | MVPはブラウザのlocalStorageのみ | 複数端末・市全体の検索ログ集計は不可 |
| D-003 | 行政画面認証 | MVPデモでは認証なし | 公開環境・実運用への配備は禁止。将来は認証必須 |
| D-004 | 施設情報更新 | 現行MVPはExcel更新＋ビルド時変換。施設職員向け更新画面はバックログ | `data/manual/master_data.xlsx` を正本として運用する |
| D-005 | 家族共有 | MVPは端末内のお気に入り保存のみ | アカウント・招待・端末間共有は将来機能 |
| D-006 | 地域 | 現行MVPは町名を選択し、その名称をログへ保存する | 正確な位置は取得・保存しない。`UNKNOWN` は将来の位置判定時に使用する |
| D-007 | 移動時間 | MVPはHaversine距離＋固定速度、将来はルートAPI | 速度は徒歩・ベビーカー4、自転車10、公共交通12、車18 km/h。経路・坂道等は保証しない |
| D-008 | 天候 | Open-Meteoから武蔵野市中心座標の予報を取得し、利用者操作で条件へ反映する | API障害時は手動選択する。検索自体は継続できる |
| D-009 | 検索条件 | 現行MVPは個別の必須／希望区分を持たない | 選択条件は原則必須フィルタ。目的・ベビーカー対応は加点のみ。必須／希望UIはバックログ |
| D-010 | 情報欠損・古さ | 詳細画面で未確認または180日超を注意表示する | 一覧警告、欠損理由、順位調整はバックログ |

### 0.4 MVPの成立条件に関する重要な制約

MVPでは検索ログをlocalStorageにのみ保存するため、行政ダッシュボードが参照できるのは次のいずれかに限定される。

1. 同じブラウザ・同じオリジンに保存された検索ログ
2. CSV/JSON等で事前に取り込んだ匿名集計済みデモデータ
3. アプリに同梱されたサンプルデータ

したがって、**MVPの行政ダッシュボードは市全体の実検索需要を収集・分析する本番機能ではなく、分析方式を検証するデモ機能**とする。市全体での実証実験を開始する前に、サーバー側の匿名ログ収集基盤を追加しなければならない。

### 0.5 現行実装との対応（2026-07-21コード照合）

本節は `yuriverse/DX_prototyping` の実装を正とした差分記録である。後続節に記載された機能のうち、下表で「未実装」としたものはMVPの実装済み仕様ではなく、バックログ（要求）として読む。受入条件も、対応機能が実装されるまでは未達である。

| 区分 | 現行実装 | 本書での扱い |
|---|---|---|
| 実装済み | 町名選択、年齢・日時・目的・天候・屋内外・移動手段・距離・設備条件による検索 | MVP実装済み |
| 実装済み | Open-Meteoによる武蔵野市中心座標の予報取得。取得結果は利用者がボタンで検索条件へ反映 | F-003の現行仕様。地点別の自動反映、2秒タイムアウト、`UNKNOWN`検索は未実装 |
| 実装済み | Haversine距離と固定速度による移動時間（徒歩・ベビーカー4km/h、自転車10km/h、公共交通12km/h、車18km/h） | F-005の現行仕様 |
| 実装済み | 一覧／地図の切替、詳細、お気に入り、ゼロ件時の説明と再検索リンク | F-007〜F-010の一部を実装済み |
| 実装済み | localStorageへの検索ログ（最大200件）とお気に入り保存 | F-010、F-011の現行仕様。保存同意、期限削除、保存失敗通知は未実装 |
| 実装済み | `/admin` のKPI・属性別棒グラフ、`/admin/map` の地域別指標・地図・施策シミュレーション | F-013、F-014およびF-106相当の試算UIを実装済み。ただし地図はヒートマップではなくマーカー表示 |
| 実装済み | `data/manual/master_data.xlsx` をビルド前に変換し、施設JSON・人口CSV・地域GeoJSONを生成 | F-017のバッチ処理として実装済み。画面上の取込・プレビュー・エラーCSVは未実装 |
| 一部実装 | 最終確認日が未設定または180日超の場合、施設詳細に注意表示 | F-018の一部。検索結果一覧での警告、欠損理由一覧、鮮度による順位調整は未実装 |
| 未実装 | Geolocation API、駅名入力、地図タップによる検索起点指定、町丁ポリゴンによる現在地判定 | F-002はバックログ |
| 未実装 | 条件ごとの「必須／希望」選択 | D-009、F-001、F-004、F-006の該当部分はバックログ。現行の選択条件は原則必須フィルタ |
| 未実装 | 施設職員向け登録・更新画面、臨時休館・イベント・混雑更新、変更履歴、楽観ロック | D-004、F-015、F-016はバックログ。現状はExcelを編集して再ビルドする |
| 未実装 | プライバシー設定、ログ保存拒否、ログ全削除、ログのエクスポート／インポート | F-012および関連非機能要件はバックログ |
| 未実装 | 行政画面の期間・地域フィルタ、デモデータ切替、CSV/JSON取込 | F-013の一部、F-019はバックログ |
| 未実装 | production環境で認証なし管理画面を拒否するガード | NF-015、AC-022は未達。現行は全ビルドで管理ルートへアクセス可能 |

#### 0.5.1 現行検索判定の補足

- 年齢、屋内外、天候、開館日時、最大距離、予約不要、授乳室、おむつ交換台は、指定時に必須条件として除外判定へ使う。
- 利用目的とベビーカー対応はスコアへ加点するが、現行コードでは除外条件ではない。
- 営業時間が欠損した施設は開館扱いとして候補に残る。
- 対象年齢が欠損した場合は0〜240か月として扱う。
- スコアは基礎30点に各一致項目を加点して100点で上限を設ける方式であり、50%／30%／20%の正規化重みは未実装である。
- 推定移動時間は分単位に四捨五入し、最小1分とする。

#### 0.5.2 現行データと運用上の注意

- 施設・人口・地域境界は静的ファイルから読み込む。施設更新は `data/manual/master_data.xlsx` を編集し、`npm run prepare:data`、`npm run dev` または `npm run build` で反映する。
- 施設の初期データは2018年時点の武蔵野市オープンデータを含むため、現況確認が必要である。
- 行政画面は認証なしであり、同じブラウザに保存された最大200件の検索ログだけを集計する。市全体の需要を示すものではない。
- 施策シミュレーションは、開館時間延長25%、出張型ひろば35%、公共施設の一時活用20%という固定の減少率を合算し、1地域あたり最大70%として試算する。因果効果を保証しない参考値である。

---

# 1. 要件・機能仕様書

## 1.1 背景と目的

武蔵野市には、子育て支援施設、子育てひろば、公園、図書館、コミュニティセンター、一時保育、病児・病後児保育、小児科、相談窓口等が存在する。一方、施設情報は市公式Webサイト、個別施設ページ、PDF、SNS、地図サービス等に分散しており、保護者が子どもの年齢、利用日時、予約要否、設備、天候、移動手段を踏まえて「今利用できる場所」を短時間で判断しにくい。

本システムは次の2目的を持つ。

- **保護者向け目的**: 状況と希望条件を入力することで、利用可能性の高い施設を一覧・地図から短時間で判断できるようにする。
- **行政向け目的**: 検索条件、検索結果件数、ゼロ件情報等を匿名化して分析し、施設利用実績だけでは把握できない未充足需要を可視化する。

MVPでは、保護者向け検索体験と、匿名検索ログを用いた行政分析の成立可能性をデモする。検索ログは端末内保存に限定されるため、市全体の実需要分析は将来拡張とする。

## 1.2 対象範囲

### 1.2.1 MVP対象

- スマートフォン向け施設検索Webアプリ
- 町名選択による検索起点指定
- Open-Meteoによる武蔵野市中心座標の天候取得と、利用者操作による条件反映
- 対象年齢、開館時間、予約要否、設備等の利用可否判定
- Haversine距離と移動手段別固定速度による推定移動時間
- 一覧・地図による検索結果表示
- 施設詳細表示
- ゼロ件時の代替提案
- 端末内お気に入り
- 端末内匿名検索ログ
- 同一ブラウザのログまたはデモデータを用いた行政KPI・需給マップ
- 施設詳細での情報未確認・180日超の注意表示
- Excel、CSV、JSON、GeoJSONを用いたビルド時データ変換
- 行政画面での簡易施策シミュレーション

### 1.2.2 将来拡張対象

- サーバー側匿名検索ログ収集
- 条件ごとの必須・希望指定
- Geolocation API、駅名、地図タップによる検索起点指定
- 施設職員向け施設情報更新画面と臨時情報更新
- プライバシー設定、ログ保存拒否、ログ削除
- デモデータ切替と画面上のデータ取込
- 行政職員・施設職員・管理者の認証・認可
- 家族アカウント、招待、端末間お気に入り共有
- 経路探索APIを用いた実経路時間
- 坂道、駅エレベーター、ベビーカー経路、公共交通情報の考慮
- 予約システム連携
- 市公式LINE連携
- 混雑状況投稿・自動取得
- 根拠データ・分析モデルに基づく本格的な施策シミュレーション
- 利用実績・アンケート等との統合分析
- 他自治体展開

### 1.2.3 対象外

- 出生数や家庭の困難度を予測・スコアリングする機能
- 本人同意なしに個別家庭を行政支援対象として特定する機能
- 医療診断、緊急度判定、医療相談の代替
- 施設予約の確定処理
- MVPでの本番公開運用

## 1.3 用語定義

| 用語 | 定義 |
|---|---|
| 施設 | 子育て支援施設、公園、公共施設、医療機関、相談窓口等、検索対象となる場所またはサービス |
| 利用可能性 | 年齢、日時、開館、予約、設備、天候、距離等から算出する「条件に合う可能性」。実際の利用を保証しない |
| 必須条件 | 不一致の場合、その施設を検索結果の通常候補から除外する条件 |
| 希望条件 | 不一致でも除外せず、条件一致度のスコアを下げる条件 |
| 条件一致度 | 希望条件の一致状況、距離、情報鮮度等から算出する0〜100の表示用スコア |
| 未充足需要 | 検索意図があるにもかかわらず、必須条件を満たす施設が0件である状態 |
| 代替提案 | 必須条件の一部緩和、日時変更、近隣地域、相談窓口等を提示する機能 |
| 検索セッション | 条件入力開始から検索結果確認または離脱までの一連の操作 |
| 匿名検索ログ | 氏名、電話番号、正確な住所・緯度経度を含まない検索記録 |
| 地域 | 町丁単位の集計領域。特定できない場合は `UNKNOWN` |
| 要確認 | 施設情報に欠損がある、または最終確認日から設定日数を超えており、公式情報への確認を促す状態 |
| MVP | 授業・実証前のプロトタイプとして、価値と技術成立性を確認する最小実装 |

## 1.4 アクターと権限

| アクター | MVPで可能な操作 | MVPで不可 | 将来 |
|---|---|---|---|
| 保護者 | 検索、位置同意、結果閲覧、詳細閲覧、お気に入り、ログ削除 | 端末間共有、予約 | アカウント、家族共有、予約連携 |
| 共同保護者・家族 | 同一端末のお気に入り閲覧 | 別端末共有 | 家族グループ参加 |
| 行政職員 | デモ用 `/admin`、`/admin/map` の閲覧 | 本番データ閲覧、個票閲覧 | 認証後に集計データ閲覧 |
| 施設職員 | デモ用施設管理画面で担当施設情報を編集 | 本人確認、他端末反映、真正性保証 | 認証・担当施設単位の更新 |
| システム管理者 | データ取込、施設追加・編集、設定変更 | 本番権限管理 | 認証、監査、データ運用 |
| 外部天気サービス | 指定地点・日時に対応する天候情報を返す | 利用者情報の保持 | SLA・キャッシュ・複数業者切替 |

> **MVP注意**: 認証なしのため、アクター区分は画面上の役割であり、セキュリティ境界ではない。MVPをインターネットへ公開して実データを扱ってはならない。

## 1.5 機能一覧

### 1.5.1 MVP必須機能

> **実装状態の読み方**: 次表の優先度は要求上の優先度であり、実装完了を意味しない。実装状態は0.5節を正とする。F-002、F-012、F-015、F-016、F-019は未実装、F-003、F-007、F-009、F-011、F-013、F-014、F-017、F-018は一部実装である。

| ID | 機能名 | 主アクター | 優先度 |
|---|---|---|---|
| F-001 | 検索条件入力 | 保護者 | Must |
| F-002 | 現在地・指定地点入力 | 保護者 | Must |
| F-003 | 天候自動取得 | システム | Must |
| F-004 | 施設利用可否判定 | システム | Must |
| F-005 | 距離・推定移動時間算出 | システム | Must |
| F-006 | 条件一致度算出・並べ替え | システム | Must |
| F-007 | 検索結果一覧・地図表示 | 保護者 | Must |
| F-008 | 施設詳細表示 | 保護者 | Must |
| F-009 | ゼロ件時代替提案 | 保護者 | Must |
| F-010 | お気に入り管理 | 保護者 | Must |
| F-011 | 匿名検索ログ端末内保存 | システム | Must |
| F-012 | プライバシー設定・ログ削除 | 保護者 | Must |
| F-013 | 行政KPIダッシュボード | 行政職員 | Must |
| F-014 | 需給ヒートマップ | 行政職員 | Must |
| F-015 | 施設情報登録・更新 | 施設職員・管理者 | Must |
| F-016 | 臨時休館・イベント・混雑情報更新 | 施設職員 | Must |
| F-017 | 施設・人口・地域データ取込 | 管理者 | Must |
| F-018 | 情報鮮度・欠損警告 | システム | Must |
| F-019 | デモデータ切替 | 管理者 | Should |

### 1.5.2 将来拡張機能

| ID | 機能名 | 前提 |
|---|---|---|
| F-101 | 職員認証・ロール認可 | 認証基盤の選定 |
| F-102 | サーバー匿名ログ収集 | プライバシー影響評価、保存期間決定 |
| F-103 | 家族共有 | 利用者アカウント、招待・解除 |
| F-104 | 実経路・公共交通移動時間 | ルートAPI契約 |
| F-105 | 予約連携 | 施設側予約API |
| F-106 | 根拠データ・分析モデルに基づく本格的な施策シミュレーション | サーバー分析基盤、モデル定義（固定係数による簡易UIは実装済み） |
| F-107 | 市公式LINE連携 | LINE公式アカウント、認証設計 |
| F-108 | 混雑状況投稿・自動取得 | 不正投稿対策、情報鮮度設計 |

## 1.6 機能ごとの詳細

### F-001 検索条件入力

| 項目 | 内容 |
|---|---|
| 概要 | 子どもの年齢、利用日時、目的、屋内外、予約、設備、移動手段、距離・時間上限等を入力し、各条件を必須または希望として指定する |
| アクター | 保護者 |
| 事前条件 | `/search` が表示され、施設マスタが読込済みである |
| 基本フロー | 1. 利用者が条件を入力する。2. 条件ごとに必須／希望を選択する。3. システムが入力を逐次検証する。4. 有効な場合に検索ボタンを有効化する。5. 検索実行時に `SearchCriteria` を生成する |
| 代替フロー | 日時未入力時は現在日時を初期値とする。位置情報を使わない場合は町名・駅名・地図指定を利用する |
| 異常系 | 年齢や日時が範囲外、位置未指定、必須条件値が空の場合は検索を開始せず、該当項目直下にエラーを表示する |
| 事後条件 | 検証済み検索条件がF-003〜F-006へ渡される |
| 出力 | `SearchCriteria`、入力エラー一覧 |

**入力・バリデーション**

| 項目 | 型 | 必須 | 検証 |
|---|---|---:|---|
| childAgeMonths | integer | ○ | 0〜216か月。資料上の対象上限は未定のため設定値化 |
| desiredDateTime | ISO-8601 datetime | ○ | 現在から365日以内。過去日時は不可 |
| origin | GeoPointまたはAreaId | ○ | 緯度-90〜90、経度-180〜180。正確な位置は保存しない |
| transportMode | enum | ○ | WALK、BICYCLE、STROLLER、PUBLIC_TRANSIT |
| purposes | enum[] | ○ | 1件以上。PLAY、INTERACTION、CHILDCARE、CONSULTATION、MEDICAL等 |
| indoorOutdoor | enum | 任意 | INDOOR、OUTDOOR、EITHER |
| reservationPreference | enum | 任意 | NOT_REQUIRED、ACCEPT_REQUIRED、EITHER |
| equipment | enum[] | 任意 | NURSING_ROOM、DIAPER_CHANGE、BICYCLE_PARKING等 |
| maxTravelMinutes | integer | 任意 | 1〜180 |
| criterionPriority | enum | 条件ごと | REQUIREDまたはPREFERRED |

### F-002 現在地・指定地点入力

| 項目 | 内容 |
|---|---|
| 概要 | ブラウザ位置情報、町名・駅名、地図タップのいずれかで検索起点を設定する |
| アクター | 保護者 |
| 事前条件 | 検索条件画面が表示されている |
| 基本フロー | 1. 利用者が現在地利用を選ぶ。2. 利用目的と保存しないことを表示する。3. 同意後にGeolocation APIを呼ぶ。4. 取得地点を町丁へ変換する。5. 検索処理には緯度経度、ログにはAreaIdのみを渡す |
| 代替フロー | 利用者が町名・駅名または地図指定を選ぶ |
| 異常系 | 拒否、タイムアウト、位置精度不足時は現在地を保存せず、手動指定へ誘導する。町丁判定不能時はログ用AreaIdを `UNKNOWN` とする |
| 事後条件 | 検索起点が設定される |
| 出力 | 検索用GeoPoint、ログ用AreaId |

### F-003 天候自動取得

| 項目 | 内容 |
|---|---|
| 概要 | 検索地点と希望日時を基に天候を取得し、屋内外の適合判定に利用する |
| アクター | システム、外部天気サービス |
| 事前条件 | 検索地点と日時が有効である |
| 基本フロー | 1. `WeatherProvider`へ地点・日時を送る。2. 降水、気温、警報相当情報を受け取る。3. `WeatherSuitability`を生成する。4. 屋内外条件のスコアまたは除外判定へ反映する |
| 代替フロー | APIが予報対象外日時の場合、天候をUNKNOWNとして検索を継続する |
| 異常系 | 2秒以内に応答しない、HTTPエラー、レート制限時はエラーを画面上部に非阻害通知し、天候をUNKNOWNとして検索を継続する |
| 事後条件 | 天候情報またはUNKNOWNが検索サービスへ渡る |
| 入力 | 緯度、経度、希望日時 |
| 出力 | condition、precipitationProbability、temperature、observedAt、sourceStatus |

**仮定 A-001**: 天気API事業者は未決。アプリ本体はプロバイダ非依存のアダプターを介する。

### F-004 施設利用可否判定

| 項目 | 内容 |
|---|---|
| 概要 | 必須条件の不一致を除外し、施設が指定日時に利用できる可能性を判定する |
| アクター | システム |
| 事前条件 | 検証済み検索条件、施設情報、天候情報がある |
| 基本フロー | 1. 対象年齢を判定。2. 営業曜日・時間・臨時休館を判定。3. 予約要否を判定。4. 施設種別・目的・設備を判定。5. 屋内外と天候を判定。6. 必須条件がすべて一致すれば候補とする |
| 代替フロー | 情報欠損または古い場合、該当項目をUNKNOWNとして「要確認」を付ける。必須項目がUNKNOWNの場合も結果には残すが、確認必須として最下位群へ配置する |
| 異常系 | 営業時間の矛盾、年齢範囲逆転等の不正マスタは候補から除外し、データ品質エラーへ記録する |
| 事後条件 | `AvailabilityAssessment`が生成される |
| 出力 | ELIGIBLE、INELIGIBLE、REQUIRES_CONFIRMATION、理由一覧 |

**不変条件**

- `targetAgeMinMonths <= targetAgeMaxMonths`
- 営業時間帯は開始時刻と終了時刻を持ち、日跨ぎを明示する
- 臨時休館が通常営業時間より優先される
- 必須条件の明示的不一致は通常候補へ含めない
- 情報不明は不一致と同一視せず、`REQUIRES_CONFIRMATION` とする

### F-005 距離・推定移動時間算出

| 項目 | 内容 |
|---|---|
| 概要 | Haversine式による直線距離と、移動手段別固定速度で推定移動時間を算出する |
| アクター | システム |
| 事前条件 | 起点・施設の緯度経度、移動手段が有効 |
| 基本フロー | 1. 直線距離kmを算出。2. 移動手段別速度で割る。3. 分へ切り上げる。4. 上限条件を判定する |
| 代替フロー | 施設座標がない場合は移動時間UNKNOWNとして要確認にする |
| 異常系 | 不正座標はデータ品質エラーとして施設を除外する |
| 事後条件 | `TravelEstimate`が生成される |
| 出力 | distanceKm、estimatedMinutes、estimationMethod=`HAVERSINE_FIXED_SPEED` |

**仮定 A-002: MVP固定速度**

| 移動手段 | 速度 |
|---|---:|
| 徒歩 | 4.0 km/h |
| ベビーカー | 3.0 km/h |
| 自転車 | 12.0 km/h |
| 公共交通 | MVPでは5.0 km/h相当の簡易値。実用精度を保証しない |

固定速度は設定ファイルから変更可能とする。

### F-006 条件一致度算出・並べ替え

| 項目 | 内容 |
|---|---|
| 概要 | 必須条件通過後の施設について、希望条件、距離、情報鮮度等を0〜100で評価する |
| アクター | システム |
| 事前条件 | F-004、F-005が完了している |
| 基本フロー | 1. 希望条件ごとの一致点を加算。2. 移動時間に応じて点数化。3. 情報鮮度を反映。4. 100点へ正規化。5. 点数降順、移動時間昇順、施設名順で安定ソートする |
| 代替フロー | 点数計算不能項目は分母から除外し、信頼度を低下させる |
| 異常系 | 重み合計が0の場合はスコアを算出せず、距離順にする |
| 事後条件 | 順序付き検索結果が生成される |
| 出力 | matchScore、scoreBreakdown、confidence |

**仮定 A-003: 初期重み**

- 希望条件一致: 50%
- 推定移動時間: 30%
- 情報鮮度・完全性: 20%

重みは設定値とし、管理画面からの直接変更はMVP対象外とする。

### F-007 検索結果一覧・地図表示

| 項目 | 内容 |
|---|---|
| 概要 | 検索結果を同一データ源から一覧とLeaflet地図へ表示する |
| アクター | 保護者 |
| 事前条件 | 検索処理が成功している |
| 基本フロー | 1. スコア順一覧を表示。2. 同じ施設を地図マーカー表示。3. 一覧選択でマーカーを強調。4. マーカー選択で一覧をスクロール。5. 詳細へ遷移する |
| 代替フロー | 地図ライブラリ読込失敗時は一覧のみ表示する |
| 異常系 | 施設0件はF-009へ遷移。部分データ欠損は項目単位で「不明」「要確認」と表示する |
| 事後条件 | 利用者が候補を比較できる |
| 出力 | 施設名、種別、住所、距離、推定時間、開館状況、対象年齢、予約、設備、スコア、要確認表示 |

### F-008 施設詳細表示

| 項目 | 内容 |
|---|---|
| 概要 | `/facilities/:facilityId` で施設の利用判断に必要な情報を表示する |
| アクター | 保護者 |
| 事前条件 | facilityIdが存在する |
| 基本フロー | 施設情報、営業情報、設備、連絡先、最終確認日、検索条件との適合理由を表示する |
| 代替フロー | 不明項目は「情報なし」とし、公式URLまたは電話での確認を促す |
| 異常系 | facilityId不存在時は404相当画面を表示し、検索結果へ戻る導線を提供する |
| 事後条件 | 詳細表示イベントが端末内ログの当該検索セッションへ関連付けられる |
| 出力 | 施設詳細、適合・不適合理由、公式URL、電話番号、要確認理由 |

### F-009 ゼロ件時代替提案

| 項目 | 内容 |
|---|---|
| 概要 | 必須条件を満たす施設が0件の場合に、次の行動を提示する |
| アクター | 保護者 |
| 事前条件 | F-004の通常候補が0件 |
| 基本フロー | 1. 緩和可能な必須条件を1つずつ外して再検索。2. 翌日の同時刻を検索。3. 隣接地域を検索。4. 公園・公共施設、オンライン・電話相談を提示。5. 緩和内容を明示する |
| 代替フロー | 代替候補も0件なら、市公式窓口または緊急性に応じない一般相談先を表示する |
| 異常系 | 再検索が失敗した場合は入力条件を保持し、再試行ボタンを表示する |
| 事後条件 | 代替候補または相談導線が表示される |
| 出力 | proposalType、relaxedCriterion、候補、注意文 |

**緩和順序の仮定 A-004**

1. 希望条件はそのままスコアのみ変更
2. 距離・時間上限を25%拡大
3. 設備条件を1件ずつ緩和
4. 屋内外をEITHERへ変更
5. 予約要否をEITHERへ変更
6. 日時を翌日同時刻へ変更

対象年齢と明示的臨時休館は自動緩和しない。

### F-010 お気に入り管理

| 項目 | 内容 |
|---|---|
| 概要 | 施設を同一ブラウザのlocalStorageへ登録・解除・一覧表示する |
| アクター | 保護者、共同保護者・家族 |
| 事前条件 | ブラウザがlocalStorageを利用可能 |
| 基本フロー | 1. 詳細または結果から登録。2. 重複を排除。3. `/favorites` に表示。4. 解除可能 |
| 代替フロー | 施設が削除済みの場合は「掲載終了」として解除のみ可能にする |
| 異常系 | 容量超過・利用不可時は保存せず、端末内保存できない旨を通知する |
| 事後条件 | お気に入り一覧が更新される |
| 出力 | favoriteFacilityIds、updatedAt |

### F-011 匿名検索ログ端末内保存

| 項目 | 内容 |
|---|---|
| 概要 | 検索条件と結果概要を個人特定情報なしでlocalStorageへ保存する |
| アクター | システム |
| 事前条件 | 利用者がログ利用を拒否していない。検索が実行された |
| 基本フロー | 1. 一意なlogIdを生成。2. 正確な位置をAreaIdへ変換。3. 条件・結果数・ゼロ件を保存。4. 詳細選択時に施設種別のみ追記。5. 保存期限超過ログを削除する |
| 代替フロー | AreaId判定不能時は `UNKNOWN` を保存する |
| 異常系 | localStorage書込失敗時も検索結果表示は継続し、ログ保存失敗を非阻害通知する |
| 事後条件 | 同一ブラウザの管理画面から集計可能になる |
| 出力 | SearchLog |

**保存禁止項目**

- 氏名
- 電話番号
- メールアドレス
- 正確な住所
- 正確な緯度経度
- 端末識別子、広告識別子
- 家庭困難度等の推定値

### F-012 プライバシー設定・ログ削除

| 項目 | 内容 |
|---|---|
| 概要 | 位置情報利用、匿名ログ保存の説明・選択・削除を提供する |
| アクター | 保護者 |
| 事前条件 | アプリが起動している |
| 基本フロー | 初回利用時に目的を説明し、位置情報とログ保存を別々に選択可能にする。設定画面から全検索ログを削除できる |
| 代替フロー | ログ保存を拒否しても検索・お気に入りは利用可能 |
| 異常系 | 削除失敗時は成功表示をせず、再試行を提示する |
| 事後条件 | 同意状態または保存ログが更新される |
| 出力 | consentSettings、削除件数 |

### F-013 行政KPIダッシュボード

| 項目 | 内容 |
|---|---|
| 概要 | `/admin` で同一ブラウザの匿名ログまたはデモ用取込データを集計表示する |
| アクター | 行政職員 |
| 事前条件 | MVPデモモードである。ログまたはデモデータが存在する |
| 基本フロー | 1. 期間・地域・年齢・時間帯・種別を選択。2. 集計サービスがログを集計。3. 検索回数、ゼロ件数・率、年齢別、時間帯別、施設種別別、地域別、詳細選択数を表示する |
| 代替フロー | データ0件時は空状態とデモデータ読込導線を表示する |
| 異常系 | 不正レコードは集計から除外し、除外件数を表示する |
| 事後条件 | 指定条件の集計値が表示される |
| 出力 | DashboardMetrics、グラフデータ |

> MVPの数値は同一端末またはデモデータに限られ、市全体の需要を代表しない旨を画面に常時表示する。

### F-014 需給ヒートマップ

| 項目 | 内容 |
|---|---|
| 概要 | `/admin/map` で町丁別人口、施設供給、検索需要、ゼロ件率を地図表示する |
| アクター | 行政職員 |
| 事前条件 | 地域境界、人口、施設、検索ログまたはデモ集計データが読込済み |
| 基本フロー | 1. 指標を選択。2. 地域ごとの値を算出。3. 段階区分で着色。4. 地域選択で内訳を表示する |
| 代替フロー | 検索ログがない場合、人口・施設供給のみを表示する |
| 異常系 | 地域境界欠損時は該当地域を一覧へ表示し、地図着色対象外とする |
| 事後条件 | 地域別需給指標を比較できる |
| 出力 | areaId、人口、施設数、アクセス可能施設数、検索数、ゼロ件率、データ品質 |

### F-015 施設情報登録・更新

| 項目 | 内容 |
|---|---|
| 概要 | `/admin/facilities` で施設基本情報、対象年齢、営業時間、予約、料金、設備、連絡先、最終確認日を編集する |
| アクター | 施設職員、システム管理者 |
| 事前条件 | MVPデモモード。施設マスタが読込済み |
| 基本フロー | 1. 施設を選択または新規作成。2. 項目を編集。3. 入力検証。4. プレビュー。5. 保存。6. localStorageの更新オーバーレイへバージョン付きで反映する |
| 代替フロー | 更新を取消した場合、変更を破棄する。データエクスポートでJSONとして保存できる |
| 異常系 | バージョン不一致時は競合内容を表示し、再読込または上書きを選択させる。不正データは保存しない |
| 事後条件 | 同一ブラウザの検索・詳細へ更新内容が反映される |
| 出力 | Facility、FacilityChangeRecord |

**同時更新制御**

- `version` による楽観ロックを使用する。
- 編集開始時versionと保存時versionが異なる場合はHTTP 409相当の競合として扱う。
- MVPでは同一オリジンの複数タブに限り `storage` イベントで変更を通知する。
- 端末間競合は検知できない。将来のサーバー保存で解決する。

### F-016 臨時休館・イベント・混雑情報更新

| 項目 | 内容 |
|---|---|
| 概要 | 施設の通常スケジュールを変更せず、期間限定の運用情報を追加する |
| アクター | 施設職員 |
| 事前条件 | 対象施設が存在する |
| 基本フロー | 1. 種別を選択。2. 開始・終了日時と内容を入力。3. 保存。4. 検索判定へ即時反映する |
| 代替フロー | 終了日時未指定の混雑情報は設定時間後に自動失効させる |
| 異常系 | 終了が開始以前、期間重複による矛盾、内容空欄は保存しない |
| 事後条件 | `OperationalNotice` が有効期間中に検索・詳細へ反映される |
| 出力 | TEMPORARY_CLOSURE、EVENT、CONGESTIONの通知 |

### F-017 施設・人口・地域データ取込

| 項目 | 内容 |
|---|---|
| 概要 | CSV、JSON、GeoJSONからデータを検証し、MVP用データセットへ取り込む |
| アクター | システム管理者 |
| 事前条件 | 対応形式のファイルがある |
| 基本フロー | 1. ファイル選択。2. 文字コード・構文検証。3. スキーマ検証。4. 重複・参照整合性検証。5. エラー一覧とプレビュー表示。6. 問題なければ取込。7. 元データのバージョンを記録する |
| 代替フロー | エラー行のみ除外して取り込む場合、利用者の明示確認を必須とする |
| 異常系 | 必須列欠損、ID重複、座標不正、GeoJSON不正時は全件取込を中止する |
| 事後条件 | 新データセットが検索・分析で利用可能になる |
| 出力 | 成功件数、警告件数、失敗件数、エラーCSV |

### F-018 情報鮮度・欠損警告

| 項目 | 内容 |
|---|---|
| 概要 | 最終確認日または必須情報の欠損から「要確認」を判定する |
| アクター | システム |
| 事前条件 | 施設情報が読み込まれている |
| 基本フロー | 1. `lastVerifiedAt` と基準日を比較。2. 設定日数超過または未設定なら要確認。3. 年齢、営業時間、連絡先等の欠損理由を列挙。4. 結果・詳細へ表示する |
| 代替フロー | 公式URLまたは電話番号がある場合は確認導線を表示する |
| 異常系 | 最終確認日が未来の場合はデータ品質エラーとし、要確認にする |
| 事後条件 | `DataQualityAssessment` が付与される |
| 出力 | FRESH、STALE、INCOMPLETE、INVALID、reasonCodes |

**確認事項 Q-001**: 「古い」と判定する日数が未決。`FACILITY_STALE_DAYS` を必須設定値とし、確定までは開発用初期値180日を使用する案、90日、365日の選択肢を残す。

### F-019 デモデータ切替

| 項目 | 内容 |
|---|---|
| 概要 | 行政画面で端末内ログとサンプル集計データを切り替える |
| アクター | 管理者、行政職員 |
| 事前条件 | MVPデモモード |
| 基本フロー | データソースを「この端末」「サンプル」「取込済み」から選択し、画面上に選択中ソースを明示する |
| 異常系 | 不正サンプルは選択不可とし、検証エラーを表示する |
| 事後条件 | 以後のKPI・地図集計が指定ソースを利用する |
| 出力 | activeDataSource |

## 1.7 非機能要件

### 1.7.1 性能

| ID | 要件 | 検証方法 |
|---|---|---|
| NF-001 | 受入試験用データ最大1,000施設に対し、検索ボタン押下から一覧初回描画まで95パーセンタイル3秒以内 | 指定端末・Chrome/Safariで30回測定 |
| NF-002 | 条件変更後のクライアント内再検索は95パーセンタイル1秒以内 | 30回測定 |
| NF-003 | 地図利用不可時も一覧は3秒以内に表示される | 地図通信遮断試験 |
| NF-004 | 天気APIは2秒でタイムアウトし、検索全体を停止させない | API遅延・500応答試験 |
| NF-005 | localStorageのログが5,000件ある状態で行政KPI初回表示5秒以内 | テストデータ投入後測定 |

**仮定 A-005**: 性能試験用施設数は1,000件。実データ件数確定後に見直す。

### 1.7.2 可用性

| ID | 要件 |
|---|---|
| NF-006 | MVPは授業・実証デモ用であり、24時間365日のSLAを設定しない |
| NF-007 | 天気API、地図タイル、位置情報のいずれかが利用不可でも、手動地点と一覧検索で主要機能を継続できる |
| NF-008 | アプリ同梱施設データの読込失敗時は、空画面ではなく障害説明と再読込を表示する |
| NF-009 | 将来の実運用では月間稼働率目標、計画停止、復旧目標を別途定義する |

### 1.7.3 セキュリティ・プライバシー

| ID | 要件 |
|---|---|
| NF-010 | 正確な現在地は検索処理中のメモリにのみ保持し、localStorage、URL、アクセスログへ保存しない |
| NF-011 | 位置情報はブラウザ許可要求前に利用目的を説明し、拒否しても手動検索可能とする |
| NF-012 | 検索ログに氏名、連絡先、正確な住所・座標、永続端末識別子を含めない |
| NF-013 | 行政画面に個人単位の時系列行動を表示しない。MVPでも原則として集計値を表示する |
| NF-014 | 家庭の困難度・虐待リスク・支援優先度を検索履歴から推定しない |
| NF-015 | MVPの認証なし管理画面は `DEMO_MODE=true` かつ非本番環境でのみ有効化できる。productionビルドでは起動時に拒否する |
| NF-016 | 外部URLは `https` のみ許可し、表示時に安全なリンク属性を付与する |
| NF-017 | 画面入力・取込データはHTMLとして解釈せず、文字列としてエスケープする |
| NF-018 | 将来の本番運用前に行政・施設管理画面へ認証とロール認可を実装する |

### 1.7.4 ログ・監査

| ID | 要件 |
|---|---|
| NF-019 | 検索ログはlocalStorageへ保存し、保存失敗が検索機能を停止させない |
| NF-020 | 施設更新時に、変更日時、施設ID、変更項目、旧値、新値、versionを端末内変更履歴へ記録する |
| NF-021 | MVPは認証がないため、更新者の実在性を監査できない。actorは `DEMO_FACILITY_STAFF` または `DEMO_ADMIN` とする |
| NF-022 | 不正データ、取込失敗、天気API失敗、競合を構造化エラーとして開発コンソールと画面通知へ出す。正確な位置は含めない |
| NF-023 | 検索ログ保存期間は設定値とし、アプリ起動時および管理画面表示時に期限超過分を削除する |

**確認事項 Q-002**: 検索ログ保存期間は未決。30日、90日、180日のいずれかを実証前に決定する。

### 1.7.5 バックアップ・復元

| ID | 要件 |
|---|---|
| NF-024 | 元となる施設・人口・地域データはGit等の版管理対象とし、変更履歴を保持する |
| NF-025 | localStorageの検索ログ・お気に入りはブラウザ削除により消失し得ることを明示し、本番バックアップ対象とはしない |
| NF-026 | 施設更新オーバーレイとデモログをJSONでエクスポート・インポートできる |
| NF-027 | インポート前に現在データのエクスポートを促し、復元可能性を確保する |

### 1.7.6 アクセシビリティ・ユーザビリティ

| ID | 要件 |
|---|---|
| NF-028 | すべての入力に可視ラベル、エラー文、必須・希望の状態を提供する |
| NF-029 | キーボードのみで検索、結果選択、詳細、お気に入り、管理編集を操作できる |
| NF-030 | 色だけで状態を表さず、開館・要確認・必須不一致等を文字とアイコンで示す |
| NF-031 | タップ対象は原則44×44 CSS px以上とする |
| NF-032 | 200%拡大時に主要操作が横スクロールなしで利用できる |
| NF-033 | 自動テストで重大なアクセシビリティ違反0件を受入条件とする |
| NF-034 | 保護者向け画面はスマートフォン幅320〜430pxを主要対象、行政画面は768px以上を主要対象とする |

### 1.7.7 保守性・拡張性

| ID | 要件 |
|---|---|
| NF-035 | 検索条件判定、移動時間、天気取得、データ保存をインターフェース分離する |
| NF-036 | Haversine推定を将来のルートAPI実装へ差し替え可能にする |
| NF-037 | localStorageリポジトリを将来のサーバーAPIリポジトリへ差し替え可能にする |
| NF-038 | 施設種別・設備・目的はEnum固定だけでなく、表示名マスタにより追加可能にする |
| NF-039 | 施設データ、人口データ、検索ログのスキーマバージョンを保持する |

## 1.8 データ要件

### 1.8.1 Facility

| 項目 | 型 | 必須 | 制約 |
|---|---|---:|---|
| facilityId | UUID/String | ○ | 一意、不変 |
| name | String | ○ | 1〜100文字 |
| category | FacilityCategory | ○ | 定義済み値 |
| address | String | ○ | 1〜200文字 |
| location | GeoPoint | 原則○ | 不明時は地図表示・距離計算不可 |
| areaId | String | ○ | Area参照。判定不能はUNKNOWN不可、施設は原則町丁確定 |
| targetAgeRange | AgeRange | 任意 | min <= max |
| purposes | Purpose[] | ○ | 1件以上 |
| environments | INDOOR/OUTDOOR[] | ○ | 1件以上 |
| schedules | OperatingSchedule[] | 任意 | 曜日・期間別に複数保持 |
| reservationPolicy | ReservationPolicy | 任意 | REQUIRED/NOT_REQUIRED/CONDITIONAL/UNKNOWN |
| fee | MoneyOrDescription | 任意 | 金額または説明 |
| equipment | EquipmentSet | 任意 | 設備の有無・不明 |
| phone | String | 任意 | 表示用。形式検証は緩やか |
| officialUrl | URL | 任意 | https推奨 |
| lastVerifiedAt | Date | 任意 | 未来日不可 |
| status | FacilityLifecycleStatus | ○ | DRAFT等 |
| version | Integer | ○ | 1以上、更新ごとに+1 |
| updatedAt | DateTime | ○ | ISO-8601 |

### 1.8.2 OperatingSchedule

| 項目 | 型 | 必須 | 制約 |
|---|---|---:|---|
| scheduleId | String | ○ | 施設内一意 |
| dayOfWeek | DayOfWeek | ○ | MON〜SUN |
| opensAt | LocalTime | ○ | HH:mm |
| closesAt | LocalTime | ○ | HH:mm |
| crossesMidnight | Boolean | ○ | 日跨ぎ明示 |
| validFrom | Date | 任意 | validFrom <= validTo |
| validTo | Date | 任意 | 期間限定運用 |

### 1.8.3 OperationalNotice

| 項目 | 型 | 必須 | 制約 |
|---|---|---:|---|
| noticeId | String | ○ | 一意 |
| facilityId | String | ○ | Facility参照 |
| type | NoticeType | ○ | TEMPORARY_CLOSURE/EVENT/CONGESTION |
| startsAt | DateTime | ○ |  |
| endsAt | DateTime | ○ | startsAt < endsAt |
| title | String | ○ | 1〜100文字 |
| description | String | 任意 | 500文字以内 |
| congestionLevel | Enum | 条件付き | type=CONGESTION時のみ |

### 1.8.4 SearchCriteria / SearchCriterion

| 項目 | 型 | 必須 | 説明 |
|---|---|---:|---|
| criteriaId | UUID | ○ | 検索ごとに生成 |
| desiredDateTime | DateTime | ○ | 利用希望日時 |
| origin | GeoPoint | ○ | 保存禁止、処理中のみ |
| areaIdForLog | String | ○ | 町丁またはUNKNOWN |
| childAgeMonths | Integer | ○ | 月齢 |
| transportMode | TransportMode | ○ |  |
| criteria | SearchCriterion[] | ○ | 各条件と優先度 |
| weather | WeatherSnapshot | 任意 | 取得失敗時UNKNOWN |

`SearchCriterion` は `key`, `value`, `priority(REQUIRED/PREFERRED)`, `weight` を持つ。

### 1.8.5 SearchLog

| 項目 | 型 | 必須 | 保存可否 |
|---|---|---:|---|
| logId | UUID | ○ | 保存 |
| schemaVersion | String | ○ | 保存 |
| searchedAt | DateTime | ○ | 保存 |
| areaId | String | ○ | 保存。UNKNOWN可 |
| childAgeBand | Enum/Integer | ○ | 保存。行政表示は年齢帯へ集計 |
| desiredDayOfWeek | Enum | ○ | 保存 |
| desiredTimeBand | Enum | ○ | 保存 |
| purposeCodes | String[] | ○ | 保存 |
| transportMode | Enum | ○ | 保存 |
| indoorOutdoor | Enum | 任意 | 保存 |
| reservationPreference | Enum | 任意 | 保存 |
| resultCount | Integer | ○ | 0以上 |
| zeroResult | Boolean | ○ | `resultCount == 0` |
| selectedFacilityCategory | Enum | 任意 | 詳細選択後に保存 |
| originLatitude/Longitude | - | - | **保存禁止** |
| address/name/contact | - | - | **保存禁止** |

### 1.8.6 Area / PopulationRecord

| エンティティ | 項目 |
|---|---|
| Area | areaId、areaName、geometry、adjacentAreaIds、dataVersion |
| PopulationRecord | areaId、ageまたはageBand、childPopulation、referenceDate、source |

### 1.8.7 FavoriteList

- localStorageキー: `kosodate.favorite.v1`
- 値: `{ schemaVersion, facilityIds[], updatedAt }`
- facilityIdは重複不可。
- 施設の個人メモ、訪問履歴はMVPでは保存しない。

### 1.8.8 FacilityChangeRecord

- localStorageキー: `kosodate.facilityChanges.v1`
- 変更前後の差分、facilityId、changedAt、baseVersion、newVersionを保存する。
- 認証なしのため更新者個人は記録しない。

## 1.9 外部インターフェース

### 1.9.1 ブラウザGeolocation API

- 入力: 利用者の明示操作
- 出力: latitude、longitude、accuracy
- タイムアウト: 10秒
- 保存: メモリのみ
- エラー: PERMISSION_DENIED、POSITION_UNAVAILABLE、TIMEOUTを区別して表示

### 1.9.2 天気API

```text
WeatherProvider.getWeather(
  point: GeoPoint,
  at: DateTime
): Promise<WeatherSnapshot>
```

`WeatherSnapshot`:

```json
{
  "condition": "CLEAR|CLOUDY|RAIN|SNOW|EXTREME|UNKNOWN",
  "precipitationProbability": 0,
  "temperatureCelsius": 20.0,
  "observedOrForecastAt": "2026-07-21T09:00:00+09:00",
  "provider": "TBD"
}
```

- APIキーをフロントエンドへ直接埋め込まない方式を推奨する。
- MVPが完全静的構成の場合は、キー不要のサービスまたは開発用プロキシが必要。
- 2秒でフォールバックする。

### 1.9.3 地図表示

- Leaflet等のWeb地図ライブラリを利用する。
- 地図タイル事業者の利用規約・レート制限を確認する。
- 地図障害時も一覧検索を維持する。

### 1.9.4 データ取込

- 施設: CSV/JSON
- 人口: CSV/JSON
- 地域境界: GeoJSON
- 文字コード: UTF-8
- 日付: ISO-8601
- 緯度経度: WGS84
- すべてのファイルに `schemaVersion` または取込定義バージョンを持たせる。

### 1.9.5 将来インターフェース

- ルートAPI
- 市公式LINE
- 施設予約システム
- 施設管理システム
- 公共交通情報
- 混雑状況システム
- サーバー匿名ログAPI

## 1.10 受入条件

| ID | 対応要件 | Given | When | Then |
|---|---|---|---|---|
| AC-001 | F-001 | 有効な年齢・日時・地点・目的が入力済み | 検索を押す | 検索処理が開始される |
| AC-002 | F-001 | 年齢が範囲外 | 検索を押す | 検索されず、年齢欄にエラーが出る |
| AC-003 | F-002 | 位置情報を拒否 | 現在地検索を選ぶ | 手動地点指定へ切り替えられる |
| AC-004 | F-003 | 天気APIが2秒以上応答しない | 検索する | 天候UNKNOWNで検索結果が表示される |
| AC-005 | F-004 | 対象年齢を必須とし、施設が年齢範囲外 | 検索する | 当該施設は通常候補に表示されない |
| AC-006 | F-004 | 授乳室を希望とし、施設にない | 検索する | 施設は表示されるが一致度が下がる |
| AC-007 | F-004/F-018 | 営業時間が不明 | 検索する | 「要確認」と公式確認導線が表示される |
| AC-008 | F-005 | 徒歩4km、固定速度4km/h | 算出する | 推定60分となる |
| AC-009 | F-007 | 候補が3件ある | 結果表示する | 一覧と地図に同じ3施設が表示される |
| AC-010 | F-007 | 地図タイルが失敗 | 結果表示する | 一覧は利用可能である |
| AC-011 | F-009 | 必須条件一致が0件 | 検索する | 緩和内容を明示した代替候補が出る |
| AC-012 | F-010 | 同じ施設を2回お気に入り登録 | 登録する | 1件だけ保存される |
| AC-013 | F-011 | 正確な現在地で検索 | ログを確認する | 緯度経度が含まれずAreaIdのみ含まれる |
| AC-014 | F-011 | 町丁判定不能 | ログ保存する | areaIdがUNKNOWNとなる |
| AC-015 | F-012 | ログ保存を拒否 | 検索する | 検索可能で、SearchLogは追加されない |
| AC-016 | F-013 | 同一端末に10検索、2件ゼロ | KPI表示 | 検索数10、ゼロ率20%となる |
| AC-017 | F-014 | 地域境界・人口・施設データあり | 地図を開く | 地域別指標を選択・比較できる |
| AC-018 | F-015 | 編集開始version=3、保存時version=4 | 保存する | 競合として保存されず、選択肢が出る |
| AC-019 | F-016 | 有効な臨時休館が登録済み | 該当日時で検索 | 施設は開館候補にならない |
| AC-020 | F-017 | facilityId重複の取込ファイル | 取込する | 全件反映されず、重複行が示される |
| AC-021 | F-018 | 最終確認日が閾値超過 | 詳細表示 | 要確認と最終確認日が表示される |
| AC-022 | NF-015 | productionビルドで認証なし管理画面有効 | 起動する | 起動または管理画面公開が拒否される |
| AC-023 | NF-029 | マウスを使用しない | 主要フローを操作 | キーボードのみで完了できる |
| AC-024 | NF-001 | 最大1,000施設 | 30回検索 | 95%以上が3秒以内に初回描画される |

## 1.11 未決事項・確認事項

| ID | 該当箇所 | 問題 | 選択肢 | 影響 |
|---|---|---|---|---|
| Q-001 | F-018 | 施設情報を古いと判定する日数が未決 | 90日／180日／365日／施設種別別 | 要確認表示、運用負荷 |
| Q-002 | NF-023 | 検索ログ保存期間が未決 | 30日／90日／180日 | プライバシー、分析期間 |
| Q-003 | F-003 | 天気API事業者・料金・利用規約が未決 | 公的API／商用API／キー不要API | 実装方式、費用、可用性 |
| Q-004 | F-003 | 悪天候時に屋外必須条件を自動不一致にする閾値が未決 | 降水確率／降水量／警報／利用者判断 | 検索結果の説明可能性 |
| Q-005 | F-005 | 公共交通のMVP固定速度は精度が低い | 非表示／徒歩相当／簡易固定値 | 誤解リスク |
| Q-006 | F-015 | 施設職員が更新できる担当範囲をMVPで検証できない | 全施設編集可／担当施設設定をデモデータで保持 | 将来の権限設計 |
| Q-007 | F-013/F-014 | localStorageだけでは市全体集計不可 | 同一端末デモを維持／匿名ログAPIをMVPへ追加／集計済CSVを運用投入 | 企画価値の実証方法 |
| Q-008 | NF-015 | 認証なし施設更新画面は公開不可 | ローカル限定／IP制限／簡易共通パスワード／本格認証 | 配備可能範囲 |
| Q-009 | F-006 | 条件一致度の重みが未検証 | 初期重み利用／ユーザーテストで調整／スコア非表示 | UXと説明責任 |
| Q-010 | データ | 対象年齢上限・月齢表現が施設ごとに異なる | 月単位統一／年齢帯マスタ／自由記述併用 | 検索精度 |

---

# 2. クラス図

## 2.1 ドメインクラス図

```mermaid
classDiagram
    direction LR

    class SearchSession {
        +String sessionId
        +SearchSessionStatus status
        +DateTime startedAt
        +DateTime completedAt
        +setCriteria(criteria SearchCriteria)
        +startSearch()
        +complete(result SearchResultSet)
        +fail(errorCode String)
    }

    class SearchCriteria {
        +String criteriaId
        +Integer childAgeMonths
        +DateTime desiredDateTime
        +TransportMode transportMode
        +GeoPoint origin
        +String areaIdForLog
        +validate() ValidationResult
        +requiredCriteria() SearchCriterion[]
        +preferredCriteria() SearchCriterion[]
    }

    class SearchCriterion {
        +CriterionKey key
        +String value
        +CriterionPriority priority
        +Decimal weight
        +isRequired() Boolean
    }

    class Facility {
        +String facilityId
        +String name
        +FacilityCategory category
        +String address
        +GeoPoint location
        +String areaId
        +FacilityLifecycleStatus status
        +Integer version
        +Date lastVerifiedAt
        +assessDataQuality(config QualityConfig) DataQualityAssessment
        +applyChange(change FacilityChangeSet)
        +canPublish() Boolean
    }

    class AgeRange {
        +Integer minMonths
        +Integer maxMonths
        +contains(ageMonths Integer) Boolean
    }

    class OperatingSchedule {
        +String scheduleId
        +DayOfWeek dayOfWeek
        +LocalTime opensAt
        +LocalTime closesAt
        +Boolean crossesMidnight
        +Date validFrom
        +Date validTo
        +isOpenAt(at DateTime) Boolean
    }

    class OperationalNotice {
        +String noticeId
        +NoticeType type
        +DateTime startsAt
        +DateTime endsAt
        +String title
        +String description
        +CongestionLevel congestionLevel
        +isEffectiveAt(at DateTime) Boolean
    }

    class EquipmentSet {
        +TriState nursingRoom
        +TriState diaperChanging
        +TriState strollerAccessible
        +TriState bicycleParking
        +TriState carParking
        +satisfies(key CriterionKey) TriState
    }

    class AvailabilityAssessment {
        +EligibilityStatus status
        +String[] matchedReasons
        +String[] unmatchedReasons
        +String[] confirmationReasons
        +isEligible() Boolean
    }

    class DataQualityAssessment {
        +DataQualityStatus status
        +String[] reasonCodes
        +Decimal completenessRate
        +requiresConfirmation() Boolean
    }

    class TravelEstimate {
        +Decimal distanceKm
        +Integer estimatedMinutes
        +TravelEstimationMethod method
    }

    class WeatherSnapshot {
        +WeatherCondition condition
        +Integer precipitationProbability
        +Decimal temperatureCelsius
        +DateTime forecastAt
        +String provider
        +Boolean isUnknown()
    }

    class SearchResultItem {
        +Facility facility
        +AvailabilityAssessment availability
        +TravelEstimate travel
        +DataQualityAssessment dataQuality
        +Decimal matchScore
        +Decimal confidence
    }

    class SearchResultSet {
        +String searchId
        +SearchResultItem[] items
        +AlternativeProposal[] alternatives
        +Integer resultCount
        +Boolean zeroResult
        +sort()
    }

    class AlternativeProposal {
        +AlternativeType type
        +CriterionKey relaxedCriterion
        +String explanation
        +Facility[] facilities
    }

    class SearchService {
        +search(criteria SearchCriteria) SearchResultSet
        +evaluate(facility Facility, criteria SearchCriteria) AvailabilityAssessment
        +rank(items SearchResultItem[]) SearchResultItem[]
    }

    class TravelTimeEstimator {
        <<interface>>
        +estimate(origin GeoPoint, destination GeoPoint, mode TransportMode) TravelEstimate
    }

    class HaversineTravelTimeEstimator {
        +Map speedByMode
        +estimate(origin GeoPoint, destination GeoPoint, mode TransportMode) TravelEstimate
    }

    class WeatherProvider {
        <<interface>>
        +getWeather(point GeoPoint, at DateTime) WeatherSnapshot
    }

    class FacilityRepository {
        <<interface>>
        +findAll() Facility[]
        +findById(id String) Facility
        +save(facility Facility, expectedVersion Integer) Facility
    }

    class BrowserFacilityRepository {
        +Facility[] baseFacilities
        +Map changeOverlay
        +findAll() Facility[]
        +findById(id String) Facility
        +save(facility Facility, expectedVersion Integer) Facility
    }

    class SearchLog {
        +String logId
        +DateTime searchedAt
        +String areaId
        +Integer childAgeBand
        +String[] purposeCodes
        +TransportMode transportMode
        +Integer resultCount
        +Boolean zeroResult
        +FacilityCategory selectedFacilityCategory
        +validatePrivacy() Boolean
    }

    class SearchLogRepository {
        <<interface>>
        +append(log SearchLog)
        +find(filter AnalyticsFilter) SearchLog[]
        +deleteExpired(cutoff DateTime) Integer
        +deleteAll() Integer
    }

    class LocalSearchLogRepository {
        +String storageKey
        +append(log SearchLog)
        +find(filter AnalyticsFilter) SearchLog[]
        +deleteExpired(cutoff DateTime) Integer
        +deleteAll() Integer
    }

    class FavoriteList {
        +String[] facilityIds
        +DateTime updatedAt
        +add(facilityId String)
        +remove(facilityId String)
        +contains(facilityId String) Boolean
    }

    class Area {
        +String areaId
        +String areaName
        +GeoJSON geometry
        +String[] adjacentAreaIds
        +contains(point GeoPoint) Boolean
    }

    class PopulationRecord {
        +String areaId
        +Integer age
        +Integer childPopulation
        +Date referenceDate
    }

    class DemandAnalyticsService {
        +calculateKpi(logs SearchLog[], filter AnalyticsFilter) DashboardMetrics
        +calculateAreaMetrics(areas Area[], logs SearchLog[], facilities Facility[], populations PopulationRecord[]) AreaDemandMetric[]
    }

    class FacilityChangeSet {
        +String facilityId
        +Integer baseVersion
        +Map changedValues
        +DateTime changedAt
        +validate() ValidationResult
    }

    class FacilityUpdateService {
        +update(change FacilityChangeSet) Facility
        +publish(facilityId String) Facility
        +markVerified(facilityId String, date Date) Facility
    }

    class GeoPoint {
        <<valueObject>>
        +Decimal latitude
        +Decimal longitude
        +validate() Boolean
    }

    class CriterionPriority {
        <<enumeration>>
        REQUIRED
        PREFERRED
    }

    class EligibilityStatus {
        <<enumeration>>
        ELIGIBLE
        INELIGIBLE
        REQUIRES_CONFIRMATION
    }

    class FacilityLifecycleStatus {
        <<enumeration>>
        DRAFT
        PUBLISHED_FRESH
        PUBLISHED_STALE
        TEMPORARILY_CLOSED
        ARCHIVED
    }

    SearchSession "1" *-- "1" SearchCriteria : owns
    SearchCriteria "1" *-- "1..*" SearchCriterion : consists of
    SearchCriteria "1" *-- "1" GeoPoint : uses temporarily
    SearchCriterion --> CriterionPriority : classifies

    Facility "1" *-- "0..1" AgeRange : defines
    Facility "1" *-- "0..*" OperatingSchedule : owns
    Facility "1" *-- "0..*" OperationalNotice : owns
    Facility "1" *-- "1" EquipmentSet : owns
    Facility "1" *-- "1" GeoPoint : located at
    Facility --> FacilityLifecycleStatus : has

    SearchService --> FacilityRepository : queries
    SearchService --> TravelTimeEstimator : estimates
    SearchService --> WeatherProvider : obtains weather
    SearchService --> SearchCriteria : evaluates
    SearchService --> SearchResultSet : creates
    SearchResultSet "1" *-- "0..*" SearchResultItem : contains
    SearchResultSet "1" *-- "0..*" AlternativeProposal : contains
    SearchResultItem "1" --> "1" Facility : references
    SearchResultItem "1" *-- "1" AvailabilityAssessment : explains
    SearchResultItem "1" *-- "1" TravelEstimate : includes
    SearchResultItem "1" *-- "1" DataQualityAssessment : includes
    AvailabilityAssessment --> EligibilityStatus : has

    TravelTimeEstimator <|.. HaversineTravelTimeEstimator : implements
    FacilityRepository <|.. BrowserFacilityRepository : implements
    SearchLogRepository <|.. LocalSearchLogRepository : implements

    SearchSession "1" --> "0..1" SearchResultSet : produces
    SearchSession "1" --> "0..1" SearchLog : records
    LocalSearchLogRepository o-- "0..*" SearchLog : stores
    FavoriteList o-- "0..*" Facility : references by id

    Area "1" o-- "0..*" PopulationRecord : aggregates
    Facility "0..*" --> "1" Area : belongs to
    DemandAnalyticsService --> SearchLogRepository : reads
    DemandAnalyticsService --> FacilityRepository : reads
    DemandAnalyticsService --> Area : aggregates
    DemandAnalyticsService --> PopulationRecord : aggregates

    FacilityUpdateService --> FacilityRepository : updates
    FacilityUpdateService --> FacilityChangeSet : validates
    FacilityChangeSet --> Facility : targets
```

## 2.2 クラス責務と不変条件

| クラス | 責務 | 主な不変条件 |
|---|---|---|
| SearchSession | 1回の検索操作のライフサイクルを管理 | 完了後に条件を変更しない。失敗・完了は終端状態 |
| SearchCriteria | 検索入力を一体として保持・検証 | 年齢、日時、起点、移動手段が有効 |
| SearchCriterion | 条件値と必須・希望の意味を保持 | REQUIRED/PREFERREDのいずれか。重みは0以上 |
| Facility | 施設の業務ルールと公開状態を管理 | ID不変、version単調増加、公開時に最低限の名称・種別・住所が必要 |
| OperatingSchedule | 曜日・期間別の開館判定 | 有効期間逆転不可。時刻形式有効 |
| OperationalNotice | 臨時情報を通常情報から分離 | 開始 < 終了。臨時休館が開館判定より優先 |
| AvailabilityAssessment | 利用可否の結論と説明 | INELIGIBLEには1件以上の不一致理由 |
| DataQualityAssessment | 古さ・欠損・不正を評価 | INVALIDまたはSTALEは要確認 |
| SearchService | フィルタ、評価、スコア、代替案を統括 | 必須不一致を通常候補へ含めない |
| TravelTimeEstimator | 距離・時間算出方式を抽象化 | 推定方法を結果へ明示 |
| SearchLog | 個人特定情報を持たない需要記録 | resultCount=0 と zeroResult=true が一致 |
| DemandAnalyticsService | ログ・人口・施設から集計値を生成 | 個票を行政UIへ返さない |
| FacilityUpdateService | 検証・競合制御を伴う施設更新 | expectedVersion一致時のみ更新 |

## 2.3 関連を採用した理由

| 関連 | 種別 | 理由 |
|---|---|---|
| SearchSession–SearchCriteria | コンポジション | 条件は検索セッションに属し、独立した業務寿命を持たない |
| Facility–OperatingSchedule | コンポジション | 営業時間は施設なしでは意味を持たず、施設削除時に同時に失効する |
| Facility–OperationalNotice | コンポジション | 臨時休館等は特定施設の運用状態である |
| Facility–Area | 関連 | 地域は複数施設から共有され、独立した行政データである |
| Area–PopulationRecord | 集約 | 人口レコードは地域単位で集約するが、統計データとして独立更新される |
| SearchResultItem–Facility | 関連 | 結果は施設のスナップショット参照であり、施設の所有者ではない |
| FavoriteList–Facility | 集約 | ID参照のみを保持し、施設のライフサイクルを所有しない |
| SearchLogRepository–LocalSearchLogRepository | インターフェース実装 | 将来サーバー保存へ差し替えるため |
| TravelTimeEstimator–HaversineTravelTimeEstimator | インターフェース実装 | 将来ルートAPIへ差し替えるため |
| WeatherProvider | インターフェース | API事業者未決のため、ドメインを外部仕様から分離する |
| FacilityUpdateService–FacilityRepository | 依存 | 更新検証・競合制御と保存方式を分離する |

---

# 3. 状態遷移図

## 3.1 検索セッション

```mermaid
stateDiagram-v2
    [*] --> Editing

    state "条件入力中" as Editing
    state "位置取得中" as Locating
    state "検索準備完了" as Ready
    state "天候取得中" as FetchingWeather
    state "施設検索中" as Searching
    state "結果あり" as ResultsAvailable
    state "結果0件" as ZeroResults
    state "代替案表示中" as AlternativesAvailable
    state "エラー" as Error
    state "完了" as Completed

    Editing --> Locating: 現在地を選択 [位置利用に同意] / Geolocation APIを呼ぶ
    Locating --> Editing: 位置取得失敗 [手動指定可能] / エラー表示して入力を保持
    Locating --> Ready: 位置取得成功 [入力が全て有効] / 起点とAreaIdを設定
    Editing --> Ready: 手動地点を確定 [入力が全て有効] / 検索条件を生成
    Ready --> Editing: 条件変更 [常時] / 検証状態を更新
    Ready --> FetchingWeather: 検索実行 [必須入力が有効] / 天候取得を開始
    FetchingWeather --> Searching: 天候取得成功 [応答が有効] / WeatherSnapshotを設定
    FetchingWeather --> Searching: 天候取得失敗 [タイムアウトまたはAPIエラー] / 天候UNKNOWNで継続
    Searching --> ResultsAvailable: 検索完了 [候補数が1件以上] / 結果を保存して匿名ログを記録
    Searching --> ZeroResults: 検索完了 [候補数が0件] / ゼロ件ログを記録
    Searching --> Error: 検索失敗 [施設データ読込不能] / エラーコードを記録
    ZeroResults --> AlternativesAvailable: 代替案生成 [緩和または相談候補あり] / 緩和内容を表示
    ZeroResults --> Error: 代替案生成失敗 [再検索不能] / 再試行を表示
    ResultsAvailable --> Editing: 条件変更 [利用者が戻る] / 現条件を復元
    AlternativesAvailable --> Editing: 条件を編集 [利用者が選択] / 緩和条件を入力へ反映
    ResultsAvailable --> Completed: 終了 [利用者が離脱または詳細確認完了] / セッションを完了
    AlternativesAvailable --> Completed: 終了 [利用者が離脱] / セッションを完了
    Error --> Ready: 再試行 [入力と施設データが有効] / エラーを消去
    Error --> Editing: 条件修正 [利用者が選択] / 入力へ戻る
    Completed --> [*]

    note right of Error
      定義されていないイベントやガード不成立の遷移は拒否する。
      入力値は可能な限り保持し、状態は変更しない。
    end note
```

### 不正遷移の扱い

- 準備未完了での検索実行: UIで無効化し、サービス層でも `INVALID_SEARCH_STATE` を返す。
- 検索中の重複実行: 既存リクエストを維持し、二重ログを生成しない。
- 完了後の結果書換え: 新しいSearchSessionを作成する。

## 3.2 施設情報ライフサイクル

```mermaid
stateDiagram-v2
    [*] --> Draft

    state "下書き" as Draft
    state "公開・新鮮" as PublishedFresh
    state "公開・要確認" as PublishedStale
    state "臨時休館" as TemporarilyClosed
    state "掲載終了" as Archived

    Draft --> PublishedFresh: 公開 [必須項目が有効かつ最終確認日あり] / versionを更新して公開
    Draft --> Draft: 保存 [入力に警告あり] / 下書きとして保持
    PublishedFresh --> PublishedStale: 日次鮮度評価 [経過日数が閾値超過] / 要確認フラグを付与
    PublishedFresh --> PublishedStale: 情報欠損検出 [検索必須情報が不明] / 欠損理由を付与
    PublishedStale --> PublishedFresh: 確認完了 [施設情報が検証済み] / 最終確認日とversionを更新
    PublishedFresh --> TemporarilyClosed: 臨時休館登録 [現在が休館期間内] / 開館判定を休館優先にする
    PublishedStale --> TemporarilyClosed: 臨時休館登録 [現在が休館期間内] / 要確認情報を保持して休館にする
    TemporarilyClosed --> PublishedFresh: 休館終了 [情報鮮度が閾値以内] / 通常公開へ戻す
    TemporarilyClosed --> PublishedStale: 休館終了 [情報鮮度が閾値超過または欠損あり] / 要確認公開へ戻す
    Draft --> Archived: 削除 [未公開施設を廃止] / 掲載対象外にする
    PublishedFresh --> Archived: 掲載終了 [管理者が確認] / 検索対象外にする
    PublishedStale --> Archived: 掲載終了 [管理者が確認] / 検索対象外にする
    TemporarilyClosed --> Archived: 閉鎖確定 [恒久閉鎖] / 検索対象外にする
    Archived --> Draft: 再掲載準備 [管理者が復元] / 新versionの下書きを作る

    note right of Draft
      version不一致の更新は状態を変更せずCONFLICTを返す。
      必須項目不正の公開要求は拒否する。
    end note
```

## 3.3 お気に入り

```mermaid
stateDiagram-v2
    [*] --> NotFavorite

    state "未登録" as NotFavorite
    state "登録済み" as Favorite
    state "参照施設掲載終了" as OrphanedFavorite

    NotFavorite --> Favorite: お気に入り登録 [facilityIdが存在] / localStorageへ一意追加
    Favorite --> NotFavorite: お気に入り解除 [登録済み] / localStorageから削除
    Favorite --> Favorite: 重複登録 [同じfacilityIdが登録済み] / 変更しない
    Favorite --> OrphanedFavorite: 施設掲載終了 [マスタに存在しないまたはARCHIVED] / 掲載終了表示を付与
    OrphanedFavorite --> NotFavorite: 削除 [利用者が解除] / localStorageから削除
    OrphanedFavorite --> Favorite: 施設再掲載 [facilityIdが復活] / 通常表示へ戻す

    note right of NotFavorite
      localStorage書込失敗時は状態を変更せず、保存失敗を通知する。
    end note
```

## 3.4 匿名検索ログ

```mermaid
stateDiagram-v2
    [*] --> Generated

    state "生成済み" as Generated
    state "保存済み" as Stored
    state "詳細選択追記済み" as Enriched
    state "期限切れ" as Expired
    state "削除済み" as Deleted
    state "保存省略" as Skipped

    Generated --> Stored: ログ保存 [同意あり・プライバシー検証成功] / localStorageへ追加
    Generated --> Skipped: ログ保存判定 [同意なし] / 保存せず破棄
    Generated --> Skipped: 保存失敗 [容量超過または利用不可] / 非阻害エラーを通知
    Stored --> Enriched: 施設詳細選択 [同じ検索セッション] / 選択施設種別のみ追記
    Stored --> Expired: 期限評価 [searchedAtが保存期限以前] / 削除対象にする
    Enriched --> Expired: 期限評価 [searchedAtが保存期限以前] / 削除対象にする
    Stored --> Deleted: 全削除 [利用者が実行] / localStorageから削除
    Enriched --> Deleted: 全削除 [利用者が実行] / localStorageから削除
    Expired --> Deleted: クリーンアップ [アプリ起動または管理画面表示] / localStorageから削除
    Skipped --> [*]
    Deleted --> [*]

    note right of Generated
      正確な緯度経度、氏名、連絡先を含むログは
      validatePrivacyで拒否し、保存状態へ遷移させない。
    end note
```

---

# 4. 整合性チェック

## 4.1 機能・クラス・状態のトレーサビリティ

| 機能 | 主担当クラス | 状態遷移 |
|---|---|---|
| F-001 検索条件入力 | SearchCriteria、SearchCriterion、SearchSession | 検索セッション: 条件入力中〜検索準備完了 |
| F-002 現在地入力 | GeoPoint、SearchCriteria | 条件入力中〜位置取得中 |
| F-003 天候取得 | WeatherProvider、WeatherSnapshot | 天候取得中 |
| F-004 利用可否判定 | SearchService、Facility、AvailabilityAssessment | 施設検索中 |
| F-005 移動時間 | TravelTimeEstimator、TravelEstimate | 施設検索中 |
| F-006 スコア | SearchService、SearchResultItem | 施設検索中〜結果あり |
| F-007 結果表示 | SearchResultSet、SearchResultItem | 結果あり |
| F-008 詳細 | Facility、SearchLog | 結果あり、ログ追記 |
| F-009 代替提案 | AlternativeProposal、SearchService | 結果0件〜代替案表示中 |
| F-010 お気に入り | FavoriteList | お気に入り状態図 |
| F-011 ログ保存 | SearchLog、LocalSearchLogRepository | 匿名検索ログ状態図 |
| F-013 KPI | DemandAnalyticsService、SearchLogRepository | 読取専用、状態変更なし |
| F-014 需給マップ | DemandAnalyticsService、Area、PopulationRecord | 読取専用、状態変更なし |
| F-015 施設更新 | FacilityUpdateService、FacilityChangeSet、FacilityRepository | 施設情報ライフサイクル |
| F-016 臨時情報 | OperationalNotice、Facility | 公開〜臨時休館 |
| F-017 データ取込 | FacilityRepository、Area、PopulationRecord | 取込ジョブ状態はMVPで画面内処理 |
| F-018 鮮度警告 | DataQualityAssessment、Facility | 公開・新鮮〜公開・要確認 |

## 4.2 整合性チェック結果

| ID | 観点 | 問題点 | 重大度 | 修正案・選択肢 |
|---|---|---|---|---|
| IC-001 | 行政分析 | 検索ログをlocalStorageだけに保存すると、市全体・複数利用者の検索需要を集計できない | Critical | MVPは同一端末・デモデータ分析と明示。実証前にF-102を必須化する |
| IC-002 | 権限 | 認証なしで行政・施設更新画面を提供すると、公開環境では誰でも編集・閲覧できる | Critical | `DEMO_MODE` 限定、production拒否。公開実証前にF-101を実装する |
| IC-003 | 施設更新 | 施設職員画面をMVPに含める一方、保存先がサーバーではないため、更新が他端末へ共有されない | High | localStorageオーバーレイと明示。実証前に共有リポジトリを追加する |
| IC-004 | 家族共有 | 企画上の家族共有価値と、MVPの端末内お気に入りのみが一致しない | Medium | MVP画面では「この端末のお気に入り」と表記。家族共有という名称を使わない |
| IC-005 | 天候 | 資料では将来連携だが、回答ではMVP自動連携。API事業者・費用・障害時仕様が不足 | High | WeatherProviderを抽象化し、Q-003/Q-004を確定する |
| IC-006 | 移動時間 | 「ベビーカー、坂道、エレベーターを考慮」と、Haversine固定速度は精度が異なる | High | MVP表示を「概算」とし、経路保証しない。将来F-104へ移行 |
| IC-007 | 情報鮮度 | 要確認表示は決定済みだが閾値が未決 | Medium | 設定値化し、実証前に90/180/365日から決定 |
| IC-008 | ログ保存期間 | 資料は保存期間設定を要求するが具体値がない | High | `SEARCH_LOG_RETENTION_DAYS` を設定。実証前に決定 |
| IC-009 | 必須・希望 | 利用者がすべての条件を必須にすると0件が増え、操作が複雑になる | Medium | 初期値は年齢・日時のみ必須、設備等は希望。UIで説明と推奨設定を提示 |
| IC-010 | 不明情報 | 必須条件の値が不明な施設を結果に残すと「必須を満たす」と誤解され得る | High | 通常一致とは別の「要確認候補」セクションに分離し、スコア上限を設定 |
| IC-011 | 同時更新 | localStorageでは端末間競合を検出できない | Medium | MVP制約として明示。サーバー移行時にETag/versionによる楽観ロックを継承 |
| IC-012 | 公共交通 | 固定速度による公共交通時間は誤差が大きい | Medium | MVPでは「公共交通の概算を表示しない」案を優先検討。表示する場合は強い注意書き |
| IC-013 | 医療 | 小児科等を検索対象に含めるが、診療可否・緊急性・予約枠は保証できない | High | 「診療中の可能性」「公式情報を確認」と表示し、緊急案内を別導線にする |
| IC-014 | 監査 | 認証なしでは誰が施設情報を変更したか証明できない | High | MVPは差分履歴のみ。本番では職員ID、所属、時刻、理由を監査ログへ保存 |
| IC-015 | データ完全性 | 初期施設情報に対象年齢・開館時間等の欠損が多い場合、検索精度が成立しない | Critical | 必須項目充足率を公開前ゲートにし、欠損施設を要確認群へ分離する |

## 4.3 境界値・異常系確認

| 項目 | 考慮内容 |
|---|---|
| 年齢 | 0か月、上限値、範囲境界、年齢不明、対象年齢なし |
| 営業時間 | 開始時刻ちょうど、終了時刻ちょうど、日跨ぎ、祝日、臨時休館、期間限定 |
| 距離 | 同一点、座標欠損、地球上不正値、上限ちょうど |
| 天候 | API失敗、予報範囲外、UNKNOWN、警報相当、地点ずれ |
| 検索件数 | 0件、1件、大量件数、同点スコア |
| localStorage | 利用不可、容量超過、JSON破損、スキーマ旧版、複数タブ更新 |
| データ取込 | 空ファイル、列不足、重複ID、不正文字コード、GeoJSON不正、部分成功 |
| URL・電話 | 不正URL、http、空欄、国際形式、内線表記 |
| 同時更新 | version一致・不一致、編集途中の他タブ更新、強制上書き |
| 権限 | MVP認証なしの明示、本番ビルドで管理画面拒否 |

## 4.4 実装開始時の推奨モジュール分割

```text
src/
  domain/
    facility/
    search/
    analytics/
    privacy/
  application/
    SearchService
    FacilityUpdateService
    DemandAnalyticsService
  infrastructure/
    repositories/
      BrowserFacilityRepository
      LocalSearchLogRepository
      LocalFavoriteRepository
    weather/
      WeatherProvider
    map/
      LeafletAdapter
    import/
      CsvJsonGeoJsonImporter
  presentation/
    parent/
      HomePage
      SearchPage
      ResultsPage
      FacilityDetailPage
      FavoritesPage
    admin/
      DashboardPage
      DemandMapPage
      FacilityManagementPage
      ImportPage
  config/
    searchWeights
    travelSpeeds
    retention
    dataFreshness
```

## 4.5 実装着手順

1. Facility、SearchCriteria、OperatingSchedule等のドメインモデルとバリデーションを実装する。
2. FacilityRepositoryと静的データ／localStorageオーバーレイを実装する。
3. 必須・希望判定、開館判定、Haversine推定、スコアを単体テスト付きで実装する。
4. 検索画面、結果一覧、詳細、ゼロ件代替を接続する。
5. GeolocationとWeatherProviderを接続し、失敗時フォールバックを実装する。
6. お気に入り・匿名ログ・同意・削除を実装する。
7. 行政KPI・需給マップを端末内ログとデモデータへ接続する。
8. 施設管理画面、楽観ロック、変更履歴、JSONエクスポートを実装する。
9. 取込検証、情報鮮度、要確認表示を実装する。
10. 受入条件AC-001〜AC-024をE2E・単体試験へ落とし込む。

---

# 5. 最終確認

本仕様はMVPの実装開始に必要な責務、状態、入力検証、異常系、保存方式を定義している。ただし、次の3点は本番・実証移行のゲートである。

1. サーバー側匿名検索ログ収集と保存期間の決定
2. 行政職員・施設職員の認証・認可
3. 施設情報の鮮度基準とデータ更新運用の確立

これらを解決しない限り、MVPは授業・ローカルデモに限定し、市民向け公開サービスとして扱わない。
