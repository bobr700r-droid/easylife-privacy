#!/bin/zsh
# prevod.sh <vstup.png> <cíl/bez-přípony> [šířky…]  → cíl.webp/.avif (plná šířka) + cíl-<w>.webp/.avif
set -e
src=$1; dst=$2; shift 2
if (( $# )); then widths=($@); else widths=(480 640 960 1280); fi
tmp=$(mktemp -d)
full=$(magick identify -format %w "$src")
mkdir -p "$(dirname "$dst")"
cwebp -quiet -q 82 -m 6 "$src" -o "$dst.webp"
avifenc -q 60 -s 4 -j all "$src" "$dst.avif" >/dev/null
for w in $widths; do
  (( w < full )) || continue
  magick "$src" -filter Lanczos -resize ${w}x "$tmp/$w.png"
  cwebp -quiet -q 80 -m 6 "$tmp/$w.png" -o "$dst-$w.webp"
  avifenc -q 58 -s 4 -j all "$tmp/$w.png" "$dst-$w.avif" >/dev/null
done
rm -rf "$tmp"
