# Mã QR cho các link Vercel: thẻ gọn gồm tiêu đề, mã và địa chỉ. Chạy: python poster/make_qr.py
import os
import qrcode
from qrcode.constants import ERROR_CORRECT_Q
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = 'C:/Windows/Fonts/seguibl.ttf'
W, H = 1080, 1350

for name in ('tramgp', 'niyabg'):
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_Q, box_size=24, border=4)
    qr.add_data(f'https://{name}.vercel.app')
    qr.make(fit=True)
    code = qr.make_image(fill_color='#0f172a', back_color='white').convert('RGB')  # đậm trên trắng để máy nào cũng quét được

    card = Image.new('RGB', (W, H), '#fffdf5')
    draw = ImageDraw.Draw(card)
    text = lambda y, s, size, color: draw.text((W / 2, y), s, font=ImageFont.truetype(FONT, size), fill=color, anchor='mm')
    text(120, 'TRẠM GIẢI PHÁP', 76, '#1e293b')
    text(215, 'Quét mã để chơi ngay', 46, '#047857')
    draw.rounded_rectangle((110, 290, W - 110, 290 + W - 220), 48, fill='white', outline='#a7f3d0', width=6)
    side = W - 260
    card.paste(code.resize((side, side), Image.NEAREST), (130, 310))
    text(1250, f'{name}.vercel.app', 64, '#1e293b')
    card.save(os.path.join(ROOT, f'qr-{name}.png'))
    print(f'qr-{name}.png', card.size)
