#!/bin/sh
# Rebuild the 3D bundles after editing any assets/*.js 3D source module.
# Pages load assets/build/*.bundle.js (classic scripts) so the 3D also works when a page is opened straight from disk.
# Needs Node.js. Uses esbuild via npx (downloads it on first run).
set -e
cd "$(dirname "$0")"
for e in garment-3d bag-tee-3d premium-scene; do
  npx --yes esbuild@0.24.2 "assets/$e.js" --bundle --format=iife --minify --target=es2019 --legal-comments=none --outfile="assets/build/$e.bundle.js"
done
echo "3D bundles rebuilt."
