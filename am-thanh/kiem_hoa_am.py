"""Soát hoà âm: tìm chỗ giai điệu ngân lâu mà chỏi nửa cung với nốt nền. In số chỗ mỗi bản, không cần nghe."""
import ban_nhac
import nhac

NOT = 'C C# D D# E F F# G G# A A# B'.split()


def main():
    ghi = []
    ban_nhac.Bai.danh = lambda self, be, cu, phach, dai, midi, *a, **k: ghi.append((phach, phach + dai, midi, be, cu))
    ban_nhac.Bai.go = lambda *a, **k: None
    for k, f in nhac.BAN.items():
        ghi.clear()
        b, _ = f()
        chinh = [n for n in ghi if n[3] in ('sao', 'nhi', 'vio') and n[4] not in ('vio_run',)]
        xau = []
        for a in chinh:
            for c in ghi:
                if c[3] == a[3] or c[3] in ('lap', 'chuong', 'ngat', 'gay2', 'gay'):
                    continue
                chung = (min(a[1], c[1]) - max(a[0], c[0])) * b.b
                if chung > .45 and abs(a[2] - c[2]) % 12 in (1, 11) and abs(a[2] - c[2]) < 20:
                    xau.append((round(a[0] / b.nhip, 2), NOT[a[2] % 12], c[3], NOT[c[2] % 12], round(chung, 1)))
        print(f'{k}: {len(xau)} chỗ chỏi trên {len(chinh)} nốt', xau[:14])


main()
