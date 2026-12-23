"""Áp phích A4 dọc (794x1122 px CSS) cho từng link: xuất PNG 300 dpi và PDF ra thư mục dự án.
Chạy trong thư mục poster: python make_poster.py"""
import json, os, pathlib, subprocess, tempfile, qrcode
from qrcode.constants import ERROR_CORRECT_Q

SITES = ["tramgp", "niyabg"]  # tên miền <tên>.vercel.app
EDGE = next(p for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Google\Chrome\Application\chrome.exe") if os.path.exists(p))
svgs = json.load(open("svgs.json", encoding="utf8"))

bins = "".join(f'<div class="binwrap">{b}</div>' for b in svgs["bins"])

def page(URL):
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_Q, border=0)
    qr.add_data(URL)
    qr.make(fit=True)
    m = qr.get_matrix()
    n = len(m)
    # gộp các ô đen liền nhau trên mỗi hàng thành một hình chữ nhật cho nhẹ file
    rects = []
    for y, row in enumerate(m):
        x = 0
        while x < n:
            if row[x]:
                s = x
                while x < n and row[x]:
                    x += 1
                rects.append(f"M{s} {y}h{x - s}v1h-{x - s}z")
            else:
                x += 1
    qr_svg = f'<svg class="qr" viewBox="0 0 {n} {n}" shape-rendering="crispEdges" role="img" aria-label="Mã QR tới {URL}"><path fill="#0f172a" d="{"".join(rects)}"/></svg>'
    return f'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Áp phích Trạm Giải Pháp - A4</title>
<style>
@page {{ size: A4; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ width: 794px; height: 1122px; overflow: hidden; background: #FFFDF5; }}
body {{ font-family: "Segoe UI", "Arial Rounded MT Bold", system-ui, sans-serif; color: #1e293b; }}
.page {{ position: relative; width: 794px; height: 1122px; overflow: hidden; background: #FFFDF5; text-align: center; }}
.blob {{ position: absolute; border-radius: 50%; }}
.b1 {{ width: 420px; height: 420px; left: -150px; top: -170px; background: #D1FAE5; }}
.b2 {{ width: 320px; height: 320px; right: -120px; top: 40px; background: #E0F2FE; }}
.b3 {{ width: 120px; height: 120px; left: 40px; top: 330px; background: #FEF3C7; }}
.wave {{ position: absolute; left: 0; bottom: 0; width: 100%; height: 250px; }}
.content {{ position: relative; z-index: 2; height: 100%; padding: 74px 56px 0; display: flex; flex-direction: column; align-items: center; }}
.pill {{ display: inline-block; background: #FEF3C7; border: 2px solid #FCD34D; color: #92400E; font-weight: 900; font-size: 17px; letter-spacing: .08em; padding: 5px 20px; border-radius: 999px; }}
h1 {{ margin-top: 0; font-size: 58px; line-height: 1.06; font-weight: 900; color: #1e293b; letter-spacing: -.01em; }}
h1 span {{ display: block; color: #059669; }}
.bins {{ display: flex; justify-content: center; align-items: flex-end; gap: 28px; margin-top: 30px; height: 118px; }}
.binwrap {{ height: 118px; }}
.bin {{ height: 118px; width: auto; overflow: visible; }}
.prompt {{ margin-top: 30px; font-size: 32px; font-weight: 900; color: #334155; letter-spacing: .04em; }}
.prompt b {{ color: #059669; }}
.card {{ margin-top: 14px; width: 384px; height: 384px; background: #fff; border: 6px solid #A7F3D0; border-radius: 40px; padding: 40px; box-shadow: 0 18px 40px rgba(16, 185, 129, .20); }}
.qr {{ display: block; width: 100%; height: 100%; }}
.url {{ margin-top: 22px; background: #0f172a; color: #fff; font-weight: 800; font-size: 36px; letter-spacing: .02em; padding: 8px 36px 10px; border-radius: 999px; }}
.feats {{ margin-top: 28px; width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }}
.feat {{ background: #fff; border: 2px solid #D1FAE5; border-radius: 22px; padding: 14px 10px 16px; box-shadow: 0 6px 16px rgba(15, 23, 42, .06); font-size: 17px; font-weight: 800; line-height: 1.25; color: #334155; }}
.feat i {{ display: block; font-style: normal; font-size: 36px; line-height: 1.2; margin-bottom: 4px; }}
.reward {{ margin-top: 18px; width: 100%; display: flex; align-items: center; gap: 18px; text-align: left; background: #FEF9C3; border: 3px solid #FCD34D; border-radius: 28px; padding: 12px 24px 12px 18px; }}
.bottle {{ height: 100px; width: auto; flex: none; }}
.reward p {{ font-size: 18px; line-height: 1.38; font-weight: 700; color: #78350F; }}
.reward strong {{ color: #047857; font-weight: 900; }}
</style></head>
<body><div class="page">
  <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
  <svg class="wave" viewBox="0 0 794 250" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 70 C130 20 260 120 400 70 S660 20 794 80 V250 H0Z" fill="#D1FAE5"/>
    <path d="M0 120 C150 70 280 160 420 115 S680 75 794 125 V250 H0Z" fill="#A7F3D0"/>
  </svg>
  <div class="content">
    <h1>TRẠM GIẢI PHÁP:<span>PHÂN LOẠI TỐC ĐỘ</span></h1>
    <div class="bins" aria-hidden="true">{bins}</div>
    <div class="prompt"><b>QUÉT MÃ</b> ĐỂ CHƠI NGAY</div>
    <div class="card">{qr_svg}</div>
    <div class="url">{URL.removeprefix("https://")}</div>
    <div class="feats">
      <div class="feat"><i>👆</i>Kéo thả rác vào đúng thùng</div>
      <div class="feat"><i>🔥</i>Đúng 3 lần liên tiếp: nhân đôi điểm</div>
      <div class="feat"><i>⏱️</i>Thử thách tốc độ 30 giây</div>
    </div>
  </div>
</div></body></html>'''
profile = tempfile.mkdtemp()  # hồ sơ tạm, không đụng tới trình duyệt đang mở
for name in SITES:
    html = pathlib.Path(f"poster-{name}.html").resolve()
    html.write_text(page(f"https://{name}.vercel.app"), encoding="utf8")
    base = [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={profile}"]
    png = pathlib.Path("..", f"{name}-poster-A4.png").resolve()
    pdf = png.with_suffix(".pdf")
    subprocess.run(base + ["--force-device-scale-factor=3.125", "--window-size=794,1122", f"--screenshot={png}", html.as_uri()], check=True, capture_output=True)
    subprocess.run(base + ["--no-pdf-header-footer", f"--print-to-pdf={pdf}", html.as_uri()], check=True, capture_output=True)
    print(name, png.name, pdf.name)
