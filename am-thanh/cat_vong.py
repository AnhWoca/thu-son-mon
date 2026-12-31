"""Cắt vòng lặp từ nhạc có sẵn. Các bài này tự chơi lại từ đầu một lần, nên lấy đúng một lượt thì nối không nghe chỗ đứt.

python3 cat_vong.py   đọc GOC/<tên>.ogg, xuất RA/<tên>.mp3 và in độ dài vòng để ghi vào game/js/sound.js
Tệp = 60 ms trước vòng (dâng lên) + trọn một vòng (60 ms cuối tắt dần). Máy phát chồng hai đoạn 60 ms đó lên nhau.
"""
import os, subprocess, sys
import numpy as np
from ban_nhac import do_to, xuat
from nhac_cu import SR, loc

GOC, RA = os.environ.get('GOC', '/home/user/kho/nhac'), os.environ.get('RA', '/tmp/nhac')
# tên: (vòng ước chừng tính bằng giây, độ to phần trên 350 Hz). Nhạc trận nhỏ hơn để chừa chỗ cho tiếng chiêu.
BAI = {'shenxian': (144.49, -20.), 'taohua': (84.375, -21.), 'wuxia': (142.941, -23.), 'wuxia3': (92.444, -22.)}
NOI = int(.06 * SR)


def lam(k):
    P0, muc = BAI[k]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{GOC}/{k}.ogg', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
    m, a, n = x.mean(1), 30 * SR, 6 * SR
    q, d0 = m[a:a + n], int(P0 * SR)
    r = [(np.dot(q, m[a + d:a + d + n]) / np.sqrt(np.dot(q, q) * np.dot(m[a + d:a + d + n], m[a + d:a + d + n])), d) for d in range(d0 - 400, d0 + 400)]
    giong, P = max(r)
    y = x[P - NOI:2 * P].copy()
    u = np.linspace(0, 1, NOI)[:, None]
    # hai mép có khớp nhau không: so 60 ms trước vòng với 60 ms cuối vòng
    mep = np.corrcoef(y[:NOI].mean(1), y[-NOI:].mean(1))[0, 1]
    y[:NOI] *= u
    y[-NOI:] *= 1 - u
    y *= 10 ** ((muc - do_to(loc(y, 'high', 350, 3))) / 20)
    dinh = np.abs(y).max()
    os.makedirs(RA, exist_ok=True)
    xuat(y, f'{RA}/{k}.mp3', 96)
    print(k, 'vòng', round(P / SR, 5), 'giống', round(giong, 4), 'mép', round(mep, 3), 'đỉnh', round(dinh, 2), 'LUFS', round(do_to(y), 1), os.path.getsize(f'{RA}/{k}.mp3') // 1024, 'KB')


if __name__ == '__main__':
    for k in sys.argv[1:] or BAI:
        lam(k)
