"""Nạp tiếng nhạc cụ thu thật (CC0), đo cao độ từng mẫu và phát lại đúng nốt.

Kho mẫu không nằm trong kho mã vì nặng hơn 3 GB. Cách tải: xem README.md.
Biến môi trường KHO_MAU trỏ tới thư mục chứa kho mẫu, DEM_MAU trỏ tới chỗ để tệp tạm.
"""
import glob, hashlib, os, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
KHO = os.environ.get('KHO_MAU', '/home/user')
DEM = os.environ.get('DEM_MAU', '/tmp/dem-mau')
VC, VS, ER, XB = (f'{KHO}/{p}' for p in ('sgossner/vcsl', 'sgossner/vsco-2-ce', 'sfzinstruments/aliexpress-erhu', 'sparklecatta-lang/xsxb-band-samples'))
TEN = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}


def doc(path):
    """Đọc tệp thành mảng (n, 2), bỏ khoảng lặng đầu."""
    os.makedirs(DEM, exist_ok=True)
    f = f'{DEM}/{hashlib.md5(path.encode()).hexdigest()}.npy'
    if os.path.exists(f):
        return np.load(f)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    a = np.abs(x).max(1)
    i = int(np.argmax(a > a.max() * .02))
    x = x[max(0, i - 130):]
    x[:60] *= np.linspace(0, 1, 60, dtype=np.float32)[:, None]
    np.save(f, x)
    return x


def ten_not(name):
    """Nốt ghi trong tên tệp, dạng số MIDI với C4 = 60 (các hãng đánh số quãng tám khác nhau)."""
    m = re.findall(r'(?:^|[_\-])([A-Ga-g])(#|s|b)?(-?\d)(?=[_\-.])', name)
    if not m:
        return int(re.search(r'-(\d+)-v', name)[1])  # kho cổ tranh ghi thẳng số MIDI
    n, acc, o = m[0]
    return TEN[n.lower()] + {'#': 1, 's': 1, 'b': -1, '': 0}[acc] + 12 * (int(o) + 1)


def do_cao(x, near):
    """Cao độ thật (MIDI, có số lẻ), dò quanh `near` nửa cung bằng tự tương quan."""
    m = x.mean(1)
    a = int(.12 * SR) if len(m) > .6 * SR else int(.03 * SR)
    m = m[a:a + int(.7 * SR)]
    n = 1 << int(np.ceil(np.log2(len(m) * 2)))
    f = np.fft.rfft(m * np.hanning(len(m)), n)
    ac = np.fft.irfft(np.abs(f) ** 2)
    f0 = 440 * 2 ** ((near - 69) / 12)
    lo, hi = int(SR / f0 * 2 ** (-1.3 / 12)), int(np.ceil(SR / f0 * 2 ** (1.3 / 12))) + 1
    i = lo + int(np.argmax(ac[lo:hi + 1]))
    y0, y1, y2 = ac[i - 1:i + 2]
    d = .5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12)
    return 69 + 12 * np.log2(SR / (i + np.clip(d, -1, 1)) / 440), ac[i] / ac[0]


def quang_tam(files):
    """Đoán hãng đánh số quãng tám lệch bao nhiêu: thử từng mức và lấy mức khớp nhất."""
    diem = {}
    for o in (-12, 0, 12, 24):
        s = []
        for p in files[:: max(1, len(files) // 8)]:
            x, k = doc(p).mean(1), ten_not(os.path.basename(p)) + o
            w = x[int(.1 * SR):int(.6 * SR)]
            sp = np.abs(np.fft.rfft(w * np.hanning(len(w)), SR * 2))
            f0 = 440 * 2 ** ((k - 69) / 12)
            g = lambda f: sp[int(f * 2 * .975):int(f * 2 * 1.025) + 2].max() if f < SR / 2.2 else 0
            le, chan = sum(g(f0 * h) for h in (1, 3, 5)), sum(g(f0 * h) for h in (.5, 1.5, 2.5))
            s.append((le - 1.5 * chan) / (sp.max() + 1e-9))
        diem[o] = np.mean(s)
    return max(diem, key=diem.get)


class NhacCu:
    """Một nhạc cụ có nhiều mẫu ở nhiều cao độ. keo=True: tiếng kéo dài (sáo, nhị, dây)."""

    def __init__(self, ten, mau, keo=False, tam=None, tat=.25):
        self.ten, self.keo, self.tat, self.dem = ten, keo, tat, {}
        files = sorted(f for g in ([mau] if isinstance(mau, str) else mau) for f in glob.glob(g, recursive=True))
        assert files, f'thiếu mẫu cho {ten}: {mau}'
        o = quang_tam(files) if tam is None else tam
        self.lech, self.vung = o, []
        for p in files:
            k = ten_not(os.path.basename(p)) + o
            x = doc(p)
            pit, tin = do_cao(x, k)
            if tin < .25 or abs(pit - k) > 1.2:
                pit = k
            a, b = (int(len(x) * .2), int(len(x) * .7)) if keo else (0, int(.35 * SR))
            to = np.sqrt(np.mean(x[a:b] ** 2))
            if not keo:  # mẫu có cú gảy quá gắt so với thân tiếng thì hạ xuống, khỏi nghe như tiếng lách cách
                to = max(to, np.abs(x).max() / 7)
            self.vung.append((pit, p, .1 / (to + 1e-6)))
        self.vung.sort()

    def lay(self, midi):
        d = min(abs(v[0] - midi) for v in self.vung)
        ung = [v for v in self.vung if abs(v[0] - midi) < d + .45]
        self.dem[round(midi)] = i = self.dem.get(round(midi), -1) + 1
        return ung[i % len(ung)]

    def phat(self, midi, dai, luc=.8, tu=None, truot=.09, rung=0, vao=None, lien=False, tat=None):
        """Trả về (n, 2). tu: trượt từ nốt nào; lien: nối liền nốt trước; rung: độ rung (nửa cung)."""
        pit, p, g = self.lay(midi)
        x = doc(p)
        tat = self.tat if tat is None else tat
        n = int((dai + tat) * SR)
        t = np.arange(n) / SR
        lech = np.full(n, float(midi - pit))
        if tu is not None:
            lech += (tu - midi) * (.5 + .5 * np.cos(np.pi * np.clip(t / truot, 0, 1)))
        if rung:
            lech += rung * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - .22) / .4, 0, 1)
        vt = np.cumsum(2 ** (lech / 12)) - 1 + (int(.13 * SR) if lien and self.keo else 0)
        if self.keo:
            dau, cuoi = int(len(x) * .3), int(len(x) * .86)
            if vt[-1] > cuoi:
                y = self._lap(x, vt, dau, cuoi)
            else:
                y = noi(x, vt)
        else:
            y = noi(x, vt)
            if luc < .7:  # gảy nhẹ thì tiếng tối hơn
                y = y + (loc(y, 'low', 2600, 1) - y) * (.7 - luc) * 1.4
        e = np.ones(n)
        v = vao if vao is not None else (.055 if lien else .012) if self.keo else 0
        if v:
            m = int(v * SR)
            e[:m] = np.sin(np.linspace(0, np.pi / 2, m)) ** 2
        r = int(tat * SR)
        e[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
        if self.keo and dai > .9:
            u = np.clip(t / dai, 0, 1)
            e *= .72 + .28 * np.sin(np.pi * u ** .8)
        return y * (e * g * luc ** 1.5)[:, None]

    @staticmethod
    def _lap(x, vt, a, b):
        L, c = b - a, int(.35 * (b - a))
        y = noi(x, np.minimum(vt, b))
        q = vt >= b - c
        u = vt[q] - (b - c)
        vong, trong = np.floor(u / (L - c)), u % (L - c)
        truoc, sau = noi(x, b - c + trong), noi(x, a + trong)
        k = np.clip(trong / c, 0, 1)[:, None]
        w = a + trong
        y[q] = np.where(k < 1, truoc * np.cos(k * np.pi / 2) + sau * np.sin(k * np.pi / 2), noi(x, w))
        return y


def noi(x, vt):
    """Lấy mẫu ở vị trí lẻ, nội suy bậc ba."""
    i = np.floor(vt).astype(np.int64)
    f = (vt - i)[:, None]
    N = len(x)
    ok = i < N - 3
    i0 = np.clip(i, 1, N - 3)
    a, b, c, d = x[i0 - 1], x[i0], x[i0 + 1], x[i0 + 2]
    y = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return y * ok[:, None]


def loc(x, kieu, f, bac=2):
    return sosfilt(butter(bac, f, kieu, fs=SR, output='sos'), x, axis=0)


class Go:
    """Bộ gõ: mỗi tên một danh sách tệp, đánh luân phiên."""

    def __init__(self, bo):
        self.bo, self.dem = {}, {}
        for k, g in bo.items():
            fs = sorted(f for q in ([g] if isinstance(g, str) else g) for f in glob.glob(q))
            assert fs, f'thiếu mẫu gõ {k}: {g}'
            self.bo[k] = fs

    def phat(self, ten, luc=.8, cao=0, dai=None):
        fs = self.bo[ten]
        self.dem[ten] = i = self.dem.get(ten, -1) + 1
        x = doc(fs[i % len(fs)])
        if cao:
            x = noi(x, np.arange(int(len(x) / 2 ** (cao / 12))) * 2 ** (cao / 12))
        if dai and len(x) > dai * SR:
            x = x[:int(dai * SR)].copy()
            r = int(min(.4, dai * .4) * SR)
            x[-r:] *= np.linspace(1, 0, r)[:, None] ** 2
        return x / (np.abs(x[:SR]).max() + 1e-6) * .5 * luc ** 1.5


_kho = {}
DS = {
    'tranh': lambda: NhacCu('đàn tranh Việt Nam', f'{VC}/Chordophones/Zithers/Dan Tranh/Normal/*_f*_1.wav', tat=.9),
    'tranh_rung': lambda: NhacCu('đàn tranh nhấn rung', f'{VC}/Chordophones/Zithers/Dan Tranh/Vibrato/*_mf_1.wav', tat=.9),
    'tranh_ve': lambda: NhacCu('đàn tranh vê', f'{VC}/Chordophones/Zithers/Dan Tranh/Tremolo/*.wav', keo=True, tat=.3),
    'co_tranh': lambda: NhacCu('cổ tranh', [f'{XB}/samples/guzheng/guzheng-{k}.flac' for k in ('38-*', '4*', '50-*', '53-*', '55-v1*', '57-*', '60-*', '62-v1-rr[12]', '65-*', '67-v1*', '67-v2-rr1', '72-v1-rr[12]', '74-v1-rr[13]')], tat=1.1, tam=0),
    'tieu': lambda: NhacCu('tiêu', [f'{XB}/samples/xiao/TenRecorder_SusVib*.flac', f'{XB}/samples/xiao/TenRecorder_Sus_C5*.flac', f'{XB}/samples/xiao/BassRecorder_SusVib*.flac'], keo=True, tat=.22),
    'sao': lambda: NhacCu('sáo', f'{VS}/Woodwinds/Flute/expvib/*.wav', keo=True, tat=.14),
    'nhi': lambda: NhacCu('đàn nhị', [f'{ER}/Samples/sus/*.wav'], keo=True, tat=.14),
    'nhi_em': lambda: NhacCu('đàn nhị kéo nhẹ', [f'{ER}/Samples/st/*.wav'], keo=True, tat=.2),
    'nhi_ngat': lambda: NhacCu('đàn nhị ngắt', [f'{ER}/Samples/stac/*.wav'], tat=.12),
    'vio': lambda: NhacCu('dàn violin', f'{VS}/Strings/Violin Section/susVib/*_v1.wav', keo=True, tat=.6),
    'vio_ngat': lambda: NhacCu('dàn violin ngắt', f'{VS}/Strings/Violin Section/Spic/*_v2*.wav', tat=.15),
    'vio_run': lambda: NhacCu('dàn violin run', f'{VS}/Strings/Violin Section/Trem/*_v2.wav', keo=True, tat=.35),
    'vla': lambda: NhacCu('dàn viola', f'{VS}/Strings/Viola Section/susvib/*_v1_1.wav', keo=True, tat=.6),
    'vla_ngat': lambda: NhacCu('dàn viola ngắt', f'{VS}/Strings/Viola Section/spic/*_v2*.wav', tat=.15),
    'cel': lambda: NhacCu('dàn cello', f'{VS}/Strings/Cello Section/susvib/*_v1_1.wav', keo=True, tat=.6),
    'cel_to': lambda: NhacCu('dàn cello mạnh', f'{VS}/Strings/Cello Section/susvib/*_v3_1.wav', keo=True, tat=.4),
    'cel_ngat': lambda: NhacCu('dàn cello ngắt', f'{VS}/Strings/Cello Section/spic/*_v2*.wav', tat=.18),
    'cel_gay': lambda: NhacCu('dàn cello gảy', f'{VS}/Strings/Cello Section/pizzT/*_v1*.wav', tat=.4),
    'cel_run': lambda: NhacCu('dàn cello run', f'{VS}/Strings/Cello Section/trem/*_v2_1.wav', keo=True, tat=.35),
    'tram': lambda: NhacCu('contrabass', f'{VS}/Strings/Solo Contrabass/SusVib/*_v1_rr1.wav', keo=True, tat=.5),
    'ken': lambda: NhacCu('kèn cor', f'{VS}/Brass/F Horn/sus/*_v2_1.wav', keo=True, tat=.3),
    'ken_to': lambda: NhacCu('kèn cor mạnh', f'{VS}/Brass/F Horn/sus/*_v3_1.wav', keo=True, tat=.3),
    'ken_ngat': lambda: NhacCu('kèn cor ngắt', f'{VS}/Brass/F Horn/stac/*_v2_rr*.wav', tat=.2),
    'hac': lambda: NhacCu('đàn hạc', f'{VS}/Strings/Harp/*.wav', tat=1.4),
    'chuong_tay': lambda: NhacCu('chuông tay', f'{VC}/Idiophones/Struck Idiophones/Hand Chimes/*.wav', tat=1.8),
    'ly': lambda: NhacCu('ly thuỷ tinh', f'{VC}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav', keo=True, tat=1.4),
}
_ET = f'{VS}/VSCO 1 Percussion/drums/other/ethnic/giant'
_GO = {
    'trong_cai': [f'{_ET}/mallet/*_f_1.wav', f'{_ET}/mallet/*_ff_*.wav'], 'trong_que': [f'{_ET}/sticks/*_f_*.wav', f'{_ET}/sticks/*_mf_*.wav'],
    'trong_tay': [f'{_ET}/hand/*_f_*.wav', f'{_ET}/hand/*_mp_*.wav'], 'trong_dai': f'{VS}/Percussion/BDrumNewhit_v6_*.wav', 'trong_nhe': f'{VS}/Percussion/BDrumNewhit_v3_*.wav',
    'tom': f'{VC}/Membranophones/Struck Membranophones/Tom 1/Stick/*', 'tom2': f'{VC}/Membranophones/Struck Membranophones/Tom 2/Stick/*', 'trong_con': f'{VC}/Membranophones/Struck Membranophones/Frame Drum/HDrumS_Hit_v*.wav',
    'chieng': f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_f.wav', 'chieng_nhe': f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_mp.wav', 'chieng_to': f'{VS}/VSCO 1 Percussion/varMetal/Gong/gong_hit_fff.wav', 'chieng_nho': f'{VC}/Idiophones/Struck Idiophones/Gong 2/hit_full1.mp3',
    'xoa': f'{VS}/Percussion/cymbal-crash1_mf_*.wav', 'xoa_to': f'{VS}/Percussion/cymbal-crash1_ff_*.wav', 'dang': f'{VS}/Percussion/susCymb1-cresc-Short_v1.wav', 'dang_dai': f'{VS}/Percussion/susCymb1-cresc-Median_v1.wav',
    'mo': f'{VC}/Idiophones/Struck Idiophones/Woodblock/*', 'chuong_phat': f'{VC}/Idiophones/Struck Idiophones/Hand Bells, Nepalese/*.wav', 'chuoi_chuong': f'{VS}/Percussion/BellTree_Stroke*_v1_Sum.wav',
    'vuot_len': f'{VC}/Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Up_Med_mf_1.wav', 'vuot_xuong': f'{VC}/Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Dwn_Med_mf_1.wav', 'tam_giac': f'{VS}/Percussion/Triangle3-Hit_v1_*.wav',
}


def nc(k):
    if k not in _kho:
        _kho[k] = Go(_GO) if k == 'go' else DS[k]()
    return _kho[k]
