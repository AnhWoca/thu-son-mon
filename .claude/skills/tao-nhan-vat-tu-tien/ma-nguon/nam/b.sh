set -e
A="--bundle --alias:clay=./shim/clay.ts --alias:clay/modeling=./shim/modeling.ts --log-level=error"
npx esbuild bake.ts $A --platform=node --outfile=out/bake.js
npx esbuild studio.ts $A --outfile=out/page.js
