"""Tiếng kỹ năng: ghép tiếng thu thật (CC0) với tiếng tạo bằng mã. python3 tieng.py xuất MP3 vào RA.

Mỗi chiêu một dáng riêng để nghe là biết, không cần nhìn: xem cột "dáng" trong bảng BANG.
Nốt nhạc trong tiếng đều thuộc Rê ngũ cung nên không chỏi với nhạc nền.
"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.signal import fftconvolve, lfilter
from ban_nhac import vang, xuat
from nhac_cu import SR, VC, VS, doc, loc, nc, noi

RA = os.environ.get('RA', '/tmp/nhac')
PE = f'{VS}/Percussion'
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


class T:
    """Khay ghép tiếng: đặt từng lớp vào thời điểm t (giây)."""

    def __init__(self, dai, giong=1):
        self.x, self.u, self.r = np.zeros((int(dai * SR), 2)), np.zeros((int(dai * SR), 2)), np.random.default_rng(giong)

    def dat(self, y, t=0.0, db=0.0, pan=0.0, vang_=0.0):
        if y.ndim == 1:
            y = np.stack([y, y], 1)
        i = int(t * SR)
        n = min(len(y), len(self.x) - i)
        y = y[:n] * 10 ** (db / 20) * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
        self.x[i:i + n] += y
        self.u[i:i + n] += y * vang_
        return self

    # ---- các lớp tiếng ----
    def gio(self, dai, f, rong=.5, dinh=.35, mu=1.6):
        """Tiếng gió: f là các mốc tần số đi qua, rong tính bằng quãng tám, dinh là lúc to nhất (0..1)."""
        n = int(dai * SR)
        w, h = 1024, 256
        m = n // h + 5
        S = np.fft.rfft(self.r.standard_normal((m, w, 2)) * np.hanning(w)[None, :, None], axis=1)
        fr = np.fft.rfftfreq(w, 1 / SR)
        k = np.linspace(0, 1, m)
        c = np.exp(np.interp(k, np.linspace(0, 1, len(f)), np.log(f)))
        g = np.exp(-.5 * (np.log2(np.maximum(fr, 20)[None] / c[:, None]) / rong) ** 2)
        y = np.zeros((m * h + w, 2))
        fx = np.fft.irfft(S * g[:, :, None], axis=1) * np.hanning(w)[None, :, None]
        for i in range(m):
            y[i * h:i * h + w] += fx[i]
        y = y[w // 2:w // 2 + n]
        u = np.linspace(0, 1, n)
        e = np.where(u < dinh, (u / dinh) ** mu, ((1 - u) / (1 - dinh)) ** mu)
        y *= e[:, None]
        return y / np.abs(y).max()

    def ngan(self, f, phan, dai, go=.002, mo=.0015):
        """Kim loại ngân: các âm phần lệch, mỗi âm phần là hai nốt sát nhau nên có gợn."""
        n = int(dai * SR)
        t = np.arange(n) / SR
        y = np.zeros((n, 2))
        for i, (p, a, d) in enumerate(phan):
            if f * p < SR * .45:
                for c in (0, 1):
                    y[:, c] += a * np.exp(-t / (d * dai / 5)) * (np.sin(2 * np.pi * f * p * t + i * 2.1 + c) + .6 * np.sin(2 * np.pi * f * p * (1 + mo) * t + i))
        y *= np.clip(t / go, 0, 1)[:, None]
        return y / np.abs(y).max()

    def dap(self, f0, f1, dai, nhanh=.05):
        t = np.arange(int(dai * SR)) / SR
        y = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / nhanh)) / SR) * np.exp(-t / (dai / 5)) * np.clip(t / .002, 0, 1)
        return np.tanh(y * 2.2) / .98  # thêm hoạ âm để loa điện thoại nhỏ vẫn nghe được cú đập

    def mau(self, path, cao=0.0, dau=0.0, dai=None, cat=None, tat=.3):
        x = doc(path)[int(dau * SR):].astype(float)
        if cao:
            x = noi(x, np.arange(int(len(x) / 2 ** (cao / 12))) * 2 ** (cao / 12))
        if dai:
            x = x[:int(dai * SR)].copy()
        r = int(min(tat, len(x) / SR * .5) * SR)
        x[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.5
        if cat:
            x = loc(x, *cat)
        return x / np.abs(x).max()

    def dan(self, cu, midi, dai, luc=.8, **k):
        y = nc(cu).phat(midi, dai, luc, **k)
        return y / np.abs(y).max() * luc

    def xong(self, to, vang_giay=1.6, tran=.86):
        """Cân độ to theo 80 ms to nhất (LUFS gần đúng), rồi chặn đỉnh."""
        x = self.x
        if np.abs(self.u).max() > 0:
            x = x + loc(fftconvolve(self.u, vang(vang_giay, 7000, .012), axes=0)[:len(x)], 'high', 250) * .5
        x = loc(x, 'high', 45)
        x *= 10 ** ((to - do_ngan(x)) / 20)
        d = np.abs(x).max()
        if d > tran * .7:
            k = tran * .7
            a = np.abs(x)
            x = np.where(a > k, np.sign(x) * (k + (tran - k) * np.tanh((a - k) / (tran - k))), x)
        r = int(.08 * SR)
        x[-r:] *= np.linspace(1, 0, r)[:, None]
        q = np.abs(x).max(1) > 10 ** (-62 / 20)
        return x[:len(x) - int(np.argmax(q[::-1])) + 200] if q.any() else x


def can_tai(x):
    a = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], a, axis=0)


def do_ngan(x, cua=.08):
    p = np.cumsum(np.vstack([np.zeros((1, 2)), can_tai(x) ** 2]).sum(1))
    n = min(int(cua * SR), len(x) - 1)
    return -.691 + 10 * np.log10(((p[n:] - p[:-n]) / n).max() + 1e-12)


KIEM = [(1, 1, 1.2), (1.51, .5, 1), (2.42, .8, .9), (3.63, .6, .7), (5.18, .7, .55), (6.87, .45, .4), (8.9, .3, .3)]  # lưỡi kiếm mỏng
CHUONG = [(.5, .55, 1.7), (1, 1, 1.4), (1.19, .5, 1), (1.56, .35, .9), (2.0, .7, .8), (2.66, .5, .55), (3.4, .35, .4), (4.3, .3, .3), (5.6, .22, .2)]  # chuông chùa
BANG_ = [(1, 1, .8), (2.13, .8, .6), (3.37, .7, .45), (4.71, .5, .3), (6.2, .35, .2)]  # băng, thuỷ tinh


def phan(cap):
    """Một tiếng vút cho cả loạt kiếm. Cấp cao: dày hơn, trầm hơn, dài hơn."""
    k = {1: 0, 3: 1, 5: 2, 6: 3}[cap]
    t = T(1.6 if cap < 6 else 2.4, 20 + cap)
    t.dat(t.gio([.2, .24, .3, .36][k], [1000 - 120 * k, 3500 - 380 * k, 1700 - 200 * k], .4 + .08 * k, .3), 0, 0)
    for i in range([1, 3, 5, 5][k]):
        t.dat(t.gio(.15 + .02 * k, [1800, 4700 - 420 * i, 2600], .3, .25), .025 + .032 * i, -5 - i, (-1) ** i * .5)
    t.dat(t.ngan(hz([98, 93, 86, 86][k]), KIEM, .35 + .1 * k), .012, -13 + k, 0, .25)
    if k >= 2:
        t.dat(t.gio(.3, [260, 700, 380], .5, .3), 0, -7)
    if cap == 6:
        t.dat(t.ngan(hz(62), CHUONG, 1.7), .0, -5, 0, .4)
        t.dat(t.dan('tranh', 74, .6, .8), .01, -9, 0, .4)
    return t.xong([-19, -18, -17, -14.5][k])


def trung(i):
    """Kiếm chạm quái: ngắn, khô, đổi nốt trong ngũ cung."""
    t = T(.4, 40 + i)
    t.dat(t.ngan(hz([86, 88, 90, 93, 95][i]), KIEM, .2), 0, -4)
    t.dat(t.mau(f'{PE}/Anvil_Hit1_v1_Sum.wav', 7 + i, dai=.12, cat=('high', 1500)), 0, -7)
    t.dat(t.gio(.05, [5000, 2000], .7, .05), 0, -5)
    return t.xong(-20)


def chi_mang():
    t = T(.9, 50)
    t.dat(t.mau(f'{PE}/Anvil_Hit1_v3_Sum.wav', 5, dai=.4, cat=('high', 900)), 0, -2, 0, .2)
    t.dat(t.ngan(hz(93), KIEM, .7), 0, -5, 0, .3)
    t.dat(t.dap(260, 95, .16, .02), 0, -4)
    t.dat(t.gio(.12, [7000, 2500], .7, .05), 0, -5)
    return t.xong(-15)


def lien():
    """Bích Liên Kiếm Trận: một tiếng coong trầm rồi tám nốt đàn tranh đi lên như cánh sen mở."""
    t = T(2.6, 60)
    t.dat(t.ngan(hz(62), CHUONG, 1.8), 0, -3, 0, .3)
    t.dat(t.gio(.55, [350, 1500], .5, .7), 0, -11)
    for i, m in enumerate((69, 71, 74, 76, 78, 81, 83, 86)):
        t.dat(t.dan('tranh', m, .7, .85), .07 + i * .052, -3 + i * .35, (-1) ** i * .45, .35)
    t.dat(t.ngan(hz(98), BANG_, .8), .5, -14, 0, .5)
    return t.xong(-13.5)


def lien_no():
    t = T(1.2, 61)
    t.dat(t.gio(.3, [900, 5200, 3000], .5, .2), 0, -3)
    for i, m in enumerate((74, 81, 86)):
        t.dat(t.dan('tranh', m, .4, .9), i * .012, -4, 0, .35)
    t.dat(t.dap(200, 85, .18, .02), 0, -5)
    return t.xong(-17)


def loi():
    """Dẫn Lôi Phù: giấy phất, tiếng nứt khô chói, rồi rền trầm."""
    t = T(2.0, 70)
    t.dat(t.gio(.09, [2500, 6500], .5, .7), 0, -15)
    r = t.r
    n = int(.16 * SR)
    no = np.zeros(n)
    for q, a in ((0, 1), (.011, .7), (.024, .85), (.047, .6), (.071, .5), (.1, .35), (.128, .22)):
        i = int(q * SR)
        m = min(n - i, int(.028 * SR))
        no[i:i + m] += a * r.standard_normal(m) * np.exp(-np.arange(m) / (.0045 * SR))
    t.dat(np.tanh(loc(no, 'high', 700) * 1.6), .085, 0)
    t.dat(loc(np.tanh(no * 3), 'band', (180, 1400)), .087, -3)
    rn = loc(r.standard_normal((int(1.3 * SR), 2)), 'band', (70, 420))
    u = np.arange(len(rn)) / SR
    rn *= (np.exp(-u / .3) * (1 + .8 * np.interp(u, np.linspace(0, 1.3, 18), r.uniform(-1, 1, 18))))[:, None]
    t.dat(rn / np.abs(rn).max(), .1, -4)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_fff_1.wav', -3), .088, -5)
    return t.xong(-12)


def suong():
    """Hàn Sương: hạt băng rơi cao vút, nền thuỷ tinh lạnh."""
    t = T(1.8, 80)
    for i, m in enumerate((98, 102, 105, 100, 107)):
        t.dat(t.ngan(hz(m), BANG_, .7 - .06 * i), i * .042, -4 - i * .8, (-1) ** i * .5, .5)
    t.dat(t.gio(.35, [9000, 5500, 8000], .35, .15), 0, -8)
    t.dat(t.ngan(hz(86), BANG_, .9), 0, -7, 0, .4)
    return t.xong(-16)


def vo_bang():
    t = T(1.1, 81)
    t.dat(t.gio(.07, [6000, 3000], .8, .05), 0, 0)
    for i in range(16):
        t.dat(t.ngan(t.r.uniform(2300, 6200), BANG_, .16), .004 + t.r.uniform(0, 1) ** 1.6 * .3, -5 - i * .5, t.r.uniform(-.7, .7), .2)
    for q, a in ((0, 0), (.03, -3), (.075, -6)):  # tiếng rắc khô của khối băng
        t.dat(loc(t.r.standard_normal((int(.03 * SR), 2)), 'band', (600, 1700)) * np.exp(-np.arange(int(.03 * SR)) / 260)[:, None], q, a + 3)
    t.dat(t.dap(300, 130, .12, .015), 0, -3)
    return t.xong(-15)


def luan():
    """Hồi Phong Kiếm Luân: vù, vù, vù theo vòng quay, lượn từ trái sang phải."""
    t = T(1.7, 90)
    for i in range(7):
        k = np.sin(np.pi * (i + .7) / 7.6)
        t.dat(t.gio(.22, [420, 1050 + 380 * k, 520], .38, .5, 1.3), i * .145, -9 + 8 * k, -.8 + i * .27)
        t.dat(t.gio(.12, [2600, 3900, 2600], .25, .5), .05 + i * .145, -17 + 8 * k, -.8 + i * .27)
    return t.xong(-15.5)


def chung():
    """Kim Chung Hộ Môn: một tiếng chuông chùa lớn, ngân dài."""
    t = T(3.6, 100)
    t.dat(t.ngan(hz(57), CHUONG, 3.2), 0, 0, 0, .35)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_mf.wav', 2, dai=2.6), 0, -8)
    t.dat(t.mau(f'{PE}/LogDrumLo_MedM_v3_rr1_Sum.wav', 2, dai=.3), 0, -6)
    t.dat(t.gio(.6, [300, 1100, 500], .5, .15), .02, -13)
    return t.xong(-12.5)


def van_dang():
    """Chiêu cuối Vân Kiếm, phần tụ lực 0,8 giây: gió xoáy lên, dây run, kiếm ngân."""
    t = T(.86, 110)
    t.dat(t.gio(.82, [240, 700, 3600], .55, .93, 1.8), 0, 0)
    y = nc('cel_run').phat(50, .8, .9)[:int(.82 * SR)]
    t.dat(y / np.abs(y).max() * np.linspace(.2, 1, len(y))[:, None], 0, -5)
    c = t.mau(f'{PE}/susCymb1-cresc-Short_v1.wav')
    j = int(np.abs(c).max(1).argmax())
    c = c[max(0, j - int(.8 * SR)):j]
    t.dat(c, .82 - len(c) / SR, -5)
    for i, m in enumerate((62, 69, 74, 78, 81, 86)):
        t.dat(t.dan('tranh', m, .5, .8), .1 + i * .11, -10 + i)
    x = t.xong(-14)
    return x[:int(.8 * SR)] * np.r_[np.ones(int(.785 * SR)), np.linspace(1, 0, int(.8 * SR) - int(.785 * SR))][:, None]


def van_no():
    """Phần kiếm rơi: đập trầm, chuông đồng, đá vỡ, đuôi kim loại."""
    t = T(3.4, 111)
    t.dat(t.dap(210, 48, 1.0, .05), 0, 0)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', -2), 0, -2, 0, .3)
    t.dat(t.mau(f'{PE}/Anvil_Hit1_v3_Sum.wav', -5, dai=.8), 0, -5, 0, .3)
    t.dat(t.ngan(hz(50), CHUONG, 3), 0, -4, 0, .3)
    t.dat(t.ngan(hz(81), KIEM, 1.8), .01, -11, 0, .4)
    t.dat(t.gio(1.1, [4200, 1500, 350], .8, .02), 0, -4, 0, .2)
    t.dat(t.mau(f'{PE}/cymbal-crash1_ff_rr1.wav', -2, dai=2.4), 0, -9)
    return t.xong(-7.5, 2.4)


def lan_dang():
    """Chiêu cuối Nguyệt Lan: vuốt đàn tranh đi lên, trăng mở bằng tiếng thuỷ tinh."""
    t = T(2.6, 120)
    for i, m in enumerate((62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93)):
        t.dat(t.dan('tranh', m, .9, .85), i * .047, -6 + i * .35, -.6 + i * .09, .4)
    t.dat(t.gio(.8, [600, 2500, 5000], .5, .8), 0, -10)
    t.dat(t.mau(f'{PE}/BellTree_Stroke1_v1_Sum.wav', 0, dai=1.6), .25, -13, 0, .3)
    t.dat(t.ngan(hz(74), BANG_, 1.6), .62, -7, 0, .5)
    return t.xong(-11, 2.4)


def lan_canh(i):
    """Mỗi lượt cánh kiếm hoa bay ra là một nốt cao dần."""
    t = T(1.4, 121 + i)
    m = (74, 76, 78, 81, 83, 86)[i]
    t.dat(t.dan('tranh', m, .6, .95), 0, -2, 0, .35)
    t.dat(t.dan('tranh', m + (7 if m not in (78, 83) else 8), .6, .8), .035, -5, 0, .35)
    t.dat(t.gio(.3, [1500, 5200, 2800], .4, .25), 0, -4, (-1) ** i * .5)
    t.dat(t.dap(170, 82, .16, .02), 0, -8)
    return t.xong(-12.5)


def thuc_tinh():
    """Thức tỉnh: chiêng lớn, trống cái, kèn cor mở quãng năm như cửa trời mở."""
    t = T(3.2, 130)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_ff.wav', 0, dai=2.8), 0, -5)
    for q, g in ((0, 0), (.16, -6), (.3, -2)):
        t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_2.wav', dai=1.2), q, -3 + g)
    for q, m, g in ((.3, 50, -4), (.3, 57, -4), (.3, 62, -5)):
        t.dat(t.dan('ken_to', m, 1.3, .9, vao=.03, tat=.8), q, g, 0, .4)
    t.dat(t.gio(.4, [300, 2600], .5, .9), 0, -10)
    t.dat(t.ngan(hz(86), CHUONG, 1.8), .3, -9, 0, .5)
    return t.xong(-9.5, 2.2)


def bao_don():
    """Báo đòn của quái: hai tiếng tù và ngắn. Thấp và đục, khác hẳn mọi tiếng phe mình."""
    t = T(1.1, 140)
    for i in (0, 1):
        y = nc('ken_ngat').phat(53, .2, 1)[:int(.32 * SR)]
        z = nc('ken_ngat').phat(54, .2, 1)[:int(.32 * SR)]
        t.dat(np.tanh((y / np.abs(y).max() + z / np.abs(z).max()) * 2.5), i * .24, 0)
        t.dat(t.mau(f'{PE}/LogDrumHi_MedM_v3_rr1_Sum.wav', -3, dai=.2), i * .24, -4)
    return t.xong(-12)


def trum_gam():
    """Trùm gầm: tiếng gằn trầm có họng, đè lên trống."""
    t = T(2.6, 150)
    n = int(1.7 * SR)
    u = np.arange(n) / SR
    f = 58 + 46 * np.exp(-((u - .28) / .3) ** 2) - 10 * u
    f *= 1 + .05 * np.interp(u, np.linspace(0, 1.7, 90), t.r.uniform(-1, 1, 90))
    ph = np.cumsum(f) / SR
    s = 2 * (ph % 1) - 1 + .7 * (2 * ((ph * .5) % 1) - 1)
    s = s * (1 + .6 * np.sin(2 * np.pi * np.cumsum(27 + 6 * np.sin(u * 5)) / SR)) + loc(t.r.standard_normal(n), 'band', (300, 2600)) * .55
    y = sum(loc(s, 'band', (a, b)) * g for a, b, g in ((90, 260, 1), (420, 760, 1.3), (1000, 1500, .8), (2200, 3000, .4)))
    y = np.tanh(y * 1.8) * np.clip(u / .09, 0, 1) * np.clip((1.7 - u) / .9, 0, 1) ** 1.4
    t.dat(y, .05, 0, 0, .35)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', -4), 0, -2)
    t.dat(t.mau(f'{PE}/gongscrape_mf.wav', -5, dai=2), .1, -10)
    return t.xong(-9.5, 2.4)


def cham():
    """Chạm nút: một tiếng gảy ngắn, nhỏ."""
    t = T(.35, 160)
    t.dat(t.dan('tranh', 81, .12, .6, tat=.15), 0, 0)
    return t.xong(-22)


def chon():
    """Chọn thẻ, nâng cấp: hai nốt gảy và làn gió nhẹ."""
    t = T(1.1, 161)
    t.dat(t.dan('tranh', 78, .4, .8), 0, 0, 0, .3)
    t.dat(t.dan('tranh', 81, .5, .9), .07, 0, 0, .3)
    t.dat(t.gio(.3, [800, 3200], .5, .6), 0, -11)
    return t.xong(-17)


def len_cap():
    """Lên cấp: ba nốt đi lên rồi chuông nhỏ."""
    t = T(1.8, 162)
    for i, m in enumerate((74, 78, 81)):
        t.dat(t.dan('tranh', m, .6, .85), i * .075, -1, 0, .35)
    t.dat(t.ngan(hz(86), CHUONG, 1.2), .23, -6, 0, .4)
    return t.xong(-14)


def quai_tan():
    """Quái tan biến: phụt khói trầm, rất ngắn để trận đông không rối."""
    t = T(.4, 163)
    t.dat(t.gio(.2, [900, 280], .55, .1), 0, 0)
    t.dat(t.dap(190, 80, .14, .025), 0, -3)
    return t.xong(-20.5)


def quai_nha():
    t = T(.5, 164)
    t.dat(t.gio(.24, [420, 1500, 700], .35, .25), 0, 0)
    t.dat(t.dap(330, 150, .12, .03), 0, -6)
    return t.xong(-19)


def cong():
    """Cổng bị đánh: gỗ dày bị đập."""
    t = T(.7, 165)
    t.dat(t.mau(f'{PE}/LogDrumLo_MedM_v3_rr1_Sum.wav', -5, dai=.4), 0, 0)
    t.dat(t.dap(170, 62, .28, .03), 0, -2)
    t.dat(t.gio(.12, [900, 300], .6, .05), 0, -7)
    return t.xong(-15)


def dap_dat():
    """Đòn nặng nện xuống đất."""
    t = T(1.4, 166)
    t.dat(t.dap(180, 44, .7, .04), 0, 0)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', -5, dai=1.1), 0, -2)
    t.dat(t.gio(.6, [1500, 250], .8, .03), 0, -6)
    return t.xong(-11)


def no_lon():
    """Nổ lớn của kỹ năng thức tỉnh và lúc trùm gục."""
    t = T(1.9, 167)
    t.dat(t.dap(220, 55, .6, .04), 0, 0)
    t.dat(t.gio(.8, [5000, 1600, 400], .8, .03), 0, -3, 0, .2)
    t.dat(t.ngan(hz(62), CHUONG, 1.5), 0, -8, 0, .3)
    return t.xong(-12)


def dot_moi():
    """Ải mới: ba tiếng trống."""
    t = T(1.4, 168)
    for q, g in ((0, -4), (.18, -4), (.36, 0)):
        t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_2.wav', 0, dai=.9), q, g, 0, .2)
    return t.xong(-14)


def thang():
    """Thắng: đàn tranh vút lên, kèn mở, chiêng ngân."""
    t = T(4.0, 169)
    for i, m in enumerate((62, 66, 69, 74, 78, 81, 86)):
        t.dat(t.dan('tranh', m, 1, .9), i * .09, -3, -.4 + i * .13, .4)
    for m in (50, 57, 62, 66):
        t.dat(t.dan('ken_to' if m < 61 else 'ken', m, 1.9, .9, vao=.04, tat=1), .63, -5, 0, .4)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_f.wav', 0, dai=3), .63, -9)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav'), .63, -4)
    return t.xong(-10.5, 2.6)


def thua():
    """Thua: đàn nhị đi xuống, chiêng trầm."""
    t = T(3.8, 170)
    for i, (m, d) in enumerate(((71, .5), (69, .5), (66, .5), (62, 1.5))):
        t.dat(t.dan('nhi_em', m, d, .8, lien=i > 0), i * .5, -2, 0, .5)
    t.dat(t.mau(f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_mp.wav', -3, dai=2.4), 1.5, -6)
    return t.xong(-14, 2.6)


BANG = {
    'cham': cham, 'chon': chon, 'len-cap': len_cap, 'quai-tan': quai_tan, 'quai-nha': quai_nha, 'cong': cong, 'dap-dat': dap_dat, 'no-lon': no_lon, 'dot-moi': dot_moi, 'thang': thang, 'thua': thua,
    'phan-1': (lambda: phan(1)), 'phan-3': (lambda: phan(3)), 'phan-5': (lambda: phan(5)), 'phan-6': (lambda: phan(6)),
    **{f'trung-{i + 1}': (lambda i=i: trung(i)) for i in range(5)}, 'chi-mang': chi_mang,
    'lien': lien, 'lien-no': lien_no, 'loi': loi, 'suong': suong, 'vo-bang': vo_bang, 'luan': luan, 'chung': chung,
    'van-dang': van_dang, 'van-no': van_no, 'lan-dang': lan_dang, **{f'lan-canh-{i + 1}': (lambda i=i: lan_canh(i)) for i in range(6)},
    'thuc-tinh': thuc_tinh, 'bao-don': bao_don, 'trum-gam': trum_gam,
}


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
        json.dump(kq, open(f'{RA}/tieng.json', 'w'), indent=1)
        print('tổng', round(sum(v['kb'] for v in kq.values())), 'KB')
