"""Hai bộ tiếng chiến đấu của vòng hai, để so với bộ đang có trong game. python3 tieng_2.py xuất MP3 vào RA.

that: tiếng thu thật (gươm, sét, trống, tiếng vút) là chính, khô, gọn, có lực.
tien: cùng cú đánh thật nhưng nhẹ hơn, phủ tiếng ngân trong và vang xa.
Nguồn, đều CC0: samples/ của SFXBrew, Kenney Impact Sounds và RPG Audio. Biến KHO_TIENG trỏ tới chỗ chứa.
"""
import functools, json, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from ban_nhac import xuat
from nhac_cu import SR, VS, loc, noi
from tieng import BANG_, CHUONG, KIEM, PE, T, hz

RA = os.environ.get('RA', '/tmp/nhac')
KHO = os.environ.get('KHO_TIENG', '/home/user/kho')
SB = f'{KHO}/2365836149-sketch/sfxbrew/samples'
KI = f'{KHO}/kenney/kenney-impact-sounds-for-godot/addons/kenney impact sounds'
KR = f'{KHO}/kenney/kenney-rpg-audio-for-godot/addons/kenney rpg audio'
O = {'sword-clash': .9, 'whoosh-cuts': .6, 'impact-hits': .7, 'magic-textures': .7, 'monster-growl': 3.2, 'arrow': .8, 'shield-block': .6}


@functools.lru_cache(None)
def nap(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)


def lay(ten, k=0, cao=0., dai=None, dau=0., cat=None, tat=.08):
    """Lấy đoạn thứ k của một tệp thu nhiều lần, bỏ khoảng lặng đầu, đổi cao độ, cắt đuôi."""
    if ten in O:
        x = nap(f'{SB}/{ten}.mp3')[int(k * O[ten] * SR):int((k + 1) * O[ten] * SR)]
    else:
        x = nap(ten if ten.startswith('/') else f'{SB}/{ten}.mp3')
    a = np.abs(x).max(1)
    assert a.max() > .01, (ten, k)
    x = x[max(0, int(np.argmax(a > a.max() * .03)) - 60) + int(dau * SR):]
    if cao:
        x = noi(x, np.arange(int(len(x) / 2 ** (cao / 12))) * 2 ** (cao / 12))
    if dai:
        x = x[:int(dai * SR)]
    x = x.copy()
    r = int(min(tat, len(x) / SR * .5) * SR)
    x[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.5
    if cat:
        x = loc(x, *cat)
    return x / np.abs(x).max()


VUT = lambda k, cao=0., **o: lay('whoosh-cuts', 2 + k % 6, cao, cat=('high', 700, 1), **o)  # hai đoạn đầu của tệp này để trống
GUOM = lambda k, cao=0., **o: lay('sword-clash', k, cao, **o)
DAM = lambda k, cao=0., **o: lay('impact-hits', k, cao, **o)
RUT = lambda k=1, cao=0., **o: lay(f'{KR}/draw_knife_{k}.ogg', 0, cao, **o)


def phan(b):
    t = T(1.2, 301)
    if b == 'that':
        t.dat(VUT(2, 1), 0, 0).dat(VUT(6, 4), .045, -5, .4).dat(VUT(4, 6), .08, -8, -.4)
        t.dat(RUT(2, 5, dai=.3, cat=('high', 2500)), .01, -11, 0, .15)
        return t.xong(-18)
    t.dat(VUT(2, 3), 0, -3, 0, .4).dat(VUT(6, 7), .05, -7, .4, .4)
    t.dat(t.ngan(hz(98), KIEM, .7), .02, -13, .2, .6).dat(t.ngan(hz(102), KIEM, .5), .09, -17, -.3, .6)
    return t.xong(-19)


def trung(b, i):
    t = T(.9, 310 + i)
    if b == 'that':
        t.dat(DAM((1, 2, 0)[i], (0, 2, 3)[i]), 0, 0).dat(GUOM((1, 3, 6)[i], (3, 1, 4)[i], dai=.22), 0, -7, .1)
        return t.xong(-19)
    t.dat(DAM((1, 2, 0)[i], 3), 0, -3, 0, .2).dat(t.ngan(hz((86, 90, 93)[i]), BANG_, .35), 0, -8, .1, .5)
    return t.xong(-20)


def chi_mang(b):
    t = T(1.3, 320)
    t.dat(DAM(3, -2), 0, 0, 0, .1)
    if b == 'that':
        t.dat(GUOM(4, -2), 0, -2, 0, .2).dat(GUOM(2, 5, dai=.3), .03, -8, .3).dat(t.dap(170, 55, .3), 0, -4)
        return t.xong(-14)
    t.dat(GUOM(4, 3, dai=.35), 0, -7, 0, .5).dat(t.ngan(hz(86), KIEM, 1.1), 0, -8, 0, .6).dat(t.ngan(hz(93), BANG_, .7), .05, -12, .3, .6)
    return t.xong(-15)


def lien(b):
    """Kiếm trận mở: kiếm rút ra từng thanh rồi quay thành vòng."""
    t = T(2.6, 330)
    for i in range(5):
        t.dat(RUT(1 + i % 2, i * 1.5 + (4 if b == 'tien' else 0), dai=.45), i * .085, -4, -.6 + .3 * i, .15 if b == 'that' else .5)
    for i in range(6):
        t.dat(VUT((1, 3, 5)[i % 3], -4 + i % 2), .45 + i * .13, -5 - i, (-1) ** i * .6, .1 if b == 'that' else .5)
    if b == 'tien':
        for i, m in enumerate((74, 78, 81, 86, 90)):
            t.dat(t.ngan(hz(m), CHUONG, 1.4), i * .085, -13, -.4 + .2 * i, .6)
    return t.xong(-16)


def lien_no(b):
    t = T(1.8, 340)
    t.dat(DAM(3, -5), 0, 0, 0, .15).dat(GUOM(7, -3), 0, -5, 0, .2)
    for i in range(4):
        t.dat(VUT((2, 6, 4, 1)[i], i), .03 + i * .03, -7, (-1) ** i * .7, .2)
    if b == 'tien':
        t.dat(t.ngan(hz(74), CHUONG, 1.5), 0, -9, 0, .6)
    return t.xong(-14)


def loi(b):
    """Sét thu thật: nổ gắt ở đầu rồi rền."""
    t = T(2.6, 350)
    t.dat(lay('magic-textures', 1, 0), 0, -5, .2).dat(lay('lightning-1', 0, 3 if b == 'tien' else 0, dai=1.9 if b == 'that' else 1.1, tat=.9), .05, 0, 0, .05)
    if b == 'that':
        t.dat(t.dap(130, 42, .5), .05, -4)
        return t.xong(-12, 1.2)
    t.dat(lay('magic-textures', 4 + 2, 5), .12, -9, -.4, .5).dat(t.ngan(hz(93), BANG_, .9), .05, -13, .3, .7)
    return t.xong(-13)


def suong(b):
    t = T(2, 360)
    t.dat(VUT(3, -5), 0, -2, 0, .3).dat(t.gio(.7, [2500, 7500, 4000], .5, .2), 0, -9, 0, .3)
    for i, k in enumerate((1, 4, 2)):
        t.dat(lay(f'{KI}/impact_glass_light_00{k}.ogg', 0, -2 + i * 3), .08 + i * .07, -6 - i, (-1) ** i * .5, .25 if b == 'that' else .7)
    if b == 'tien':
        for i, m in enumerate((86, 93, 90)):
            t.dat(t.ngan(hz(m), BANG_, 1.2), .1 + i * .09, -10, .3 * (-1) ** i, .7)
    return t.xong(-16)


def vo_bang(b):
    t = T(1.5, 370)
    t.dat(lay(f'{KI}/impact_glass_heavy_000.ogg', 0, -3), 0, 0, 0, .2).dat(lay(f'{KI}/impact_glass_heavy_003.ogg', 0, 2), .04, -4, .4, .2).dat(DAM(1, -4), 0, -4)
    for i in range(5):
        t.dat(lay(f'{KI}/impact_glass_light_00{i}.ogg', 0, 3 + i), .1 + .06 * i, -9 - i, (-1) ** i * .6, .3 if b == 'that' else .8)
    return t.xong(-15)


def luan(b):
    """Vòng kiếm quay: tiếng vút lặp nhanh dần rồi bay đi."""
    t, q = T(2.2, 380), 0.
    for i in range(9):
        t.dat(VUT((1, 3, 5)[i % 3], -3 + i * .5), q, -3 - abs(i - 4) * 1.2, .7 * np.sin(i * 1.6), .1 if b == 'that' else .5)
        q += .17 - .011 * i
    t.dat(RUT(1, -2, dai=.6), 0, -8, 0, .2)
    if b == 'tien':
        t.dat(t.ngan(hz(81), KIEM, 1.6), 0, -13, 0, .7)
    return t.xong(-17)


def chung(b):
    t = T(3.6, 390)
    if b == 'that':
        t.dat(lay('gong-1', 0, 3, dai=3, tat=1.5), 0, -2, 0, .1).dat(lay(f'{KI}/impact_bell_heavy_001.ogg', 0, -7), 0, 0, 0, .3).dat(DAM(3, -7), 0, -6)
        return t.xong(-13)
    t.dat(t.ngan(hz(62), CHUONG, 3.4), 0, 0, 0, .5).dat(lay(f'{KI}/impact_bell_heavy_001.ogg', 0, -5), 0, -6, 0, .6).dat(t.ngan(hz(74), CHUONG, 2.4), .02, -9, .3, .6)
    return t.xong(-14, 2.6)


def van_dang(b):
    """Dồn kiếm trước chiêu cuối: gươm rút, gió hút vào."""
    t = T(1.0, 400)
    t.dat(RUT(1, -3), 0, 0, 0, .3).dat(RUT(2, 2), .12, -4, .4, .3).dat(t.gio(.8, [250, 900, 4200], .7, .93, 2.2), 0, -3)
    if b == 'tien':
        t.dat(t.ngan(hz(86), KIEM, .8), .1, -10, 0, .7)
    return t.xong(-14)


def van_no(b):
    t = T(3.4, 410)
    t.dat(DAM(3, -8), 0, 0).dat(lay('lightning-2', 0, -2, dau=.5, dai=2.6, tat=1.8), 0, -2, 0, .05).dat(t.dap(200, 38, .9, .06), 0, -1).dat(GUOM(4, -7), 0, -4, 0, .3)
    for i in range(12):
        t.dat(GUOM(i % 8, (i % 5) - 2, dai=.3), .1 + i * .055, -9 - i * .7, .8 * np.sin(i * 2.1), .2 if b == 'that' else .5)
    if b == 'tien':
        t.dat(t.ngan(hz(62), CHUONG, 3.2), 0, -7, 0, .6).dat(t.ngan(hz(86), KIEM, 2.2), .05, -12, 0, .7)
    return t.xong(-8.5, 2.4)


def lan_dang(b):
    t = T(3.6, 420)
    t.dat(t.gio(2.6, [400, 1800, 700], .7, .4), 0, -6, 0, .4)
    for i in range(10):
        t.dat(VUT((1, 2, 3, 5)[i % 4], 2 + (i * 2) % 5), .1 + i * .15, -6, .8 * np.sin(i * 1.7), .3 if b == 'that' else .7)
    for i, m in enumerate((69, 74, 78, 81, 86, 90)):
        t.dat(t.dan('hac' if b == 'that' else 'chuong_tay', m, 1.6, .8), .1 + i * .12, -5, -.5 + .2 * i, .5)
    return t.xong(-14, 2.6)


def thuc_tinh(b):
    """Thức tỉnh: chiêng trống thật, gươm rút sáng lên cao."""
    t = T(4, 430)
    t.dat(lay('drum-center-loud', 0, -3), 0, 0, 0, .15).dat(lay('gong-1', 0, 0, dai=3.6, tat=2), 0, -4, 0, .1).dat(RUT(1, 0), .02, -4, 0, .5)
    for i, m in enumerate((74, 81, 86, 93)):
        t.dat(t.ngan(hz(m), KIEM if b == 'that' else CHUONG, 1.8), .25 + i * .1, -11, -.3 + .2 * i, .7)
    t.dat(lay('drum-center-loud', 0, 0), .62, -2, 0, .15)
    if b == 'tien':
        t.dat(t.gio(1.6, [600, 5200], .6, .4), .1, -9, 0, .5)
    return t.xong(-10.5, 2.6)


def trum_gam(b):
    t = T(3.6, 440)
    t.dat(lay('monster-growl', 2, -2, cat=('high', 220, 1)), 0, 0, 0, .15).dat(np.tanh(lay('monster-growl', 3, -4, cat=('high', 200, 1)) * 2.5), .06, -4, .2, .15).dat(t.dap(90, 38, 1.2, .1), .05, -11)
    if b == 'tien':
        t.dat(lay('gong-2', 0, -3, dai=3, tat=1.5), 0, -9, 0, .2)
    return t.xong(-10.5, 2.4)


def quai_tan(b):
    t = T(.7, 450)
    t.dat(DAM(6, -3), 0, 0).dat(t.gio(.3, [1400, 400], .6, .1), .01, -5)
    if b == 'tien':
        t.dat(t.ngan(hz(98), BANG_, .3), .03, -14, 0, .6)
    return t.xong(-20.5)


BANG = {'phan-1': phan, **{f'trung-{i + 1}': (lambda b, i=i: trung(b, i)) for i in range(3)}, 'chi-mang': chi_mang, 'lien': lien, 'lien-no': lien_no, 'loi': loi, 'suong': suong, 'vo-bang': vo_bang,
        'luan': luan, 'chung': chung, 'van-dang': van_dang, 'van-no': van_no, 'lan-dang': lan_dang, 'thuc-tinh': thuc_tinh, 'trum-gam': trum_gam, 'quai-tan': quai_tan}


def lam(q):
    b, k = q
    x = BANG[k](b)
    x = x + loc(x, 'high', 1500, 1) * .7  # loa điện thoại mất nốt trầm nên nâng phần sáng
    x *= min(1, .86 / np.abs(x).max())
    f = f'{RA}/{b}-{k}.mp3'
    xuat(x, f, 80)
    return f'{b}-{k}', round(len(x) / SR, 2), round(float(np.abs(x).max()), 2), os.path.getsize(f)


if __name__ == '__main__':
    os.makedirs(RA, exist_ok=True)
    with ProcessPoolExecutor(4) as p:
        for r in p.map(lam, [(b, k) for b in ('that', 'tien') for k in BANG]):
            print(*r)
