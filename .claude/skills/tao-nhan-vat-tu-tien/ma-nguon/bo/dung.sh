#!/usr/bin/env bash
# Ghép mã chạy (ra/nguoi/*.js) và chép dữ liệu đã nướng. Sửa màu, đồ gắn, khuôn mặt thì chỉ cần: python3 va_ao.py && bash dung.sh
set -e; BO="$(dirname "$(realpath "$0")")"; R="$BO/ra"; cd "$BO"; python3 va_bo.py; mkdir -p "$R/nguoi" "$R/du-lieu/nam" "$R/du-lieu/nu"
for d in nam nu; do
  cd "$BO/$d"; python3 gen.py; sed -i 's/const { face } = paintPerson/const { face, vai } = paintPerson/' tran-hero.ts; python3 ../lo-xo.py $d
  npx esbuild tran-hero.ts --bundle --format=esm --external:three --minify-syntax --alias:clay=./shim/clay.ts --alias:clay/modeling=./shim/modeling.ts --log-level=error --outfile="$R/nguoi/$d.js"
  cp ../../$d/out/web-nhe/*.bin "$R/du-lieu/$d/"
done
