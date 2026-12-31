#!/bin/sh
# Gom trang quản lý và các tệp game nó dùng vào một thư mục để đăng. Cách dùng: sh dong-goi.sh <thư mục ra>
set -eu
cd "$(dirname "$0")"; ra="$1"; mkdir -p "$ra/js" "$ra/game/js/chu" "$ra/game/js/lib" "$ra/game/du-lieu/man" "$ra/kho/hinh"
cp index.html xem-mau.html style.css "$ra/"; cp kho/kho.json "$ra/kho/"; cp kho/hinh/* "$ra/kho/hinh/"; cp js/*.js "$ra/js/"
cp ../game/index.html "$ra/game/"; cp ../game/js/*.js "$ra/game/js/"; cp ../game/js/lib/three.*.js "$ra/game/js/lib/"
rm -rf "$ra/game/tranh"; cp -r ../game/tranh "$ra/game/tranh"
mkdir -p "$ra/game/js/nguoi" "$ra/game/du-lieu/nguoi"; cp ../game/js/nguoi/* "$ra/game/js/nguoi/"; cp -r ../game/du-lieu/nguoi/. "$ra/game/du-lieu/nguoi/"
cp ../game/js/chu/*.js "$ra/game/js/chu/"; cp ../game/du-lieu/man/chuong-*.json "$ra/game/du-lieu/man/"
for f in quai luat-man chu-kich-ban.vi; do cp "../game/du-lieu/$f.json" "$ra/game/du-lieu/"; done
[ ! -f ../game/du-lieu/canh-gioi.json ] || cp ../game/du-lieu/canh-gioi.json "$ra/game/du-lieu/"
sed -i 's#\.\./\.\./game/#../game/#g' "$ra"/js/*.js
sed -i 's#\.\./game/#./game/#g' "$ra/xem-mau.html"
