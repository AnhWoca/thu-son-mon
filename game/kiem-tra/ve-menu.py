"""Cắt hình tròn cho thanh menu từ tranh có sẵn của game: python3 kiem-tra/ve-menu.py"""
from PIL import Image
from pathlib import Path
G = Path(__file__).resolve().parent.parent / 'tranh'
for ten, tep, hop in [('tong', 'nen/tong-mon.webp', (175, 5, 635, 465)), ('tran', 'nen/trang-chu.webp', (165, 140, 645, 620)), ('tu', 'nen/tu-luyen.webp', (190, 150, 640, 600))]:
    Image.open(G / tep).convert('RGB').crop(hop).resize((176, 176), Image.LANCZOS).save(G / f'menu/{ten}.webp', quality=86)
# Tranh nhỏ cho ô chọn màn và mặt trước các bảng quay
Image.open(G / 'nen/trang-chu.webp').convert('RGB').crop((60, 130, 760, 620)).resize((400, 280), Image.LANCZOS).save(G / 'menu/man.webp', quality=82)
