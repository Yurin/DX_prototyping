from pathlib import Path
import sys
import math

sys.path.insert(0, "/private/tmp/dx_pdf_deps")

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A3, landscape


OUT = Path("output/pdf")
OUT.mkdir(parents=True, exist_ok=True)
PDF = OUT / "kosodate-access-sequence-diagram.pdf"
W, H = landscape(A3)

BG = HexColor("#F7F5EF")
INK = HexColor("#24312B")
MOSS = HexColor("#315C45")
LEAF = HexColor("#DCE8D8")
SKY = HexColor("#E5F2F5")
CORAL = HexColor("#E85D75")
WHITE = HexColor("#FFFFFF")
GRAY = HexColor("#738079")

pdfmetrics.registerFont(UnicodeCIDFont("HeiseiKakuGo-W5"))
FONT = "HeiseiKakuGo-W5"
c = canvas.Canvas(str(PDF), pagesize=(W, H))
c.setTitle("こそだてアクセス武蔵野 シーケンス図")
c.setAuthor("Codex")


def txt(x, y, value, size=9, color=INK, align="left"):
    c.setFont(FONT, size)
    c.setFillColor(color)
    if align == "center":
        c.drawCentredString(x, y, value)
    elif align == "right":
        c.drawRightString(x, y, value)
    else:
        c.drawString(x, y, value)


def box(x, y, w, h, fill=WHITE, stroke=LEAF, radius=9, width=1.2):
    c.setLineWidth(width)
    c.setStrokeColor(stroke)
    c.setFillColor(fill)
    c.roundRect(x, y, w, h, radius, fill=1, stroke=1)


def actor(x, top, label, sublabel, fill=WHITE, stroke=MOSS):
    w, h = 142, 47
    box(x - w / 2, top - h, w, h, fill, stroke, 8, 1.3)
    txt(x, top - 19, label, 10.5, stroke, "center")
    txt(x, top - 35, sublabel, 7, GRAY, "center")
    return top - h


def lifeline(x, y1, y2, color=GRAY):
    c.saveState()
    c.setStrokeColor(color)
    c.setLineWidth(0.8)
    c.setDash(3, 4)
    c.line(x, y1, x, y2)
    c.restoreState()


def arrow(x1, x2, y, label, color=MOSS, dashed=False, return_arrow=False):
    c.saveState()
    c.setStrokeColor(color)
    c.setFillColor(color)
    c.setLineWidth(1.15)
    if dashed:
        c.setDash(4, 3)
    c.line(x1, y, x2, y)
    direction = 1 if x2 > x1 else -1
    c.line(x2, y, x2 - direction * 7, y + 3.5)
    c.line(x2, y, x2 - direction * 7, y - 3.5)
    c.restoreState()
    txt((x1 + x2) / 2, y + 6, label, 7.4, color, "center")


def self_arrow(x, y, label, color=MOSS):
    c.saveState()
    c.setStrokeColor(color)
    c.setLineWidth(1.15)
    p = c.beginPath()
    p.moveTo(x, y)
    p.lineTo(x + 31, y)
    p.lineTo(x + 31, y - 15)
    p.lineTo(x, y - 15)
    c.drawPath(p, stroke=1, fill=0)
    c.line(x, y - 15, x + 7, y - 11.5)
    c.line(x, y - 15, x + 7, y - 18.5)
    c.restoreState()
    txt(x + 36, y - 10, label, 7.2, color)


def section(y_top, y_bottom, number, title, note):
    box(30, y_bottom, W - 60, y_top - y_bottom, HexColor("#FCFDFB"), LEAF, 13, 1)
    c.setFillColor(MOSS)
    c.circle(52, y_top - 25, 13, fill=1, stroke=0)
    txt(52, y_top - 29, str(number), 10, WHITE, "center")
    txt(74, y_top - 29, title, 13, MOSS)
    txt(W - 46, y_top - 28, note, 7.5, GRAY, "right")


c.setFillColor(BG)
c.rect(0, 0, W, H, fill=1, stroke=0)
txt(38, H - 43, "こそだてアクセス武蔵野｜シーケンス図", 22, MOSS)
txt(38, H - 64, "主要ユースケースとデータの流れ（2026-07-22 時点）", 9, GRAY)

# Section 1: guardian search flow
top1, bottom1 = H - 85, 397
section(top1, bottom1, 1, "施設を検索し、詳細確認・お気に入り保存する", "保護者向け")
xs = [92, 282, 478, 674, 870, 1066]
actors = [
    ("利用者", "保護者"),
    ("画面／Router", "React + React Router"),
    ("天気API", "Open-Meteo"),
    ("施設データ", "public/data/processed"),
    ("検索処理", "ブラウザ内サービス"),
    ("ブラウザ保存", "localStorage"),
]
for x, (label, sub) in zip(xs, actors):
    fill = SKY if label == "天気API" else WHITE
    stroke = CORAL if label == "天気API" else MOSS
    bottom_actor = actor(x, top1 - 48, label, sub, fill, stroke)
    lifeline(x, bottom_actor - 3, bottom1 + 18, stroke if label == "天気API" else GRAY)

y = top1 - 114
arrow(xs[0], xs[1], y, "検索画面を開く")
y -= 17
arrow(xs[1], xs[2], y, "日付・時刻で天気予報を取得", CORAL)
y -= 16
arrow(xs[2], xs[1], y, "天気候補／取得エラー", CORAL, dashed=True)
y -= 17
arrow(xs[0], xs[1], y, "条件入力 → 検索実行")
y -= 17
arrow(xs[1], xs[3], y, "施設JSONを読み込む")
y -= 16
arrow(xs[3], xs[1], y, "施設一覧", MOSS, dashed=True)
y -= 17
arrow(xs[1], xs[4], y, "検索条件と施設一覧")
y -= 16
self_arrow(xs[4], y, "距離・開館・年齢・設備等を判定")
y -= 21
arrow(xs[4], xs[1], y, "検索結果（0件時は緩和候補も算出）", MOSS, dashed=True)
y -= 17
arrow(xs[1], xs[5], y, "匿名検索ログを最大200件保存")
y -= 17
arrow(xs[0], xs[1], y, "施設を選択 → 詳細画面")
y -= 16
arrow(xs[1], xs[5], y, "直近ログを「選択あり」に更新")
y -= 17
arrow(xs[0], xs[1], y, "お気に入りボタン")
y -= 16
arrow(xs[1], xs[5], y, "施設IDを保存／削除")

# Section 2: admin flow
top2, bottom2 = 374, 66
section(top2, bottom2, 2, "行政ダッシュボード・需給マップを表示する", "行政向け（認証なし）")
xs2 = [120, 356, 608, 850, 1082]
actors2 = [
    ("市職員", "利用者"),
    ("行政画面", "React UI"),
    ("人口・施設データ", "public/data/processed"),
    ("ブラウザ保存", "localStorage"),
    ("集計・指標計算", "ブラウザ内処理"),
]
for x, (label, sub) in zip(xs2, actors2):
    bottom_actor = actor(x, top2 - 47, label, sub, SKY if label == "行政画面" else WHITE, MOSS)
    lifeline(x, bottom_actor - 3, bottom2 + 17)

y = top2 - 112
arrow(xs2[0], xs2[1], y, "行政画面を開く")
y -= 25
arrow(xs2[1], xs2[2], y, "人口JSON（需給マップでは施設JSONも）")
y -= 22
arrow(xs2[2], xs2[1], y, "人口・施設一覧", MOSS, dashed=True)
y -= 25
arrow(xs2[1], xs2[3], y, "端末内の匿名検索ログを取得")
y -= 22
arrow(xs2[3], xs2[1], y, "検索条件・結果数・選択有無", MOSS, dashed=True)
y -= 25
arrow(xs2[1], xs2[4], y, "ログ・人口・施設データ")
y -= 22
self_arrow(xs2[4], y, "KPI・ゼロ率等を計算")
y -= 30
arrow(xs2[4], xs2[1], y, "グラフ／需給マップ／施策試算", MOSS, dashed=True)
y -= 24
arrow(xs2[1], xs2[0], y, "可視化結果を表示", MOSS, dashed=True)

# Notes and footer
box(38, 16, 740, 34, WHITE, LEAF, 7, 0.8)
txt(51, 36, "データ境界", 8.2, MOSS)
txt(122, 36, "天気APIのみ外部通信。施設・人口データは静的ファイル、検索ログ・お気に入りは利用端末内に保存。", 7.6, INK)
txt(51, 23, "注意", 8.2, CORAL)
txt(122, 23, "行政画面は同じブラウザのlocalStorageを集計するデモ実装で、本番認証や中央DB連携はありません。", 7.6, INK)
txt(W - 38, 25, "実装コードを基に作成", 7.2, GRAY, "right")

c.showPage()
c.save()
print(PDF)
