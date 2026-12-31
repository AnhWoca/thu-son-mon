"""Khung soạn nhạc: đặt nốt, cân âm lượng từng bè theo độ to tai nghe, vang, nối vòng và xuất tệp."""
import subprocess
import numpy as np
from scipy.signal import fftconvolve, lfilter
from nhac_cu import SR, loc, nc

BAC = {1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11}


def not_nhac(s, do=62):
    """Đọc giai điệu ghi kiểu số (giản phổ): "3:1.5 5':.5 6_:2~ -:1". ' lên quãng tám, _ xuống, # thăng, b giáng.
    Dấu cuối: ~ luyến từ nốt trước, ^ láy từ nốt trên, v rung. Trả về [(phách bắt đầu, dài, midi, dấu)]."""
    ra, t = [], 0
    for tok in s.replace('|', ' ').split():
        n, d = tok.split(':')
        co = ''.join(c for c in d if c in '~^v')
        d = float(d.rstrip('~^v'))
        if n != '-':
            m = do + BAC[int(n[0])] + 12 * (n.count("'") - n.count('_')) + n.count('#') - n.count('b')
            ra.append((t, d, m, co))
        t += d
    return ra


def do_to(x, bo_lang=True):
    """Độ to tai nghe (gần chuẩn LUFS), bỏ các đoạn im."""
    a = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    a = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], a, axis=0)
    n = int(.4 * SR)
    p = np.array([(a[i:i + n] ** 2).mean(0).sum() for i in range(0, max(1, len(a) - n), n // 4)]) + 1e-12
    if bo_lang:
        p = p[p > 10 ** (-6.5)]
        p = p[p > p.mean() * .1] if len(p) else np.array([1e-12])
    return -.691 + 10 * np.log10(p.mean())


_vang = {}


def vang(giay, sang=5200, tre=.022):
    """Tiếng vang của khoảng không lớn: nhiễu tắt dần, nốt cao tắt nhanh hơn nốt trầm."""
    k = (giay, sang, tre)
    if k not in _vang:
        r = np.random.default_rng(7)
        n = int(giay * 1.15 * SR)
        t = np.arange(n) / SR
        h = np.zeros((n, 2))
        for lo, hi, he in ((120, 500, 1.1), (500, 1800, 1), (1800, sang, .62)):
            h += loc(r.standard_normal((n, 2)), 'band', [lo, hi]) * np.exp(-6.9 * t / (giay * he))[:, None]
        h *= np.clip(t / .03, 0, 1)[:, None]
        h = np.vstack([np.zeros((int(tre * SR), 2)), h])
        for d, g in ((.013, .5), (.021, .4), (.034, .33), (.047, .25)):
            h[int(d * SR), 0] += g * 9
            h[int((d + .004) * SR), 1] += g * 9
        _vang[k] = h / np.sqrt((h ** 2).sum(0).mean())
    return _vang[k]


class Bai:
    def __init__(self, ten, bpm, nhip, bao_nhieu_nhip, do=62, duoi=5.0, giong=1):
        self.ten, self.b, self.nhip, self.do, self.duoi = ten, 60 / bpm, nhip, do, duoi
        self.phach = nhip * bao_nhieu_nhip
        self.vong = int(round(self.phach * self.b * SR))
        self.N = self.vong + int(duoi * SR)
        self.be, self.r = {}, np.random.default_rng(giong)

    def _dat(self, be, phach, y, pan=0, xe=.006):
        x = self.be.setdefault(be, np.zeros((self.N, 2), np.float32))
        i = max(0, int((phach * self.b + self.r.uniform(-xe, xe)) * SR))
        n = min(len(y), self.N - i)
        if n > 0:
            g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
            x[i:i + n] += (y[:n] * g).astype(np.float32)

    def danh(self, be, cu, phach, dai, midi, luc=.8, pan=0, xe=.006, **k):
        self._dat(be, phach, nc(cu).phat(midi, dai * self.b, max(.1, luc + self.r.uniform(-.05, .05)), **k), pan, xe)

    def go(self, be, ten, phach, luc=.8, pan=0, cao=0, dai=None, xe=.004):
        self._dat(be, phach, nc('go').phat(ten, max(.08, luc + self.r.uniform(-.04, .04)), cao, dai), pan, xe)

    def hat(self, be, cu, phach, s, luc=.8, pan=0, tang=0, rung=0, ho=.97, truot=.09):
        """Bè giai điệu cho sáo, tiêu, nhị: tự nối liền, luyến, láy và nhấn nhá theo câu."""
        ns = not_nhac(s, self.do + tang)
        het = phach + sum(float(k.split(':')[1].rstrip('~^v')) for k in s.replace('|', ' ').split())
        assert het % self.nhip < 1e-6 and het <= self.phach, f'{self.ten}: câu "{s[:30]}…" lệch nhịp, hết ở phách {het}'
        self.cau = getattr(self, 'cau', []) + [(be, phach + t, d, m) for t, d, m, _ in ns]
        cuoi = None
        for j, (t, d, m, co) in enumerate(ns):
            lien = cuoi is not None and abs(cuoi[1] - t) < .01
            cao = max(n[2] for n in ns)
            l = luc * (.86 + .14 * (m - (cao - 12)) / 12)
            k = dict(rung=rung if d * self.b > .45 else 0, lien=lien)
            if '^' in co:
                k.update(tu=m + 2, truot=.12)
            elif '~' in co and cuoi:
                k.update(tu=m + np.clip(cuoi[0] - m, -4, 4), truot=.15)
            elif lien and abs(cuoi[0] - m) < 6:
                k.update(tu=m + np.clip(cuoi[0] - m, -1.2, 1.2), truot=truot * .6)
            elif not lien:
                k.update(tu=m - .8, truot=truot)
            self.danh(be, cu, phach + t, d * ho, m, l, pan, .008, **k)
            cuoi = (m, t + d)

    def nen(self, be, cu, phach, dai, notes, luc=.6, pan=0, **k):
        for i, m in enumerate(notes):
            self.danh(be, cu, phach, dai, m, luc, pan + (.25 * (i - (len(notes) - 1) / 2) if len(notes) > 1 else 0), .02, vao=k.get('vao', .35), tat=k.get('tat', .9))

    def tron(self, can, dich=-18.0, kep=.0):
        """can: {bè: (độ to mong muốn so với bè chính (dB), vang 0..1, cắt trầm Hz, chỉnh sáng dB)}."""
        kho = np.zeros((self.N, 2))
        uot = np.zeros((self.N, 2))
        self.do_be = {}
        for be, x in self.be.items():
            db, v, cat, sang = can[be]
            y = loc(x.astype(np.float64), 'high', cat)
            if sang:
                y += loc(y, 'high', 2600, 1) * (10 ** (sang / 20) - 1)
            y *= 10 ** ((db - do_to(y)) / 20)
            self.do_be[be] = y
            kho += y * (1 - .35 * v)
            uot += y * v
        w = fftconvolve(uot, vang(self.vang_giay), axes=0)[:self.N] * .5
        x = loc(kho + loc(w, 'high', 180), 'high', 38)
        x += loc(x, 'high', 3000, 1) * .5  # thêm sáng cho loa điện thoại
        x *= 10 ** ((dich - do_to(x)) / 20)
        # nén nhẹ rồi chặn đỉnh, để loa điện thoại không vỡ tiếng
        a = np.abs(x).max(1)
        n = int(.005 * SR)
        dinh = np.maximum.reduceat(a, np.arange(0, len(a), n))
        g = np.minimum(1, .72 / np.maximum(dinh, 1e-9))
        g = np.minimum(g, np.minimum(np.roll(g, 1), np.roll(g, -1)))
        for i in range(1, len(g)):
            g[i] = min(g[i], g[i - 1] + .012)
        x *= np.interp(np.arange(len(a)), np.arange(len(g)) * n + n / 2, g)[:, None]
        r = int(1.2 * SR)
        x[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.5
        return np.clip(x, -.8, .8)

    vang_giay = 2.6


def xuat(x, tep, kbps=96):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-map_metadata', '-1', tep], input=x.astype(np.float32).tobytes(), capture_output=True)
    assert not p.returncode, p.stderr
