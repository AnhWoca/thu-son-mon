#!/usr/bin/env bash
# Dựng lại tất cả từ nguồn: áo nam, nướng hai người, rút gọn lưới, ghép mã. Kết quả ở bo/ra/. Chừng một phút.
set -e; BO="$(dirname "$(realpath "$0")")"; cd "$BO"
python3 nam-robe.py
for d in nam nu nhe; do [ -d ../$d/node_modules ] || (cd ../$d && npm ci --silent); done
nuong(){ cd "$BO/../$1"; bash b.sh; node out/bake.js >/dev/null; cd ../nhe; node nhe.mjs ../$1/out/web ../$1/out/web-nhe; }
nuong nam & a=$!; nuong nu & b=$!; wait $a; wait $b
python3 va_ao.py; bash dung.sh; cp nguoi.js ra/
