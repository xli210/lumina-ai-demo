#!/bin/bash
# Copy head-swap-test images from promo-out into public/head-swap-test/
# Run from the repo root: bash scripts/copy-head-swap-images.sh

SRC="promo-out/headswap-showcase-1220/img"
DST="public/head-swap-test"
mkdir -p "$DST"

copy() { cp "$SRC/$1" "$DST/$2" && echo "  $2"; }

for scene in group hand smallface laugh; do
  echo "== $scene =="
  copy "${scene}_target_crop.jpg"      "${scene}-target.jpg"
  copy "${scene}_reference.jpg"        "${scene}-reference.jpg"
  copy "${scene}_nanopocket_crop.jpg"  "${scene}-nanopocket.jpg"
  copy "${scene}_vidmage_crop.jpg"     "${scene}-vidmage.jpg"
  copy "${scene}_magic-hour_crop.jpg"  "${scene}-magic-hour.jpg"
  copy "${scene}_headswap-app_crop.jpg" "${scene}-headswap-app.jpg"
  if [ "$scene" != "group" ] && [ "$scene" != "laugh" ]; then
    copy "${scene}_vidnoz_crop.jpg"    "${scene}-vidnoz.jpg"
  fi
done

# hair scene uses "longhair" prefix in source files
echo "== hair =="
copy "longhair_target_crop.jpg"      "hair-target.jpg"
copy "longhair_reference.jpg"        "hair-reference.jpg"
copy "longhair_nanopocket_crop.jpg"  "hair-nanopocket.jpg"
copy "longhair_vidmage_crop.jpg"     "hair-vidmage.jpg"
copy "longhair_magic-hour_crop.jpg"  "hair-magic-hour.jpg"
copy "longhair_headswap-app_crop.jpg" "hair-headswap-app.jpg"
copy "longhair_vidnoz_crop.jpg"      "hair-vidnoz.jpg"

echo ""
echo "Done. $(ls "$DST"/*.jpg | wc -l) images in $DST/"
