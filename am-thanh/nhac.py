"""Tám bản nhạc mẫu, đều tự soạn, giọng Rê ngũ cung (cùng âm giai với tiếng kỹ năng).

python3 nhac.py [tên bản ...]   xuất MP3 vào thư mục RA
Mỗi tệp dài bằng một vòng cộng phần đuôi vang; máy phát chồng vòng sau lên đuôi vòng trước nên không nghe chỗ nối.
"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from ban_nhac import Bai, do_to, not_nhac, xuat
from nhac_cu import SR

RA = os.environ.get('RA', '/tmp/nhac')
# Hợp âm theo bậc, tính từ Rê (62): gốc trầm, rồi các nốt cho dàn dây
HA = {'4': (43, [59, 62, 66, 69]), '5': (45, [57, 59, 64, 69]), '3m': (42, [57, 61, 64, 66]), '6m': (47, [59, 62, 66, 71]), '1': (38, [57, 62, 66, 69]), '2m': (40, [59, 64, 67, 71]),
      '6s': (47, [59, 64, 66, 71]), '7b': (48, [60, 64, 67, 72]), '4s': (43, [57, 62, 64, 69])}
RAI = {'4': [43, 50, 59, 62, 66, 69], '5': [45, 52, 57, 59, 64, 69], '3m': [42, 49, 57, 61, 64, 66], '6m': [47, 54, 59, 62, 66, 71], '1': [38, 45, 57, 62, 66, 69], '2m': [40, 47, 55, 59, 64, 67],
       '6s': [47, 54, 59, 64, 66, 71], '4s': [43, 50, 57, 62, 64, 69]}


def day(b, tu, ds, luc=.55, nhip=4, day_du=True):
    """Dàn dây giữ hợp âm: contrabass và cello ở gốc, viola và violin ở trên."""
    for i, h in enumerate(ds):
        g, n = HA[h]
        t = tu + i * nhip
        b.nen('tram', 'cel', t, nhip * 1.02, [g], luc)
        b.nen('tram', 'tram', t, nhip * 1.02, [g - 12 if g > 41 else g], luc * .9)
        b.nen('day', 'vla', t, nhip * 1.02, n[:2], luc)
        if day_du:
            b.nen('day', 'vio', t, nhip * 1.02, n[2:], luc)


def trang_chu_a():
    b = Bai('trang-chu-a', 70, 4, 24, giong=3)
    A = ['4', '5', '3m', '6m', '4', '5', '6m', '6s']
    B = ['6m', '4', '1', '5', '4', '3m', '2m', '5']
    C = ['4', '5', '3m', '6m', '4', '5', '1', '6s']
    a1 = "3:1.5 5:.5 6:2v 5:.5 6:.5 1':1 2':2~ 3':1.5 2':.5 1':.5 2':.5 6:1~ 5:.5 6:.5 3:3v"
    a2 = "2:.5 3:.5 5:1 6:1 1':1 2':1.5 3':.5 5':1 3':1~ 2':1 1':.5 6:.5 1':1 5:1 6:3.5v -:.5"
    b1 = "6:1 1':.5 2':.5 3':2~ 5':1.5^ 3':.5 2':.5 1':1.5 5:1 6:.5 1':.5 3':2~ 2':3 -:.5 3':.5"
    b2 = "6':1.5~ 5':.5 3':1 2':1 3':1 5':.5 3':.5 2':.5 1':.5 6:1~ 1':1 2':1 1':.5 6:.5 4:1 6:1 5:3~"
    c1 = "3:1 5:1 6:1.5~ 1':.5 2':1 1':.5 2':.5 5':2~ 3':1.5 2':.5 1':1 6:1 5:.5 6:.5 1':1 6:2~"
    c2 = "2:.5 3:.5 5:1 6:.5 1':.5 2':1 3':1.5 5':.5 3':1 2':1 1':2 6:1 5:1 6:3v -:1"
    b.hat('sao', 'tieu', 0, a1 + ' ' + a2, .8)
    b.hat('nhi', 'nhi_em', 32, b1 + ' ' + b2, .8, .18, rung=.22)
    b.hat('sao', 'tieu', 64, c1 + ' ' + c2, .85)
    b.hat('nhi', 'nhi_em', 64, "-:4 -:4 6:4~ 3:4 1':4~ 2':4 3:4 6:3.5 -:.5", .5, .2, rung=.2)
    b.hat('sao', 'tieu', 32, "-:4 -:4 -:4 -:1 5:1 6:1 1':1 -:4 -:4 -:4 -:2 3:1 5:1", .5, -.2)
    mau = [0, 2, 3, 4, 5, 4, 3, 2]
    for i, h in enumerate(A + B + C):
        r = RAI[h]
        t = i * 4
        for j in range(8):
            if j == 0:
                b.danh('gay', 'co_tranh', t, 3.5, r[0], .75, -.1)
                b.danh('gay', 'co_tranh', t, 3, r[1], .5, -.1)
            else:
                b.danh('gay', 'co_tranh', t + j * .5, 1.6, r[mau[j]], .5 + .12 * (j == 4), -.25 + .1 * (j % 4))
        if i >= 16:
            for j in range(8):
                b.danh('lap', 'hac', t + j * .5 + .25, 1.5, r[2 + (j * 3) % 4] + 12, .4, .35)
        if i % 8 in (3, 7):
            for j, m in enumerate((69, 71, 74, 76, 78, 81)):
                b.danh('lap', 'tranh', t + 2 + j * .17, 2, m, .45 + .04 * j, .4)
        elif i % 4 == 1:
            b.danh('lap', 'tranh_rung', t + 2.5, 1.5, 81, .45, .4)
            b.danh('lap', 'tranh_rung', t + 3, 2, 78, .4, .4)
    day(b, 0, A, .4, day_du=False)
    day(b, 32, B, .55)
    day(b, 64, C, .65)
    for t in (0, 32, 64):
        b.go('go', 'chuoi_chuong', t, .35, .3)
        b.go('go', 'chieng_nhe', t, .4, -.2, dai=6)
    b.go('go', 'dang', 62, .35, .2)
    for t in range(32, 96, 4):
        b.go('trong', 'trong_nhe', t, .5)
        if t >= 64:
            b.go('trong', 'trong_nhe', t + 2.5, .35)
    b.vang_giay = 3.2
    return b, {'sao': (0, .55, 180, 2), 'nhi': (-1, .5, 200, -1), 'gay': (-5, .3, 60, 2), 'lap': (-9, .5, 200, 2), 'day': (-9, .6, 160, 1), 'tram': (-9, .3, 45, 2), 'go': (-15, .6, 100, 0), 'trong': (-12, .4, 40, 4)}


def trang_chu_b():
    """Hùng tráng: mở phim, dàn dây lớn, kèn cor, trống cái."""
    b = Bai('trang-chu-b', 84, 4, 24, giong=5)
    A = ['6m', '4', '5', '6m', '6m', '4', '5', '3m']
    B = ['4', '5', '3m', '6m', '4', '5', '6s', '6m']
    chu = "6:2 1':1 2':1 3':3 2':1 5':1.5 3':.5 2':1 1':1 6:4 | 6:1 1':1 2':1 5':1 3':3 5':1 6':1.5 5':.5 3':1 2':1 3':4"
    diep = "6':2 5':1 3':1 5':1.5 3':.5 2':2 3':1 5':.5 3':.5 2':1 1':1 6:3 5:1 | 6:1 1':1 2':1 3':1 5':2 3':1 2':1 1':1 2':1 1':.5 6:.5 5:1 6:4"
    b.hat('nhi', 'nhi', 0, chu, .8, .15, rung=.2)
    for t, s, l in ((32, chu, .8), (64, diep, .95)):
        b.hat('vio', 'vio', t, s, l, -.25, ho=1.04)
        b.hat('vio', 'vla', t, s, l * .9, .1, tang=-12, ho=1.04)
    b.hat('nhi', 'nhi', 64, diep.replace("6':2", "3':2", 1), .85, .2, rung=.22)
    b.hat('nhi', 'sao', 48, "-:3 6:.25 1':.25 2':.25 3':.25 5':2~ 6':2 -:4 -:2 3':.5 5':.5 6':1", .6, .35)
    for i, h in enumerate(A + A + B):
        g, n = HA[h]
        t = i * 4
        if i >= 8:
            b.nen('ken', 'ken', t, 4, [n[0], n[1]], .6, .1, vao=.12, tat=.4)
        r = RAI[h]
        for j in range(8 if i < 8 else 16):
            s = .5 if i < 8 else .25
            b.danh('gay', 'co_tranh' if i < 8 else 'tranh', t + j * s, 1, r[[0, 2, 3, 4, 5, 4, 3, 2][j % 8]] + (0 if i < 8 else 12), .45 + .2 * (j % 4 == 0), .3)
    day(b, 0, A, .45)
    day(b, 32, A, .6)
    day(b, 64, B, .75)
    for i in range(24):
        t = i * 4
        if i >= 6:
            b.go('trong', 'trong_cai', t, .8 if i >= 8 else .5)
            b.go('trong', 'trong_cai', t + 1.5, .5)
            b.go('trong', 'trong_cai', t + 3, .6)
            b.go('trong', 'trong_dai', t, .7)
        if i >= 16:
            for j, l in ((.5, .3), (1, .4), (2, .55), (2.5, .35), (3.5, .45), (3.75, .4)):
                b.go('trong', 'trong_que', t + j, l, .2)
        if i % 8 == 7:
            for j in range(8):
                b.go('trong', 'tom', t + 2 + j * .25, .3 + .07 * j, -.4 + .1 * j)
            b.go('kim', 'dang', t + 1.6, .5)
        if i % 8 == 0:
            b.go('kim', 'chieng' if i else 'chieng_nhe', t, .7 if i else .5, dai=7)
            if i:
                b.go('kim', 'xoa', t, .55, .2)
    b.vang_giay = 3.0
    return b, {'nhi': (-1, .45, 200, 0), 'vio': (-1.5, .45, 170, 2), 'ken': (-6, .5, 90, 3), 'gay': (-9, .35, 100, 2), 'day': (-8, .5, 150, 1), 'tram': (-8, .3, 45, 2), 'trong': (-4, .4, 42, 5), 'kim': (-12, .5, 120, 0)}


def tu_luyen_a():
    """Tĩnh toạ: nhịp rất chậm, tiêu và cổ tranh thưa, chuông, nền ly thuỷ tinh."""
    b = Bai('tu-luyen-a', 50, 4, 16, giong=7, duoi=6.5)
    b.hat('sao', 'tieu', 4, "6_:3v 1:1~ 2:3 3:1 5:1.5~ 3:.5 2:2~ -:4 3:2 5:1 6:1~ 5:3 -:1 2:1.5 3:.5 1:2~ 6_:4v", .75, rung=.1, truot=.16)
    b.hat('sao', 'tieu', 38, "3:1 5:1 6:3v 5:1~ 1':2~ 6:2 -:4 5:1.5 6:.5 3:2~ 2:1 3:1 5:2~ 3:4v", .75, rung=.1, truot=.16)
    tr = [(0, 47), (.12, 54), (.24, 59), (3, 66), (3.5, 64), (6, 43), (6.15, 50), (7, 62), (7.5, 64), (8, 66), (11, 69), (11.5, 66), (12, 45), (12.15, 52), (14, 61), (14.5, 64), (15, 69), (15.5, 71)]
    for v in range(4):
        for t, m in tr:
            if v % 2 and t in (11.5, 14.5):
                m -= 2 if m == 66 else 3
            b.danh('gay', 'co_tranh', v * 16 + t, 4, m, .55 + .1 * (m < 50), -.15, tu=m + (.9 if t in (3, 11) else 0), truot=.3)
        b.danh('gay', 'tranh_rung', v * 16 + 9.5, 3, 78 if v % 2 else 81, .4, .35)
        b.danh('gay', 'tranh_rung', v * 16 + 10, 3, 76, .35, .35)
        b.go('chuong', 'chuong_phat', v * 16, .55, .1, dai=9)
        b.danh('chuong', 'chuong_tay', v * 16 + 8, 5, 74, .4, -.4)
        b.danh('chuong', 'chuong_tay', v * 16 + 13, 5, 81 if v % 2 else 78, .35, .4)
    for i, (h, l) in enumerate(zip(['6m', '4', '5', '6m'] * 2, [.3, .35, .35, .3, .4, .45, .4, .3])):
        g, n = HA[h]
        b.nen('nen', 'cel', i * 8, 8.2, [g, g + 7], l, vao=1.6, tat=1.8)
        b.nen('nen', 'vla', i * 8, 8.2, [n[1], n[3]], l * .9, vao=2, tat=1.8)
        b.nen('ly', 'ly', i * 8, 8, [78 if h != '5' else 76], .4, .3 * (-1) ** i, vao=2.2, tat=2.4)
    b.vang_giay = 4.2
    return b, {'sao': (0, .7, 150, 1), 'gay': (-3, .45, 50, 1), 'chuong': (-13, .7, 200, -2), 'nen': (-9, .6, 60, 1), 'ly': (-17, .7, 400, -4)}


def tu_luyen_b():
    """Linh khí chảy: nhịp ba trôi đều, đàn tranh và đàn hạc như nước, nhị kéo nhẹ."""
    b = Bai('tu-luyen-b', 96, 6, 24, giong=9, duoi=6)
    A = ['4s', '5', '6m', '6s', '4s', '5', '1', '1']
    B = ['2m', '3m', '4', '5', '4', '3m', '6s', '6m']
    for i, h in enumerate(A + B + A):
        r, t = RAI[h], i * 6
        for j, k in enumerate((0, 2, 3, 5, 4, 3)):
            b.danh('gay', 'hac', t + j, 3, r[k], .6 if j == 0 else .42, -.25)
        for j, k in enumerate((None, 5, None, 4, 5, None) if i % 2 else (None, None, 3, 5, None, 4)):
            if k:
                b.danh('gay2', 'tranh', t + j + .5, 2, r[k] + 12, .4, .35)
        g, n = HA[h]
        b.nen('nen', 'cel', t, 6.1, [g], .4 + .15 * (8 <= i < 16), vao=.8, tat=1.2)
        b.nen('nen', 'vla', t, 6.1, n[1:3], .4 + .15 * (8 <= i < 16), vao=1, tat=1.2)
        if 8 <= i < 16:
            b.nen('nen', 'vio', t, 6.1, [n[3]], .45, vao=1, tat=1.2)
    b.hat('sao', 'tieu', 0, "-:3 3':2 2':1 1':4 6:2~ 5:3 6:3v -:6 -:3 6:2 1':1 2':4 3':2~ 1':6v -:6", .75, rung=.08)
    b.hat('nhi', 'nhi_em', 48, "6:3 1':3~ 5':4 3':2 2':3 1':2 6:1~ 5:6 6:3 1':2 2':1 3':4~ 5:2 6:6v -:6", .7, .1, rung=.2)
    b.hat('sao', 'tieu', 96, "3':3 5':2 3':1 2':4 1':2~ 6:3 1':3~ 5:5 -:1 6:3 1':2 2':1 5':3~ 3':3 1':6v -:6", .75, rung=.08)
    for i in range(0, 24, 4):
        b.danh('chuong', 'chuong_tay', i * 6 + 3, 6, 86 if i % 8 else 81, .4, .4)
    b.go('chuong', 'chuoi_chuong', 48, .3, .3)
    b.go('chuong', 'chuoi_chuong', 96, .3, -.3)
    b.vang_giay = 3.6
    return b, {'sao': (0, .6, 180, 1), 'nhi': (-1.5, .55, 200, -1), 'gay': (-4, .4, 60, 2), 'gay2': (-9, .5, 250, 1), 'nen': (-8, .6, 60, 1), 'chuong': (-15, .7, 200, -2)}


def trong_tran(b, i, muc):
    """Trống trận: nhịp 3+3+2 của trống cái, trống que đệm giữa. muc 0..3."""
    t = i * 4
    for j, l in ((0, .9), (1.5, .65), (3, .75)):
        b.go('trong', 'trong_cai', t + j, l)
    b.go('trong', 'trong_dai', t, .75)
    if muc >= 1:
        for j in range(16):
            l = [.55, .2, .3, .45, .22, .3, .5, .2, .4, .2, .3, .25, .5, .22, .38, .3][j]
            b.go('trong2', 'trong_que' if j % 4 == 0 else 'trong_tay', t + j * .25, l, .25 * (-1) ** j)
    if muc >= 2:
        b.go('trong', 'trong_dai', t + 2.5, .6)
        for j in (1, 3):
            b.go('kim', 'mo', t + j, .5, .4)
    if muc >= 3 or i % 8 == 7:
        for j in range(6):
            b.go('trong2', 'tom' if j < 3 else 'tom2', t + 2.5 + j * .25, .45 + .07 * j, -.4 + .15 * j)


def ngat(b, tu, ds, mau, luc=.6, cu=('cel_ngat', 'vla_ngat')):
    """Dàn dây ngắt chạy đều: động cơ của nhạc trận."""
    for i, h in enumerate(ds):
        r = RAI[h]
        for j, k in enumerate(mau):
            if k is None:
                continue
            l = luc + (.18 if j % 4 == 0 else 0) + (.08 if j in (6, 12) else 0)
            b.danh('ngat', cu[0], tu + i * 4 + j * 4 / len(mau), .22, r[k], l, -.2)
            b.danh('ngat', cu[1], tu + i * 4 + j * 4 / len(mau), .2, r[k] + 12, l * .85, .2)


def danh_quai_a():
    """Ngự kiếm: nhanh, sáng, có giai điệu sáo và đàn tranh đuổi nhau."""
    b = Bai('danh-quai-a', 132, 4, 36, giong=11, duoi=3.5)
    A = ['6m', '6m', '4', '5'] * 2
    B = ['4', '5', '3m', '6m', '4', '5', '6s', '6m']
    M = [0, 2, 1, 2, 0, 3, 2, 1, 0, 2, 1, 2, 3, 2, 1, 2]
    ds = ['6m'] * 4 + A + B + A + B
    ngat(b, 0, ds, M)
    for i in range(36):
        trong_tran(b, i, 0 if i < 4 else 2 if 12 <= i < 20 or i >= 28 else 1)
    s1 = "6:.5 6:.5 1':.5 2':.5 3':1.5~ 5':.5 3':.5 2':.5 1':.5 2':.5 6:2~ 4:.5 6:.5 1':.5 6:.5 2':1 1':1 2':1.5 1':.5 5:.5 6:.5 5:1"
    s2 = "6:.5 6:.5 1':.5 2':.5 3':1.5~ 5':.5 6':1 5':.5 3':.5 5':2~ 6':.75 5':.75 3':.5 2':1 1':1 2':1 3':.5 2':.5 5':2~"
    d1 = "6':1.5 5':.5 3':1 5':1 2':3~ 3':.5 5':.5 3':1.5 2':.5 1':1 5:1 6:3~ 5:.5 6:.5"
    d2 = "1':1.5 6:.5 1':1 2':1 3':2~ 5':2 6':1 5':.5 3':.5 2':1 1':1 6:3 -:1"
    b.hat('sao', 'sao', 16, s1 + ' ' + s2, .8, -.1, truot=.05)
    b.hat('nhi', 'nhi', 48, d1 + ' ' + d2, .85, .1, rung=.18)
    b.hat('vio', 'vio', 48, d1 + ' ' + d2, .7, -.3)
    b.hat('nhi', 'nhi', 80, s1 + ' ' + s2, .7, .15, rung=.15)
    b.hat('sao', 'sao', 112, d1 + ' ' + d2, .85, -.1, truot=.05)
    b.hat('nhi', 'nhi', 112, d1 + ' ' + d2, .8, .15, rung=.18)
    b.hat('vio', 'vio', 112, d1 + ' ' + d2, .8, -.3)
    rf = [71, 74, 76, 78, 81, 78, 76, 74]
    for i in range(4, 36):
        if i % 4 in (1, 3) or 20 <= i < 28:
            r = [m for m in rf]
            for j in range(8):
                b.danh('gay', 'tranh', i * 4 + j * .5, .8, r[(j * 3 + i) % 8] - (0 if j % 2 else 12), .5 + .2 * (j % 4 == 0), .35)
        if i % 8 == 3:
            for j in range(8):
                b.danh('gay', 'tranh', i * 4 + 3 + j * .125, 1, [62, 64, 66, 69, 71, 74, 76, 78][j], .5 + .04 * j, .3)
    for i, h in enumerate(ds):
        if 12 <= i < 20 or i >= 28:
            b.nen('ken', 'ken', i * 4, 3.8, HA[h][1][:2], .7, .05, vao=.05, tat=.25)
            b.nen('tram', 'cel_to', i * 4, 3.9, [HA[h][0]], .6, vao=.05, tat=.25)
        if i % 8 == 4:
            b.go('kim', 'xoa', i * 4, .55, .2, dai=3)
        if i % 8 == 3:
            b.go('kim', 'dang', i * 4 + 1.2, .45, -.2)
    b.go('kim', 'chieng_nho', 0, .5, -.2, dai=4)
    b.vang_giay = 1.7
    return b, {'sao': (-1, .35, 250, 1), 'nhi': (-2.5, .35, 220, 0), 'vio': (-6, .4, 200, 1), 'ngat': (-4, .25, 70, 3), 'gay': (-7, .3, 200, 1), 'ken': (-9, .4, 90, 3), 'tram': (-9, .2, 50, 2), 'trong': (-2, .28, 45, 5), 'trong2': (-8, .25, 90, 2), 'kim': (-13, .4, 200, -2)}


def danh_quai_b():
    """Trống trận: ít giai điệu, chừa chỗ cho tiếng kiếm. Hợp nghe lâu."""
    b = Bai('danh-quai-b', 116, 4, 32, giong=13, duoi=3.5)
    ds = (['6m', '6m', '6s', '6m', '4', '4', '5', '6m'] * 4)
    M = [0, None, 0, 1, None, 0, 2, 0, 0, None, 0, 1, 3, None, 2, 1]
    ngat(b, 0, ds, M, .55)
    for i in range(32):
        trong_tran(b, i, [0, 1, 1, 2][i // 8])
        t = i * 4
        if i // 8 in (1, 3):
            for j, k in ((0, 0), (.75, 1), (1.5, 2), (2.25, 1), (3, 3), (3.5, 2)):
                b.danh('gay', 'co_tranh', t + j, 1.2, RAI[ds[i]][k] + 12, .7, .3)
        if i // 8 >= 2:
            b.nen('ken', 'ken', t, 3.8, [HA[ds[i]][0] + 12, HA[ds[i]][0] + 19] if HA[ds[i]][0] < 48 else HA[ds[i]][1][:2], .6, 0, vao=.08, tat=.3)
        if i % 8 == 7:
            b.go('kim', 'dang', t + 1.4, .45)
        if i % 8 == 0:
            b.go('kim', 'chieng_nho' if i % 16 else 'chieng', t, .5, -.2, dai=5)
    nh = "-:4 -:4 6:3~ 1':1 2':2 1':1 6:1~ 5:3 6:1 1':4~ 2':2 5:2 6:4v"
    b.hat('nhi', 'nhi', 32, nh, .7, .1, rung=.2)
    b.hat('nhi', 'nhi', 64, "3':4~ 2':2 5':2 3':4v -:4 1':3 2':1 3':2 1':2 2':4~ 6:4v", .75, .1, rung=.2)
    b.hat('sao', 'tieu', 96, "-:2 6:1 1':1 3':4~ 2':2 1':1 2':1 6:4~ 1':2 6:1 1':1 5':3~ 3':1 2':2 5:2 6:4v", .85, -.15)
    b.hat('nhi', 'nhi', 96, "6:4 6:4~ 1':4 6:4 4:4 6:4 5:4~ 6:4", .5, .25, rung=.15)
    b.vang_giay = 1.9
    return b, {'sao': (-1, .4, 200, 1), 'nhi': (-1, .4, 200, 0), 'ngat': (-5, .22, 70, 3), 'gay': (-6, .25, 90, 2), 'ken': (-10, .4, 90, 3), 'trong': (0, .28, 45, 5), 'trong2': (-6, .25, 90, 2), 'kim': (-13, .4, 150, -2)}


def trum_a():
    """Yêu vương giáng thế: chậm, nặng, chiêng và trống, kèn trầm, nửa cung căng."""
    b = Bai('trum-a', 100, 4, 24, giong=17, duoi=4)
    goc = [47, 47, 48, 47, 43, 45, 46, 47] * 3
    for i, g in enumerate(goc):
        t, muc = i * 4, i // 8
        for j, l in ((0, 1), (.75, .7), (1.5, .8), (3, .85), (3.5, .7)):
            b.go('trong', 'trong_cai', t + j, l)
        b.go('trong', 'trong_dai', t, .9)
        b.go('trong', 'trong_dai', t + 2, .6)
        if muc:
            for j in range(16):
                b.go('trong2', 'trong_que', t + j * .25, [.5, .2, .25, .45][j % 4], .3 * (-1) ** j)
        for j in range(16):
            k = [0, 0, 12, 0, 1 if i % 4 == 2 else 0, 0, 12, 7, 0, 0, 12, 0, 10, 7, 3, 1][j]
            b.danh('ngat', 'cel_ngat', t + j * .25, .22, g + k, .6 + .2 * (j % 4 == 0), -.15)
            if muc:
                b.danh('ngat', 'vla_ngat', t + j * .25, .2, g + k + 12, .5 + .15 * (j % 4 == 0), .25)
        b.nen('ken', 'ken_to', t, 3.6 if i % 2 else 1.6, [max(36, g - 12), g], .85, 0, vao=.04, tat=.35)
        if not i % 2:
            b.nen('ken', 'ken_to', t + 2, 1.8, [g + 1 if i % 4 == 2 else g + 3], .8, 0, vao=.04, tat=.3)
        if muc:
            b.nen('run', 'vio_run', t, 4, [71 if g != 48 else 72, 78 if g not in (48, 46) else 76], .55 + .1 * muc, -.1, vao=.2, tat=.3)
        if i % 4 == 0:
            b.go('kim', 'chieng_to' if i % 8 == 0 else 'chieng', t, .8, dai=6)
        if i % 8 == 7:
            b.go('kim', 'dang', t + 1, .6)
            for j in range(8):
                b.go('trong', 'tom', t + 2 + j * .25, .5 + .06 * j, -.35 + .1 * j)
    nh = "6:3 1':.5 7:.5 6:2~ 3':2~ 4':1 3':1 1':1 2':1 7:3 6:1~ 4:2 6:1 1':1 2':2 3':1 5':1 4':2~ 3':1 2':1 6:4v"
    b.hat('nhi', 'nhi', 32, nh, .9, .1, rung=.3)
    b.hat('nhi', 'nhi', 64, nh, .95, .1, rung=.3)
    b.hat('vio', 'vio', 64, nh, .9, -.25)
    b.vang_giay = 2.4
    return b, {'nhi': (1, .4, 200, 1), 'vio': (-3, .4, 200, 1), 'ngat': (-5, .2, 60, 3), 'ken': (-4, .4, 60, 5), 'run': (-10, .4, 300, 0), 'trong': (0, .3, 42, 5), 'trong2': (-8, .25, 90, 2), 'kim': (-10, .5, 80, 0)}


def trum_b():
    """Quyết chiến: nhanh, dồn, kiếm khách đối đầu; nhị và đàn dây hát chủ đề của trang chủ."""
    b = Bai('trum-b', 148, 4, 40, giong=19, duoi=3.5)
    A = ['6m', '6m', '4', '5', '6m', '6m', '4', '3m']
    B = ['4', '5', '3m', '6m', '4', '5', '6s', '6m']
    ds = A + A + B + A + B
    ngat(b, 0, ds, [0, 1, 0, 2, 0, 1, 3, 1, 0, 1, 0, 2, 4, 3, 2, 1], .62)
    for i in range(40):
        trong_tran(b, i, 1 if i < 8 else 2)
        t = i * 4
        if i % 8 == 0:
            b.go('kim', 'xoa_to' if i else 'chieng_to', t, .7, .2, dai=5)
        if i % 8 == 7:
            b.go('kim', 'dang', t + .8, .55)
        if i >= 8:
            b.nen('ken', 'ken_to', t, 3.7, HA[ds[i]][1][:2], .75, .05, vao=.03, tat=.25)
            b.nen('tram', 'cel_to', t, 3.9, [HA[ds[i]][0]], .7, vao=.04, tat=.25)
        if i // 8 in (0, 3) and i % 2:
            for j in range(16):
                b.danh('gay', 'tranh', t + j * .25, .5, RAI[ds[i]][2 + (j * 3) % 4] + 12, .5 + .2 * (j % 4 == 0), .3)
    s = "6:1 3':1 2':.5 3':.5 1':1 2':3~ 6:1 4:1 1':1 6:.5 1':.5 5:1 5:2~ 6:.5 1':.5 2':1 6:1 5':1 3':.5 5':.5 2':1 3':3~ 5':1 6':1 5':.5 3':.5 1':1 2':1 3':4~"
    d = "6':2 5':1 3':1 5':1.5 3':.5 2':2~ 3':1 5':.5 3':.5 2':1 1':1 6:3~ 5:1 6:1 1':1 2':1 3':1 5':2~ 3':1 2':1 1':1 2':1 1':.5 6:.5 5:1 6:4v"
    b.hat('nhi', 'nhi', 32, s, .9, .1, rung=.22)
    b.hat('vio', 'vio', 64, d, .95, -.2)
    b.hat('nhi', 'nhi', 64, d, .85, .15, rung=.22)
    b.hat('sao', 'sao', 96, s, .85, -.1, truot=.05)
    b.hat('vio', 'vio', 128, d, .95, -.2)
    b.hat('nhi', 'nhi', 128, d, .9, .15, rung=.22)
    b.hat('sao', 'sao', 128, d, .7, 0, truot=.05)
    b.vang_giay = 1.8
    return b, {'sao': (-2.5, .35, 250, 1), 'nhi': (-2, .35, 220, 0), 'vio': (-4, .4, 200, 1), 'ngat': (-3.5, .22, 70, 3), 'gay': (-7, .3, 200, 1), 'ken': (-7, .4, 80, 4), 'tram': (-9, .2, 50, 2), 'trong': (-1, .28, 45, 5), 'trong2': (-8, .25, 90, 2), 'kim': (-12, .4, 150, -1)}


BAN = {f.__name__.replace('_', '-'): f for f in (trang_chu_a, trang_chu_b, tu_luyen_a, tu_luyen_b, danh_quai_a, danh_quai_b, trum_a, trum_b)}


def lam(k):
    b, can = BAN[k]()
    x = b.tron(can)
    xuat(x, f'{RA}/{k}.mp3')
    if os.environ.get('LUU_BE'):
        np.save(f'{RA}/{k}.npy', x.astype(np.float32))
        np.savez(f'{RA}/{k}-be.npz', **{a: c.astype(np.float32) for a, c in b.do_be.items()})
    return k, {'vong': round(b.vong / SR, 4), 'dai': round(b.N / SR, 3), 'to': round(float(do_to(x)), 1), 'dinh': round(float(np.abs(x).max()), 3), 'kb': os.path.getsize(f'{RA}/{k}.mp3') // 1024}


if __name__ == '__main__':
    os.makedirs(RA, exist_ok=True)
    f = f'{RA}/nhac.json'
    kq = json.load(open(f)) if os.path.exists(f) else {}
    with ProcessPoolExecutor(4) as p:
        for k, v in p.map(lam, sys.argv[1:] or BAN):
            kq[k] = v
            print(k, v, flush=True)
    json.dump(kq, open(f, 'w'), indent=1)
