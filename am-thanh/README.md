# Nhạc và tiếng của game

Mã soạn nhạc và ghép tiếng. Tiếng đàn lấy từ mẫu nhạc cụ thật, giấy phép CC0 (xem `docs/ban-quyen.md`). Giai điệu đều tự soạn.

| Tệp | Việc |
| --- | --- |
| `nhac.py` | Tám bản nhạc mẫu, giai điệu ghi kiểu số |
| `tieng.py` | Tiếng kỹ năng, mỗi chiêu một hàm |
| `ban_nhac.py` | Đặt nốt, cân độ to từng bè, vang, xuất MP3 |
| `nhac_cu.py` | Nạp mẫu nhạc cụ, đo cao độ, phát lại đúng nốt |
| `kiem_hoa_am.py` | Soát nốt chỏi |
| `../game/js/sound.js` | Bộ trộn chạy trong game: đổi nhạc theo cảnh, nối vòng, hạ nhạc khi có chiêu lớn, giới hạn tiếng dày đặc |

## Dựng lại

Cần `ffmpeg`, Python 3 với `numpy` và `scipy`, khoảng 4 GB trống cho kho mẫu (không đưa vào kho mã).

    export KHO_MAU=~/kho-mau DEM_MAU=/tmp/dem-mau RA=/tmp/nhac
    for k in sgossner/VCSL:sgossner/vcsl sgossner/VSCO-2-CE:sgossner/vsco-2-ce sfzinstruments/aliexpress-erhu:sfzinstruments/aliexpress-erhu sparklecatta-lang/XSXB-Band-Samples:sparklecatta-lang/xsxb-band-samples; do
      git clone --depth 1 https://github.com/${k%%:*} $KHO_MAU/${k##*:}; done
    python3 nhac.py            # hoặc: python3 nhac.py trum-a
    python3 tieng.py
    KHO_TIENG=... python3 tieng_nguoi.py   # sáu nhân vật thêm ở 0.27, cần thêm kho SFX Brew và Kenney

Mỗi tệp nhạc dài bằng một vòng cộng phần đuôi vang. `RA/nhac.json` ghi độ dài vòng để `game/js/sound.js` chồng vòng sau lên đuôi vòng trước.

Chỉ bản chủ dự án đã chọn mới chép vào `game/am-thanh/`; tệp tiếng `t-*.mp3` bỏ chữ `t-` ở đầu. Thay tệp nào thì tăng số `gwam-` trong `game/sw.js` để máy đã cài tải lại.
