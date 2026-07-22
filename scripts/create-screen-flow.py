from pathlib import Path
import sys

sys.path.insert(0, "/private/tmp/dx_pdf_deps")

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A3, landscape


OUT = Path("output/pdf")
OUT.mkdir(parents=True, exist_ok=True)
PDF = OUT / "kosodate-access-screen-flow.pdf"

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
c.setTitle("こそだてアクセス武蔵野 画面遷移図")
c.setAuthor("Codex")


def text(x, y, value, size=10, color=INK, align="left"):
    c.setFont(FONT, size)
    c.setFillColor(color)
    if align == "center":
        c.drawCentredString(x, y, value)
    elif align == "right":
        c.drawRightString(x, y, value)
    else:
        c.drawString(x, y, value)


def rounded(x, y, w, h, fill, stroke=LEAF, radius=10, width=1.2):
    c.setLineWidth(width)
    c.setStrokeColor(stroke)
    c.setFillColor(fill)
    c.roundRect(x, y, w, h, radius, fill=1, stroke=1)


def node(x, y, w, h, title, route, lines, fill=WHITE, accent=MOSS):
    rounded(x, y, w, h, fill, accent, 11, 1.5)
    c.setFillColor(accent)
    c.roundRect(x, y + h - 29, w, 29, 10, fill=1, stroke=0)
    c.rect(x, y + h - 29, w, 10, fill=1, stroke=0)
    text(x + 12, y + h - 20, title, 12, WHITE)
    text(x + w - 10, y + h - 19, route, 8, WHITE, "right")
    yy = y + h - 47
    for line in lines:
        text(x + 12, yy, "・" + line, 8.5, INK)
        yy -= 15


def arrow(x1, y1, x2, y2, label="", color=MOSS, dashed=False, bend=None):
    c.saveState()
    c.setStrokeColor(color)
    c.setFillColor(color)
    c.setLineWidth(1.5)
    if dashed:
        c.setDash(5, 4)
    pts = [(x1, y1)]
    if bend:
        pts.extend(bend)
    pts.append((x2, y2))
    path = c.beginPath()
    path.moveTo(*pts[0])
    for p in pts[1:]:
        path.lineTo(*p)
    c.drawPath(path, stroke=1, fill=0)
    ax, ay = pts[-2]
    bx, by = pts[-1]
    import math
    ang = math.atan2(by - ay, bx - ax)
    length = 8
    spread = 0.48
    c.line(bx, by, bx - length * math.cos(ang - spread), by - length * math.sin(ang - spread))
    c.line(bx, by, bx - length * math.cos(ang + spread), by - length * math.sin(ang + spread))
    c.restoreState()
    if label:
        mx = sum(p[0] for p in pts) / len(pts)
        my = sum(p[1] for p in pts) / len(pts)
        tw = pdfmetrics.stringWidth(label, FONT, 7.5) + 10
        c.setFillColor(BG)
        c.rect(mx - tw / 2, my - 4, tw, 12, fill=1, stroke=0)
        text(mx, my - 1, label, 7.5, color, "center")


# Background and title
c.setFillColor(BG)
c.rect(0, 0, W, H, fill=1, stroke=0)
text(42, H - 48, "こそだてアクセス武蔵野｜画面遷移図", 23, MOSS)
text(42, H - 70, "実装済みルートと主要操作（2026-07-22 時点）", 9, GRAY)

# Swimlanes
rounded(32, 174, W - 64, H - 270, HexColor("#FBFCFA"), LEAF, 14, 1)
text(50, H - 110, "保護者向け", 13, MOSS)
rounded(32, 52, W - 64, 96, HexColor("#F5FAFB"), SKY, 14, 1)
text(50, 126, "行政向け", 13, MOSS)

# Nodes: parent flow
node(58, 430, 190, 116, "ホーム", "/", ["目的から検索", "おすすめ施設を見る", "お気に入り・行政へ"], LEAF)
node(302, 430, 190, 116, "検索条件", "/search", ["年齢・日時・目的", "場所・移動条件・天気", "検索を実行"], WHITE)
node(548, 410, 210, 156, "検索結果", "/results", ["一覧／地図を切替", "並べ替え・お気に入り保存", "0件時は条件を緩和", "施設詳細へ"], WHITE)
node(814, 430, 210, 116, "施設詳細", "/facilities/:id", ["施設情報・地図", "お気に入り保存", "電話／公式サイト"], WHITE)
node(814, 250, 210, 116, "お気に入り", "/favorites", ["保存した施設を比較", "共有リンクをコピー", "共有候補を表示"], WHITE, CORAL)

# Main transitions
arrow(248, 496, 302, 496, "探す／目的を選ぶ")
arrow(492, 496, 548, 496, "検索")
arrow(758, 506, 814, 506, "施設を選ぶ")
arrow(814, 464, 758, 447, "結果へ戻る")
arrow(548, 435, 492, 456, "条件変更")
arrow(653, 410, 653, 382, "0件：翌日・範囲・相談", CORAL)
arrow(653, 382, 653, 410, "再検索", CORAL)
arrow(196, 430, 814, 342, "おすすめ／お気に入り", CORAL, bend=[(196, 394), (790, 394), (790, 342)])
arrow(919, 430, 919, 366, "保存状態を反映", CORAL, dashed=True)
arrow(814, 300, 758, 300, "施設カード→詳細", CORAL)

# External/shared endpoints
rounded(1050, 430, 105, 116, HexColor("#FFF7F8"), CORAL, 10, 1.2)
text(1102, 516, "外部", 11, CORAL, "center")
text(1102, 490, "公式サイト", 8.5, INK, "center")
text(1102, 474, "電話アプリ", 8.5, INK, "center")
arrow(1024, 488, 1050, 488, "")
rounded(1050, 250, 105, 70, HexColor("#FFF7F8"), CORAL, 10, 1.2)
text(1102, 293, "家族・共有相手", 8.5, CORAL, "center")
text(1102, 272, "共有URL", 8, INK, "center")
arrow(1050, 285, 1024, 285, "URLを開く", CORAL)

# Admin nodes
node(356, 66, 240, 68, "行政ダッシュボード", "/admin", ["KPI・属性別集計"], SKY)
node(700, 66, 240, 68, "需給マップ", "/admin/map", ["需給分析・施策シミュレーション"], SKY)
arrow(596, 100, 700, 100, "需給マップ")

# Common navigation note
rounded(58, 195, 580, 116, WHITE, LEAF, 10, 1)
text(74, 286, "共通ナビゲーション（全画面から利用可能）", 10.5, MOSS)
text(74, 263, "ホーム  /  探す  /  お気に入り  /  行政", 10, INK)
text(74, 240, "PC：上部メニュー　　スマートフォン：下部固定メニュー", 8.5, GRAY)
text(74, 216, "※ お気に入り保存・一覧／地図切替・並べ替えは画面内状態の変更です。", 8, GRAY)

# Home to admin explicit flow, routed around the note
arrow(120, 430, 356, 134, "行政向け画面", MOSS, bend=[(120, 336), (330, 336), (330, 134)])

# Legend/footer
text(W - 40, 28, "こそだてアクセス武蔵野 / 実装コードを基に作成", 7.5, GRAY, "right")
c.setStrokeColor(MOSS); c.setLineWidth(1.5); c.line(54, 28, 82, 28)
text(88, 24, "画面遷移", 7.5, GRAY)
c.setStrokeColor(CORAL); c.line(150, 28, 178, 28)
text(184, 24, "共有・外部・状態連携", 7.5, GRAY)

c.showPage()
c.save()
print(PDF)
