"""Kiểm tra ảnh Codex vẽ và tạo bản nhỏ cho game. Dùng: python3 kiem-tra.py [đợt]"""
import json, sys
from pathlib import Path
from PIL import Image, ImageOps

goc = Path(__file__).resolve().parent
dot = int(sys.argv[1]) if len(sys.argv) > 1 else None
loi = xong = 0
for a in json.loads((goc / 'danh-sach.json').read_text(encoding='utf-8')):
    if dot and a['dot'] != dot:
        continue
    f = goc / 'ra' / a['file']
    # bản vẽ lại mới nhất (-v2, -v3...) được dùng thay bản đầu
    ban = [p for p in f.parent.glob(f.stem + '-v*.png') if p.stem[len(f.stem) + 2:].isdigit()]
    if ban:
        f = max(ban, key=lambda p: int(p.stem.rsplit('-v', 1)[1]))
    if not f.exists():
        print('THIẾU  ', a['file']); loi += 1; continue
    im = Image.open(f); w, h = im.size; W, H = a['size']; v = []
    if min(w / W, h / H) < .6: v.append(f'nhỏ quá: {w}x{h}, cần khoảng {W}x{H}')
    if a['transparent']:
        im = im.convert('RGBA'); al = im.getchannel('A')
        goc4 = [al.getpixel(p) for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))]
        # chân dung nửa người chạm mép dưới nên chỉ xét hai góc trên
        if max(goc4[:2] if a['file'].endswith('ban-than.png') else goc4) > 8: v.append('nền chưa trong suốt')
        elif al.getextrema()[1] < 200: v.append('ảnh gần như trống')
        elif a['file'].startswith(('the/khung', 'the/lung', 'the/hoa')):
            # khung vẽ trên giấy rộng hơn vẫn dùng được: cắt sát rồi mới xét tỉ lệ
            im = im.crop(al.point(lambda x: 255 if x > 8 else 0).getbbox())
            if a['file'].startswith(('the/khung', 'the/lung')) and not .36 < im.width / im.height < .5:
                v.append(f'khung phải cao và hẹp, tỉ lệ 0,43; ảnh này là {im.width / im.height:.2f}')
        out = ImageOps.pad(im, a['final'], Image.LANCZOS, color=(0, 0, 0, 0))
    else:
        if im.convert('RGBA').getchannel('A').getextrema()[0] < 250: v.append('ảnh nền phải kín, không trong suốt')
        out = a['final'] and ImageOps.fit(im.convert('RGB'), a['final'], Image.LANCZOS)
    if v:
        print('SỬA    ', a['file'], '|', '; '.join(v)); loi += 1; continue
    if not a['final']:  # bản vẽ mẫu chỉ để dựng mô hình, không đưa vào game
        xong += 1; continue
    o = (goc / 'game' / a['file']).with_suffix('.webp'); o.parent.mkdir(parents=True, exist_ok=True)
    out.save(o, quality=86, method=6); xong += 1
print(f'Đạt {xong}, cần xem lại {loi}. Bản cho game nằm trong thư mục game/.')
sys.exit(1 if loi else 0)
