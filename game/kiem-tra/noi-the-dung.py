# Nối các thế đứng (js/the-dung.js) vào bộ dựng người js/nguoi/nam.js và nu.js. Chạy lại mỗi khi chép bộ dựng mới: python3 kiem-tra/noi-the-dung.py
import pathlib
for f in ('nam', 'nu'):
    p = pathlib.Path(__file__).parent.parent / f'js/nguoi/{f}.js'; s = p.read_text()
    if 'this.the?.' in s: print(f, 'đã nối'); continue
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a); s = s.replace(a, b)
    r('ngucNghi = [5 - 1.2 * b, 14 + 2 * slow, -2 + 2.5 * slow]', 'X = this.the?.(dt, D) || null, ngucNghi = X ? X.nguc : [5 - 1.2 * b, 14 + 2 * slow, -2 + 2.5 * slow]')
    r('trai = hand2([0.235,', 'tayX = (o) => hand2(o.p, o.n, o.l, o.k, o.c, o.g), trai = X ? tayX(X.trai) : hand2([0.235,')
    r('phai = hand2([-0.4, 1.055', 'phai = X ? tayX(X.phai) : hand2([-0.4, 1.055')
    a = s.index('hips: [0.01 * slow + d[0]'); b = s.index('],\n', a) + 1
    s = s[:a] + 'hips: lerp3(X ? X.hong : [0.01 * slow, -0.05 + 7e-3 * b, 0.03], [d[0] * 0.5, -0.05 + 7e-3 * b + Math.min(0, d[1]) * 0.8, 0.03 + d[2] * 0.3], w)' + s[b:]
    r('pelvis: lerp3([4, 20 + 2 * slow, 2 * slow]', 'pelvis: lerp3(X ? X.chau : [4, 20 + 2 * slow, 2 * slow]')
    r('head: lerp3([-1 + 0.8 * late, -2 + 3 * slow + this.huong', 'head: lerp3(X ? X.dau : [-1 + 0.8 * late, -2 + 3 * slow + this.huong')
    r('feet: [onBall(0.034, 0.075, 8, f[3] * 0.5 * w, f[2] * 0.35 * w), onBall(-0.034, -0.12, 34, f[1] * 0.5 * w, f[0] * 0.35 * w)', 'feet: [onBall(...(X ? X.chanTrai.slice(0, 3) : [0.034, 0.075, 8]), f[3] * 0.5 * w + (X ? X.chanTrai[3] : 0), f[2] * 0.35 * w), onBall(...(X ? X.chanPhai.slice(0, 3) : [-0.034, -0.12, 34]), f[1] * 0.5 * w + (X ? X.chanPhai[3] : 0), f[0] * 0.35 * w)')
    p.write_text(s); print(f, 'xong')
