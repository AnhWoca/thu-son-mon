#!/usr/bin/env bash
# Nướng các kiểu tóc chọn thêm. Chạy sau nuong.sh. Dùng: bash nuong-toc.sh [nam] [nu]
set -e; BO="$(dirname "$(realpath "$0")")"; TAM="$(mktemp -d)"; trap 'rm -rf "$TAM"' EXIT
[ $# -gt 0 ] || set -- nam nu
cd "$BO/../nhe"; sed "s/Object.entries(GOAL)/[['Hair',GOAL.Hair]]/" nhe.mjs > nhe-toc.mjs
lam(){ cd "$BO/$1"; TOC=$2 node out-bake.cjs toc "$TAM/$1-$2" >/dev/null; cd "$BO/../nhe"; node nhe-toc.mjs "$TAM/$1-$2" "$TAM/nhe-$1-$2"; cp "$TAM/nhe-$1-$2/Hair.bin" "$BO/ra/du-lieu/$1/Hair-$2.bin"; }
for d in "$@"; do
  cd "$BO/$d"; npx esbuild bake.ts --bundle --platform=node --alias:clay=./shim/clay.ts --alias:clay/modeling=./shim/modeling.ts --log-level=error --outfile=out-bake.cjs
  # kiểu mặc định (nam duoi, nữ nua) đã nằm trong Hair.bin
  p=(); for k in duoi nua xoa bui; do { [ $d$k = namduoi ] || [ $d$k = nunua ]; } && continue; lam $d $k & p+=($!); done; for i in "${p[@]}"; do wait $i; done
done
