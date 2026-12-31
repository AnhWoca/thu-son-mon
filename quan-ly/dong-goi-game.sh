#!/bin/sh
# Gom trang quản lý thành thư mục quan-ly/ để đặt trong link game, dùng chung mã và dữ liệu của game. Cách dùng: sh dong-goi-game.sh <thư mục ra>
set -eu
cd "$(dirname "$0")"; ra="$1/quan-ly"; mkdir -p "$ra/js" "$ra/kho/hinh"
cp index.html xem-mau.html style.css "$ra/"; cp kho/kho.json "$ra/kho/"; cp kho/hinh/* "$ra/kho/hinh/"; cp js/*.js "$ra/js/"
sed -i 's#\.\./\.\./game/#../../#g' "$ra"/js/*.js
sed -i 's#\.\./game/#../#g' "$ra/xem-mau.html"
