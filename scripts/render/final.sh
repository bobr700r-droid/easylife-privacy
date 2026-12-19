#!/bin/zsh
# Finální rendery a převod do webů. final.sh [scény…]  (bez argumentu všechny)
# Čeká, dokud Blender používá jiné sezení (renderuje se vždy jen jedna úloha).
set -e
H=${0:A:h}; cd $H
OUT=${OUT_DIR:-$HOME/build.noindex/efl-render}; mkdir -p $OUT
IMG=$H/../../site/studio-next/img/foto
LO="$HOME/EasyLife aplikace/LukasOchrana-web/site/img"
SVC=(webdesign aplikace animace 3d data automatizace)
ALL=(hero og_home ${SVC/#/svc_} row-fakturant row-plakatnik row-komander lo_weby lo_dily)
scenes=(${@:-$ALL})
B=/Applications/Blender.app/Contents/MacOS/Blender
[[ -n $NORENDER ]] || for s in $scenes; do
  while pgrep -q Blender; do sleep 10; done
  if [[ $s == hero ]]; then export RES=1600x1376; else unset RES; fi
  OUT_DIR=$OUT $B -b -P kit.py -- $s 192 2>&1 | grep -E "Error|Traceback|Saved" | tail -2
done
og() { magick "$1" -resize 1200x630^ -gravity center -extent 1200x630 -quality 84 "$2"; }
for s in $scenes; do
  case $s in
    hero) ./prevod.sh $OUT/hero.png $IMG/hero-stul ;;
    og_home) magick $OUT/og-home.png -quality 86 $IMG/og-home.jpg; cp $IMG/og-home.jpg $IMG/og-appky.jpg ;;
    svc_*) n=${s#svc_}; ./prevod.sh $OUT/svc-$n.png $IMG/svc-$n; og $OUT/svc-$n.png $IMG/og-$n.jpg ;;
    row-*) ./prevod.sh $OUT/$s.png $IMG/$s; if [[ $s == row-fakturant ]]; then og $OUT/$s.png $IMG/og-ukazky.jpg; fi ;;
    lo_weby|lo_dily) n=lo-${s#lo_}
      ./prevod.sh $OUT/$n.png "$LO/$n" 800
      mv "$LO/$n.webp" "$LO/$n-1400.webp"; mv "$LO/$n.avif" "$LO/$n-1400.avif" ;;
  esac
done
echo HOTOVO
