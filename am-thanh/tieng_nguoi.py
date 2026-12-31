"""Tiếng riêng của sáu nhân vật phụ thêm ở bản 0.27: chiêu thường và tuyệt chiêu. python3 tieng_nguoi.py xuất MP3 vào RA.

Mỗi người một chất liệu, không ai mượn chất liệu của ai:
moc gỗ, muc giấy với nước, gio quạt với hơi, dan dây cổ tranh trầm, ten dây cung bật, buom cánh vỗ với thuỷ tinh lệch.
Độ to theo cùng thang với tieng.py. Nốt nhạc thuộc Rê ngũ cung, trừ bướm độc cố ý lệch nửa cung cho rợn.
Nguồn, đều CC0: SFXBrew, Kenney, VCSL, VSCO 2, cổ tranh XSXB. Biến KHO_TIENG và KHO_MAU trỏ tới chỗ chứa.
"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from ban_nhac import xuat
from nhac_cu import SR, VC, VS, loc
from tieng import BANG_, CHUONG, KIEM, T, do_ngan, hz
from tieng_2 import KI, KR, O, lay

RA = os.environ.get('RA', '/tmp/nhac')
O['page-turn'] = 1.25
GO = f'{VC}/Idiophones/Struck Idiophones'
DAP = f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav'
CHIENG = f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_f.wav'
go = lambda loai, i, cao=0., **o: lay(f'{KI}/impact_{loai}_00{i}.ogg', 0, cao, **o)
mo = lambda ten, cao=0., **o: lay(f'{GO}/Woodblock/wood_click{ten}.wav', 0, cao, **o)
quat = lambda i, cao=0., **o: lay(f'{GO}/Slapstick/slapstick_rr{i}.wav', 0, cao, **o)
vai = lambda i, cao=0., **o: lay(f'{KR}/cloth_{i}.ogg', 0, cao, **o)
giay = lambda i, cao=0., **o: lay('page-turn', i, cao, **o)


def giot(f0, f1, dai):
    """Giọt nước: một tiếng "tõm" cao độ vuốt lên."""
    t = np.arange(int(dai * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / dai) ** 1.6) / SR) * np.exp(-t / (dai / 4)) * np.clip(t / .002, 0, 1)


def nuoc(dau, dai, dinh=.15, cat=(500, 6000)):
    """Mảng nước thu thật, nặn thành một lần vẩy."""
    x = loc(lay('stream', 0, 0, dau=dau, dai=dai, tat=.01), 'band', cat)
    u = np.linspace(0, 1, len(x))
    x *= (np.where(u < dinh, (u / dinh) ** 2, ((1 - u) / (1 - dinh)) ** 2.2))[:, None]
    return x / np.abs(x).max()


def but(t, luc, dai, db, pan=0., cao=0.):
    """Một nét bút: sợi lông quét trên giấy nhám, nhanh dần rồi hất."""
    x = t.gio(dai, [900 * 2 ** (cao / 12), 2600 * 2 ** (cao / 12), 1500 * 2 ** (cao / 12)], .55, .6, 1.4)
    n = np.repeat(t.r.uniform(.35, 1, len(x) // 90 + 1), 90)[:len(x)]  # nhám của mặt giấy
    t.dat(x * np.convolve(n, np.ones(60) / 60, 'same')[:, None], luc, db, pan, .1)


# ---- Lỗ Thanh Mộc: gỗ ----
def moc_dat(i):
    """Mộc nhân rơi xuống: khối gỗ nện đất, rồi khớp gỗ lách cách vào chỗ."""
    t = T(1.1, 400 + i)
    t.dat(go('wood_heavy', i, 0), 0, -4, 0, .15).dat(go('plank_medium', i * 2, 3, cat=('high', 350)), .006, 0, .1)
    t.dat(mo('_ff', -7), .004, -3).dat(t.dap(190, 80, .16, .03), 0, -10)
    for k, (q, m) in enumerate(((.13, 0), (.2, 3), (.255, -2), (.35, 5))[:4 - i]):
        t.dat(mo(('_mp', '2_mp', '3_vl2')[k % 3], -3 + m), q, -3 - k, (-1) ** k * .45, .2)
    return t.xong(-15)


def moc_dau(i):
    """Quái gặm mộc nhân: một tiếng cốc khô, rất ngắn."""
    t = T(.35, 405 + i)
    t.dat(mo('_f_rr1', (-2, 1, -5)[i], dai=.12), 0, 0).dat(go('wood_light', i, 4, cat=('high', 500)), .012, -4)
    return t.xong(-21)


def moc_vo():
    """Mộc nhân vỡ: thân gỗ gãy rắc rồi mảnh rơi lả tả."""
    t = T(1.3, 410)
    t.dat(lay(f'{KR}/creak_3.ogg', 0, -3), 0, -6, 0, .1).dat(lay(f'{KR}/chop.ogg', 0, -4), .05, 0, 0, .15).dat(go('plank_medium', 1, 2, cat=('high', 350)), .05, 0)
    t.dat(quat(2, -5, dai=.2), .055, -4).dat(t.dap(210, 85, .2, .03), .05, -11)
    for k in range(8):
        t.dat(go('wood_light', k % 5, t.r.uniform(2, 11), cat=('high', 500)), .13 + .055 * k + t.r.uniform(0, .03), -2 - 1.2 * k, t.r.uniform(-.7, .7), .2)
    return t.xong(-14)


def moc_cuoi():
    """Tuyệt chiêu gọi ba mộc nhân khổng lồ: trống gỗ thúc, thân gỗ lớn cựa mình."""
    t = T(2.0, 411)
    for k, q in enumerate((0, .1, .19, .27)):
        t.dat(t.mau(f'{VS}/Percussion/LogDrumLo_MedM_v3_rr1_Sum.wav', -2 + k * 2, dai=.35), q, -5 + 1.5 * k, (-1) ** k * .3, .25)
    t.dat(lay(f'{KR}/creak_2.ogg', 0, -9, dai=1.1), .05, -4, -.3, .3).dat(lay(f'{KR}/creak_1.ogg', 0, -12, dai=1.2), .3, -4, .3, .3)
    t.dat(t.gio(.5, [180, 900], .6, .85), 0, -8)
    return t.xong(-12.5)


def moc_to():
    """Mộc nhân khổng lồ chạm đất."""
    t = T(1.9, 412)
    t.dat(go('wood_heavy', 2, -5), 0, -3, 0, .3).dat(go('plank_medium', 3, -4, cat=('high', 250)), .008, 0, 0, .3).dat(t.mau(DAP, 1, dai=1.2), 0, -8, 0, .2)
    t.dat(mo('_ff', -14), .004, -1, 0, .3).dat(t.dap(170, 60, .4, .05), 0, -9).dat(t.gio(.7, [1400, 260], .8, .03), .01, -9)
    for k in range(4):
        t.dat(mo('_f_rr2', -12 + 2 * k), .2 + .09 * k, -6 - k, (-1) ** k * .5, .3)
    return t.xong(-10.5)


# ---- Tần Mặc Ngôn: giấy và mực ----
def muc(i):
    """Hai nét bút rồi mực vẩy xuống."""
    t = T(1.3, 420 + i)
    but(t, 0, .2, -2, -.4, 2 * i)
    but(t, .15, .24, 0, .35, 3 - 3 * i)
    t.dat(giay(5 + i, -2, dai=.3, cat=('high', 900)), .02, -12)
    t.dat(nuoc(.9 + i, .32), .31, -3, 0, .15)
    for k in range(4):
        t.dat(giot(330 + 90 * ((k + i) % 3), 760 + 170 * k, .09), .33 + .06 * k, -5 - 2 * k, (-1) ** k * .5, .2)
    t.dat(t.dap(210, 95, .16, .03), .31, -7)
    return t.xong(-15.5)


def muc_cuoi():
    """Chữ Trấn: một nét phẩy lớn, triện đóng xuống, mực dội ra bốn phía."""
    t = T(2.8, 422)
    but(t, 0, .23, 0, 0, -3)
    t.dat(t.gio(.23, [500, 1800], .5, .9), 0, -5)
    t.dat(t.mau(DAP, -1), .22, -5, 0, .3).dat(quat(2, -6, dai=.3), .22, -3, 0, .3).dat(t.dap(190, 60, .5, .05), .22, -8)
    t.dat(giay(4, -7, dai=.4), .22, -5).dat(nuoc(2, 1.0, .06, (400, 5000)), .24, 0, 0, .3)
    t.dat(t.ngan(hz(50), CHUONG, 2.6), .22, -9, 0, .4)
    for k in range(7):
        t.dat(giot(260 + 60 * (k % 4), 620 + 110 * k, .12), .42 + .1 * k, -9 - k, (-1) ** k * .7, .4)
    return t.xong(-10, 2.2)


# ---- Phó Thanh Lam: quạt gió ----
def gio():
    """Quạt xoè đánh xoạch rồi gió cuộn thành lốc, tiếng hút cao dần."""
    t = T(1.8, 430)
    for k in range(6):  # nan quạt
        t.dat(mo('_pp_rr2', 2 + k), k * .013, -13 + k, -.3 + .1 * k)
    t.dat(quat(1, 2, dai=.18), .08, -4, 0, .15).dat(vai(3, 2), .05, -5)
    for k, f in enumerate((1, 1.16, 1.33)):
        t.dat(t.gio(.5, [330 * f, 1000 * f, 620 * f], .28, .45, 1.3), .1 + .27 * k, -1 - 2 * k, (-.7, .7, -.3)[k], .2)
    y = t.gio(1.2, [900, 1500, 2300], .07, .4)  # tiếng gió huýt trong lòng lốc
    t.dat(y, .15, -10, 0, .4)
    return t.xong(-16)


def gio_cuoi():
    """Quạt lớn phất, cuồng phong rít kéo dài rồi xa dần."""
    t = T(3.2, 431)
    t.dat(quat(3, -4, dai=.3), 0, -3, 0, .3).dat(vai(1, -5), 0, -3).dat(t.dap(150, 60, .3, .04), .02, -6)
    for k in range(6):
        g = np.sin(np.pi * (k + 1.2) / 7.4)
        t.dat(t.gio(.75, [220, 780 + 260 * g, 380], .4, .45, 1.3), .05 + .36 * k, -8 + 8 * g, .8 * (-1) ** k, .2)
    for k, m in enumerate((74, 81)):
        t.dat(t.gio(2.3, [hz(m) * .7, hz(m), hz(m) * 1.12, hz(m) * .8], .045, .45), .1 + .12 * k, -9 - 2 * k, (-.4, .4)[k], .6)
    t.dat(t.gio(2.4, [3000, 6200, 2500], .5, .4), .1, -13)
    return t.xong(-12, 2.2)


# ---- Khúc Tĩnh Vi: cổ tranh trầm, nhấn dây ----
def dan(i):
    """Một câu đàn ba nốt có nhấn, mỗi lần một câu khác để nghe lâu không chán."""
    t = T(2.4, 440 + i)
    nen, cau = (((50, 57), ((69, 0, None), (71, .17, 69), (66, .36, None))), ((45, 57), ((66, 0, None), (69, .17, None), (74, .34, 71))), ((50, 62), ((74, 0, None), (71, .17, None), (69, .34, 71))))[i]
    for k, m in enumerate(nen):
        t.dat(t.dan('co_tranh', m, 1.2, .9), .022 * k, -3, -.3, .3)
    for k, (m, q, tu) in enumerate(cau):
        t.dat(t.dan('co_tranh', m, .8 if k == 2 else .4, .95, tu=tu, truot=.12, rung=.25 if k == 2 else 0), .06 + q, 0 - k * .6, .15 * k, .35)
    t.dat(t.gio(.6, [500, 1300, 700], .5, .3), .05, -15, 0, .3)  # sóng âm toả ra
    return t.xong(-15)


def dan_cuoi():
    """Vuốt hết dây lên, rồi hợp âm lớn: cả đội được tiếp sức."""
    t = T(3.4, 443)
    for k, m in enumerate((50, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81)):
        t.dat(t.dan('co_tranh', m, .5, .85), k * .034, -8 + k * .35, -.6 + k * .1, .3)
    for k, m in enumerate((38, 50, 57, 62, 66, 74)):
        t.dat(t.dan('co_tranh', m, 1.9, .95, rung=.18 if m > 60 else 0), .5 + .014 * k, -1, -.4 + .16 * k, .45)
    t.dat(t.dan('co_tranh', 78, .4, .9, tu=76), .92, -3, .3, .5).dat(t.dan('co_tranh', 81, 1.2, .9, tu=78, rung=.3), 1.1, -2, .1, .5)
    t.dat(t.mau(DAP, 0, dai=1), .5, -7, 0, .3).dat(t.gio(.9, [400, 1800, 600], .5, .2), .5, -12, 0, .3)
    return t.xong(-11.5, 2.4)


# ---- Hình Truy Vân: cung ----
def day_cung(t, q, db, f):
    """Dây cung bật: tiếng phựt thấp rung tắt nhanh."""
    n = int(.4 * SR)
    u = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * h * (1 + .12 * np.exp(-u / .02)) * u) * np.exp(-u * (9 + 7 * h)) / h ** .7 for h in range(1, 8))
    t.dat(y / np.abs(y).max() * np.clip(u / .001, 0, 1), q, db, 0, .1)


def ten():
    """Phựt, rồi mũi tên rít đi."""
    t = T(.9, 450)
    day_cung(t, 0, -5, 147)
    t.dat(lay('arrow', 1, -2), 0, -3).dat(quat(2, 5, dai=.06), 0, -9)
    t.dat(t.gio(.3, [5200, 3000, 1700], .22, .12, 1.3), .015, 0, .2, .2)
    return t.xong(-16)


def ten_trung():
    """Tên cắm phập."""
    t = T(.45, 451)
    t.dat(lay('arrow', 3, 4, dai=.3, cat=('high', 250)), 0, 0).dat(go('punch_medium', 0, 5, cat=('high', 300)), 0, -7).dat(t.gio(.06, [3500, 1500], .6, .05), 0, -3)
    return t.xong(-18.5)


def ten_cuoi():
    """Giương cung kêu kẽo kẹt rất nhanh, bật một phát nặng, tiếng rít xé gió và âm kim loại ngân."""
    t = T(2.6, 452)
    day_cung(t, 0, 0, 78)
    day_cung(t, .004, -4, 118)
    t.dat(lay('arrow', 0, -5), 0, -4).dat(t.mau(DAP, 2, dai=.8), 0, -4, 0, .2).dat(quat(3, -2, dai=.15), 0, -5, 0, .3)
    t.dat(t.gio(.75, [7000, 3600, 1500], .16, .08, 1.4), .02, 0, 0, .5).dat(t.gio(.9, [2500, 900, 300], .7, .06), .02, -5, 0, .3)
    t.dat(t.ngan(hz(86), KIEM, 1.6), .02, -10, .2, .6)
    return t.xong(-10.5, 2)


# ---- Thẩm Dạ Điệp: bướm độc ----
def vo_canh(t, dai, nhip, giong, cao=0.):
    """Cánh bướm vỗ: tiếng vải mỏng bật tắt theo nhịp cánh, mỗi đàn một nhịp hơi khác."""
    n = int(dai * SR)
    u = np.arange(n) / SR
    y = loc(t.r.standard_normal((n, 2)), 'band', (900 * 2 ** (cao / 12), 4200 * 2 ** (cao / 12)))
    p = np.cumsum(nhip * (1 + .12 * np.sin(2 * np.pi * 1.7 * u + giong))) / SR + giong
    y *= (np.clip(np.sin(2 * np.pi * p), 0, 1) ** 3)[:, None]
    return y / np.abs(y).max()


def buom():
    """Đàn bướm bay ra: cánh vỗ lao xao, trên nền thuỷ tinh lệch nửa cung."""
    t = T(1.6, 460)
    n = int(.75 * SR)
    e = np.sin(np.linspace(0, np.pi, n)) ** .8
    for k, h in enumerate((17, 21, 26)):
        t.dat(vo_canh(t, .75, h, k * .37, 3 * k) * e[:, None], .03 * k, -1 - k, (-.6, .6, 0)[k], .15)
    for k, (m, q) in enumerate(((81, 0), (82, .07), (76, .17), (75, .27))):
        t.dat(t.ngan(hz(m), BANG_, .8), q, -8 - k * .7, (-1) ** k * .5, .7)
    return t.xong(-16.5, 2)


def buom_cuoi():
    """Bướm phủ sân: đàn cánh dồn dập to dần trong một giây, chờ độc nổ."""
    t = T(1.7, 461)
    n = int(1.15 * SR)
    e = np.linspace(.15, 1, n) ** 1.2 * np.clip((1.15 - np.arange(n) / SR) / .06, 0, 1)
    for k, h in enumerate((15, 18, 22, 27, 33)):
        t.dat(vo_canh(t, 1.15, h, k * .29, 2.5 * k - 3) * e[:, None], 0, -1 - .6 * k, -.8 + .4 * k, .2)
    y = nc_run(t, 1.1)
    t.dat(y, 0, -6, 0, .4)
    for k, m in enumerate((69, 70, 75, 76, 81, 82)):
        t.dat(t.ngan(hz(m), BANG_, .9), .12 * k, -11 + k, (-1) ** k * .5, .7)
    return t.xong(-12.5, 2)


def nc_run(t, dai):
    a, b = (t.dan('vio_run', m, dai, .8, tat=.08) for m in (69, 70))  # hai bè sát nửa cung, nghe rợn
    n = min(len(a), len(b), int(dai * SR))
    y = (a[:n] + b[:n]) * np.linspace(.1, 1, n)[:, None]
    return y / np.abs(y).max()


def doc_no():
    """Mọi vết độc vỡ cùng lúc: bong bóng nổ lụp bụp rồi xèo."""
    t = T(1.9, 462)
    t.dat(t.dap(230, 90, .3, .05), 0, -9).dat(go('soft_heavy', 1, 5, cat=('high', 250)), 0, -4).dat(nuoc(1.4, .5, .05, (300, 4500)), 0, -3, 0, .2)
    for k in range(11):
        t.dat(giot(t.r.uniform(260, 520), t.r.uniform(750, 1500), t.r.uniform(.06, .12)), .02 + .045 * k + t.r.uniform(0, .02), -3 - .8 * k, t.r.uniform(-.8, .8), .25)
    t.dat(t.gio(1.1, [2600, 5200, 3600], .4, .12), .04, -5, 0, .2)
    t.dat(t.ngan(hz(57), BANG_, 1.1), 0, -9, -.3, .5).dat(t.ngan(hz(58), BANG_, 1.1), 0, -10, .3, .5)
    return t.xong(-12)


def nhieu(f, n):
    return {f'{f.__name__.replace("_", "-")}-{i + 1}': (lambda i=i: f(i)) for i in range(n)}


BANG = {**nhieu(moc_dat, 2), **nhieu(moc_dau, 3), 'moc-vo': moc_vo, 'moc-cuoi': moc_cuoi, 'moc-to': moc_to, **nhieu(muc, 2), 'muc-cuoi': muc_cuoi,
        'gio': gio, 'gio-cuoi': gio_cuoi, **nhieu(dan, 3), 'dan-cuoi': dan_cuoi, 'ten': ten, 'ten-trung': ten_trung, 'ten-cuoi': ten_cuoi, 'buom': buom, 'buom-cuoi': buom_cuoi, 'doc-no': doc_no}


def lam(k):
    x = BANG[k]()
    xuat(x, f'{RA}/t-{k}.mp3', 80)
    if os.environ.get('LUU_BE'):
        np.save(f'{RA}/t-{k}.npy', x.astype(np.float32))
    return k, dict(dai=round(len(x) / SR, 2), to=round(float(do_ngan(x)), 1), dinh=round(float(np.abs(x).max()), 2), kb=round(os.path.getsize(f'{RA}/t-{k}.mp3') / 1024, 1))


if __name__ == '__main__':
    os.makedirs(RA, exist_ok=True)
    kq = {}
    with ProcessPoolExecutor(4) as p:
        for k, v in p.map(lam, sys.argv[1:] or BANG):
            kq[k] = v
            print(k, v)
    if len(sys.argv) == 1:
        json.dump(kq, open(f'{RA}/tieng-nguoi.json', 'w'), indent=1)
        print('tổng', round(sum(v['kb'] for v in kq.values())), 'KB')
