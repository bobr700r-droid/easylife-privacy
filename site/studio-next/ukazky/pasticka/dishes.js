/* PASTIČKA – vlastní kresba jídel a surovin (SVG generované v prohlížeči, žádné fotky). Ukázka EasyForLife. */
(function (W) {
  'use strict';
  var TAU = Math.PI * 2;
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function f(n) { return Math.round(n * 10) / 10; }
  // hladká křivka přes body (Catmull-Rom → Bézier)
  function smooth(p, closed) {
    var n = p.length, d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]), last = closed ? n : n - 1;
    function g(i) { return closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; }
    for (var i = 0; i < last; i++) {
      var a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
      d += 'C' + f(b[0] + (c[0] - a[0]) / 6) + ' ' + f(b[1] + (c[1] - a[1]) / 6) + ' ' + f(c[0] - (e[0] - b[0]) / 6) + ' ' + f(c[1] - (e[1] - b[1]) / 6) + ' ' + f(c[0]) + ' ' + f(c[1]);
    }
    return d + (closed ? 'Z' : '');
  }
  function blob(cx, cy, r, amp, n, R) {
    var p = [], ph = R() * TAU;
    for (var i = 0; i < n; i++) { var a = i / n * TAU, k = 1 + amp * (Math.sin(a * 3 + ph) * .5 + (R() - .5)); p.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
    return smooth(p, true);
  }
  function inDisc(R, r) { var a = R() * TAU, q = Math.sqrt(R()) * r; return [Math.cos(a) * q, Math.sin(a) * q]; }

  function defs(p) {
    return '<defs>' +
      '<radialGradient id="' + p + 'wood" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#F5D29B"/><stop offset=".62" stop-color="#E6B074"/><stop offset="1" stop-color="#CB8F52"/></radialGradient>' +
      '<radialGradient id="' + p + 'plate" cx=".45" cy=".4" r=".62"><stop offset="0" stop-color="#fff"/><stop offset=".78" stop-color="#F5F2EC"/><stop offset="1" stop-color="#D9D2C6"/></radialGradient>' +
      '<radialGradient id="' + p + 'well" r=".55"><stop offset="0" stop-color="#F8F5EF"/><stop offset=".85" stop-color="#ECE7DE"/><stop offset="1" stop-color="#D3CBBE"/></radialGradient>' +
      '<radialGradient id="' + p + 'sauce" cx=".45" cy=".42" r=".6"><stop offset="0" stop-color="#F05E3D"/><stop offset="1" stop-color="#B02818"/></radialGradient>' +
      '<radialGradient id="' + p + 'crust" r=".5"><stop offset=".78" stop-color="#F8D597"/><stop offset=".9" stop-color="#E8A95E"/><stop offset="1" stop-color="#C27838"/></radialGradient>' +
      '<radialGradient id="' + p + 'mozz" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#FBF5E8"/><stop offset="1" stop-color="#E8D8B8"/></radialGradient>' +
      '<linearGradient id="' + p + 'leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ACB6C"/><stop offset=".55" stop-color="#2F8E3A"/><stop offset="1" stop-color="#1A5E27"/></linearGradient>' +
      '<linearGradient id="' + p + 'mint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A8EE8E"/><stop offset="1" stop-color="#3B9F48"/></linearGradient>' +
      '<radialGradient id="' + p + 'stone" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#62748B"/><stop offset=".8" stop-color="#3B4859"/><stop offset="1" stop-color="#252F3C"/></radialGradient>' +
      '<radialGradient id="' + p + 'ris" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#FBF1CF"/><stop offset="1" stop-color="#DCC085"/></radialGradient>' +
      '<linearGradient id="' + p + 'shroom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C07D43"/><stop offset="1" stop-color="#7E4520"/></linearGradient>' +
      '<radialGradient id="' + p + 'cheese" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FADB7A"/><stop offset=".72" stop-color="#EFB444"/><stop offset="1" stop-color="#CE7F27"/></radialGradient>' +
      '<linearGradient id="' + p + 'enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A82D6"/><stop offset="1" stop-color="#1D4690"/></linearGradient>' +
      '<radialGradient id="' + p + 'cocoa" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#94603C"/><stop offset="1" stop-color="#5A321C"/></radialGradient>' +
      '<radialGradient id="' + p + 'cup" r=".5"><stop offset=".8" stop-color="#fff"/><stop offset=".93" stop-color="#EDE8E0"/><stop offset="1" stop-color="#CBC2B4"/></radialGradient>' +
      '<linearGradient id="' + p + 'guan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F29A8B"/><stop offset="1" stop-color="#B9443A"/></linearGradient>' +
      '<radialGradient id="' + p + 'tom" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#FF8A66"/><stop offset=".55" stop-color="#E8361F"/><stop offset="1" stop-color="#A81A10"/></radialGradient>' +
      '<radialGradient id="' + p + 'yolk" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#FFD25A"/><stop offset="1" stop-color="#F08A12"/></radialGradient>' +
      '<linearGradient id="' + p + 'chil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6A4A"/><stop offset="1" stop-color="#B3170E"/></linearGradient>' +
      '<linearGradient id="' + p + 'steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6F8"/><stop offset=".5" stop-color="#B8C0C8"/><stop offset="1" stop-color="#E9EDF0"/></linearGradient>' +
      '<filter id="' + p + 'sh" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0" stdDeviation="4.5" flood-color="#3a1d05" flood-opacity=".45"/></filter>' +
      '<filter id="' + p + 'sh2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="1.3" flood-color="#2a1404" flood-opacity=".5"/></filter>' +
      '</defs>';
  }

  function leaf(p, x, y, len, ang, grad) {
    var l = len;
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(ang) + ')" filter="url(#' + p + 'sh2)">' +
      '<path d="M0 0C' + f(l * .25) + ' ' + f(-l * .36) + ' ' + f(l * .72) + ' ' + f(-l * .34) + ' ' + f(l) + ' 0C' + f(l * .72) + ' ' + f(l * .3) + ' ' + f(l * .25) + ' ' + f(l * .33) + ' 0 0Z" fill="url(#' + p + (grad || 'leaf') + ')"/>' +
      '<path d="M' + f(l * .04) + ' 0Q' + f(l * .5) + ' ' + f(-l * .05) + ' ' + f(l * .94) + ' 0" stroke="#D9F5C8" stroke-opacity=".55" stroke-width="' + f(Math.max(.6, l * .035)) + '" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + f(l * .3) + ' -1L' + f(l * .42) + ' ' + f(-l * .2) + 'M' + f(l * .55) + ' -1L' + f(l * .66) + ' ' + f(-l * .19) + 'M' + f(l * .3) + ' 1L' + f(l * .42) + ' ' + f(l * .19) + 'M' + f(l * .55) + ' 1L' + f(l * .66) + ' ' + f(l * .18) + '" stroke="#D9F5C8" stroke-opacity=".3" stroke-width="' + f(Math.max(.4, l * .02)) + '" fill="none"/>' +
      '<path d="M' + f(l * .2) + ' ' + f(-l * .17) + 'C' + f(l * .4) + ' ' + f(-l * .27) + ' ' + f(l * .6) + ' ' + f(-l * .26) + ' ' + f(l * .8) + ' ' + f(-l * .13) + '" stroke="#fff" stroke-opacity=".35" stroke-width="' + f(Math.max(.5, l * .03)) + '" fill="none" stroke-linecap="round"/></g>';
  }

  // ---------- jídla (souřadnice −100…100, pohled shora) ----------
  function carbonara(p, s) {
    var R = rng(s), o = '<circle r="98" fill="url(#' + p + 'plate)" filter="url(#' + p + 'sh)"/><circle r="96.5" fill="none" stroke="#fff" stroke-width="1.6"/><circle r="72" fill="url(#' + p + 'well)"/><circle r="72" fill="none" stroke="#C9C0B1" stroke-opacity=".55" stroke-width="1.2"/>';
    o += '<circle r="57" fill="#B58426" opacity=".28" filter="url(#' + p + 'sh)"/>';
    var st = '';
    for (var i = 0; i < 56; i++) {
      var cx = (R() - .5) * 14, cy = (R() - .5) * 14, r0 = 5 + R() * 48, a0 = R() * TAU, sw = 2 + R() * 3.4, ph = R() * TAU, pts = [];
      for (var t = 0; t <= sw; t += .2) { var r = Math.min(58, r0 + Math.sin(t * 2.3 + ph) * 4 + t * 1.3); pts.push([cx + Math.cos(a0 + t) * r, cy + Math.sin(a0 + t) * r]); }
      var d = smooth(pts, false);
      st += '<path d="' + d + '" stroke="#C08528" stroke-width="5.8"/><path d="' + d + '" stroke="#F5D47C" stroke-width="4.1"/><path d="' + d + '" stroke="#FFF5CF" stroke-width="1.1" stroke-opacity=".85" transform="translate(-.7 -.7)"/>';
    }
    o += '<g fill="none" stroke-linecap="round">' + st + '</g><circle r="38" fill="#FFE7A0" opacity=".22"/>';
    for (i = 0; i < 11; i++) {
      var q = inDisc(R, 46), w = 9 + R() * 5, h = 6 + R() * 3;
      o += '<g transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ') rotate(' + f(R() * 180) + ')" filter="url(#' + p + 'sh2)"><rect x="' + f(-w / 2) + '" y="' + f(-h / 2) + '" width="' + f(w) + '" height="' + f(h) + '" rx="2.3" fill="url(#' + p + 'guan)"/><rect x="' + f(-w / 2 + .5) + '" y="' + f(h / 2 - 2.6) + '" width="' + f(w - 1) + '" height="2.1" rx="1" fill="#FFF1E4"/><rect x="' + f(-w / 2 + 1.5) + '" y="' + f(-h / 2 + 1) + '" width="' + f(w * .45) + '" height="1.2" rx=".6" fill="#fff" opacity=".45"/></g>';
    }
    for (i = 0; i < 70; i++) { q = inDisc(R, 54); o += '<ellipse cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" rx="' + f(.9 + R() * 1.5) + '" ry="' + f(.6 + R() * .8) + '" fill="#FFFCF2"/>'; }
    for (i = 0; i < 80; i++) { q = inDisc(R, 60); o += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(.45 + R() * .8) + '" fill="#2A1A10" opacity="' + f(.55 + R() * .4) + '"/>'; }
    return o + leaf(p, -20, -44, 16, 200, 'leaf');
  }

  function basilico(p, s) {
    var R = rng(s), o = '<circle r="98" fill="url(#' + p + 'crust)" filter="url(#' + p + 'sh)"/>', i, a, r;
    for (i = 0; i < 26; i++) { a = R() * TAU; r = 85 + R() * 10; o += '<ellipse cx="' + f(Math.cos(a) * r) + '" cy="' + f(Math.sin(a) * r) + '" rx="' + f(1.6 + R() * 3.6) + '" ry="' + f(1.2 + R() * 2.2) + '" fill="#5E2B12" opacity="' + f(.35 + R() * .4) + '"/>'; }
    for (i = 0; i < 18; i++) { a = R() * TAU; r = 86 + R() * 8; o += '<ellipse cx="' + f(Math.cos(a) * r) + '" cy="' + f(Math.sin(a) * r) + '" rx="' + f(2 + R() * 3) + '" ry="1.2" fill="#FFF0CC" opacity=".55"/>'; }
    o += '<path d="' + blob(0, 0, 79, .05, 20, R) + '" fill="url(#' + p + 'sauce)"/>';
    for (i = 0; i < 40; i++) { var q = inDisc(R, 74); o += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(.8 + R() * 2.4) + '" fill="#8E1D10" opacity="' + f(.2 + R() * .3) + '"/>'; }
    var spots = [[0, 0]]; for (i = 0; i < 6; i++) { a = i / 6 * TAU + .3; spots.push([Math.cos(a) * 47, Math.sin(a) * 47]); }
    spots.forEach(function (c) {
      o += '<g filter="url(#' + p + 'sh2)"><path d="' + blob(c[0], c[1], 15 + R() * 6, .3, 9, R) + '" fill="url(#' + p + 'mozz)"/></g>';
      for (var j = 0; j < 3; j++) o += '<circle cx="' + f(c[0] + (R() - .5) * 16) + '" cy="' + f(c[1] + (R() - .5) * 16) + '" r="' + f(1 + R() * 2) + '" fill="#E0A04E" opacity=".5"/>';
    });
    [[-20, -24, 210], [26, -8, 340], [-6, 24, 120], [34, 36, 40], [-46, 10, 160], [8, -56, 280]].forEach(function (L, k) { o += leaf(p, L[0], L[1], 22 + (k % 3) * 4, L[2]); });
    for (i = 0; i < 10; i++) { q = inDisc(R, 70); o += '<ellipse cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" rx="' + f(2 + R() * 3) + '" ry="1.1" fill="#fff" opacity=".45"/>'; }
    for (i = 0; i < 4; i++) { a = i / 4 * Math.PI + .2; o += '<path d="M' + f(Math.cos(a) * 96) + ' ' + f(Math.sin(a) * 96) + 'L' + f(-Math.cos(a) * 96) + ' ' + f(-Math.sin(a) * 96) + '" stroke="#6E2A0E" stroke-opacity=".16" stroke-width="1.1"/>'; }
    return o;
  }

  function funghi(p, s) {
    var R = rng(s), o = '<circle r="98" fill="url(#' + p + 'stone)" filter="url(#' + p + 'sh)"/><circle r="96" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2"/><circle r="84" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1.5"/>', i, q;
    o += '<path d="' + blob(0, 0, 66, .07, 16, R) + '" fill="url(#' + p + 'ris)" filter="url(#' + p + 'sh)"/>';
    for (i = 0; i < 280; i++) { q = inDisc(R, 61); o += '<ellipse cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" rx="2.9" ry="1.35" transform="rotate(' + Math.round(R() * 180) + ' ' + f(q[0]) + ' ' + f(q[1]) + ')" fill="#FFF7DE" stroke="#CDAE68" stroke-width=".45"/>'; }
    for (i = 0; i < 7; i++) {
      q = i ? [Math.cos(i * 1.05) * 36, Math.sin(i * 1.05) * 36] : [0, 0];
      var sc = .95 + R() * .45;
      o += '<g transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ') rotate(' + Math.round(R() * 360) + ') scale(' + f(sc) + ')" filter="url(#' + p + 'sh2)">' +
        '<path d="M-13-2C-13-16 13-16 13-2C9 0 5 0 4 0L5 12C5 16-5 16-5 12L-4 0C-5 0-9 0-13-2Z" fill="url(#' + p + 'shroom)"/>' +
        '<path d="M-10-2.5C-10-12 10-12 10-2.5C7-1 4-1 3-1L3.6 11C3.6 13.4-3.6 13.4-3.6 11L-3-1C-4-1-7-1-10-2.5Z" fill="#F3DAAA"/>' +
        '<path d="M-8-6C-5-10 4-10 7-7" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>';
    }
    for (i = 0; i < 70; i++) { q = inDisc(R, 64); o += '<ellipse cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" rx="' + f(.8 + R() * 1.3) + '" ry="' + f(.5 + R() * .7) + '" fill="' + (R() > .5 ? '#2F8A3A' : '#5CB25C') + '"/>'; }
    for (i = 0; i < 6; i++) { q = inDisc(R, 50); o += '<path d="M' + f(q[0]) + ' ' + f(q[1]) + 'q6 -4 12 -1q-5 3 -12 1Z" fill="#FFF6D6" stroke="#DCC58D" stroke-width=".5" transform="rotate(' + Math.round(R() * 360) + ' ' + f(q[0]) + ' ' + f(q[1]) + ')"/>'; }
    return o;
  }

  function lasagne(p, s) {
    var R = rng(s), o = '<rect x="-94" y="-78" width="188" height="156" rx="28" fill="url(#' + p + 'enamel)" filter="url(#' + p + 'sh)"/><rect x="-93" y="-77" width="186" height="154" rx="27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>' +
      '<rect x="-84" y="-68" width="168" height="136" rx="20" fill="#F6F3EC"/><rect x="-77" y="-61" width="154" height="122" rx="15" fill="#BF3523"/>', i, q;
    o += '<rect x="-73" y="-57" width="146" height="114" rx="17" fill="url(#' + p + 'cheese)"/>';
    for (i = 0; i < 9; i++) { var x = -70 + R() * 140, y = R() > .5 ? -57 + R() * 6 : 51 + R() * 6; o += '<path d="' + blob(x, y, 4 + R() * 5, .3, 7, R) + '" fill="#C93A24"/>'; }
    for (i = 0; i < 46; i++) { var x2 = -66 + R() * 132, y2 = -50 + R() * 100, rr = 1.5 + R() * 5.5; o += '<circle cx="' + f(x2) + '" cy="' + f(y2) + '" r="' + f(rr) + '" fill="#B5611D" opacity="' + f(.25 + R() * .45) + '"/><circle cx="' + f(x2 - rr * .3) + '" cy="' + f(y2 - rr * .3) + '" r="' + f(rr * .35) + '" fill="#FFF0B3" opacity=".55"/>'; }
    o += '<rect x="-73" y="-57" width="146" height="114" rx="17" fill="none" stroke="#8C2A12" stroke-opacity=".25" stroke-width="2"/>';
    o += leaf(p, -18, -6, 26, 200) + leaf(p, 4, 4, 24, 320) + leaf(p, -2, 16, 20, 90);
    for (i = 0; i < 30; i++) { q = [-60 + R() * 120, -45 + R() * 90]; o += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(.4 + R() * .7) + '" fill="#2A1A10" opacity=".7"/>'; }
    return o;
  }

  function tiramisu(p, s) {
    var R = rng(s), o = '<circle r="98" fill="url(#' + p + 'plate)" filter="url(#' + p + 'sh)"/><circle r="96.5" fill="none" stroke="#fff" stroke-width="1.6"/><circle r="84" fill="none" stroke="#D8D0C2" stroke-opacity=".6" stroke-width="1"/>', i, q;
    o += '<g transform="translate(-6 -6)"><circle r="68" fill="url(#' + p + 'cup)" filter="url(#' + p + 'sh)"/><circle r="58" fill="#FFF3DC"/><circle r="56" fill="url(#' + p + 'cocoa)"/>';
    for (i = 0; i < 320; i++) { q = inDisc(R, 55); o += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(.35 + R() * .9) + '" fill="' + (R() > .5 ? '#B07A52' : '#3F2210') + '" opacity="' + f(.35 + R() * .4) + '"/>'; }
    o += '<circle r="56" fill="none" stroke="#3E200E" stroke-opacity=".35" stroke-width="2"/>';
    o += leaf(p, 8, -14, 18, 300, 'mint') + leaf(p, 8, -14, 15, 20, 'mint') + leaf(p, 8, -14, 12, 150, 'mint') + '</g>';
    [[62, 52, 30], [74, 30, 110], [50, 70, 70]].forEach(function (b) {
      o += '<g transform="translate(' + b[0] + ' ' + b[1] + ') rotate(' + b[2] + ')" filter="url(#' + p + 'sh2)"><ellipse rx="6.5" ry="4.6" fill="#5B2E15"/><path d="M-5 0C-2 -1.6 2 1.6 5 0" stroke="#24110A" stroke-width="1.2" fill="none"/><ellipse cx="-2" cy="-2" rx="2.4" ry="1" fill="#fff" opacity=".25"/></g>';
    });
    o += '<g transform="translate(-66 58) rotate(-40)" filter="url(#' + p + 'sh2)"><ellipse cx="0" cy="0" rx="9" ry="12" fill="url(#' + p + 'steel)"/><rect x="-2.4" y="10" width="4.8" height="34" rx="2.4" fill="url(#' + p + 'steel)"/><ellipse cx="-2.5" cy="-3" rx="3" ry="5" fill="#fff" opacity=".6"/></g>';
    return o;
  }

  var DRAW = { carbonara: carbonara, basilico: basilico, funghi: funghi, lasagne: lasagne, tiramisu: tiramisu };

  // ---------- suroviny, které poletují kolem (−50…50) ----------
  var ING = {
    tomato: function (p) { return '<circle r="34" fill="url(#' + p + 'tom)"/><ellipse cx="-12" cy="-14" rx="9" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 -12 -14)"/><path d="M0-34l5-9 2 9 9-3-6 8 9 4-10 1 2 9-7-6-6 7 1-9-10 0 8-5-6-7 9 2z" fill="#3A9A3F" stroke="#1E6B26" stroke-width="1"/>'; },
    basil: function (p) { return leaf(p, -44, 14, 88, -18); },
    mint: function (p) { return leaf(p, -36, 10, 66, -30, 'mint') + leaf(p, -36, 10, 60, 18, 'mint'); },
    mozz: function (p) { return '<circle r="32" fill="url(#' + p + 'mozz)"/><path d="M-20 10C-10 22 12 22 22 8" stroke="#E2D2AE" stroke-width="2" fill="none" opacity=".7"/><ellipse cx="-11" cy="-13" rx="9" ry="5" fill="#fff" transform="rotate(-30 -11 -13)"/>'; },
    mushroom: function (p) { return '<path d="M-12 2C-14 18-10 34 0 36C10 34 14 18 12 2Z" fill="#F4E6C8" stroke="#D8C39A" stroke-width="1.2"/><path d="M-40 6C-40-26 40-26 40 6C26 12-26 12-40 6Z" fill="url(#' + p + 'shroom)"/><path d="M-28-8C-20-20 10-24 24-12" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-36 7C-20 11 20 11 36 7" stroke="#F1D8A6" stroke-width="3" fill="none"/>'; },
    chilli: function (p) { return '<path d="M-30-22C-14-26 4-20 14-6C24 8 30 24 36 34C22 30 6 20-6 6C-16-4-24-12-30-22Z" fill="url(#' + p + 'chil)"/><path d="M-20-18C-8-18 4-12 12-2" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-30-22C-34-26-36-32-32-38M-30-22C-38-22-42-18-40-12" stroke="#2F8A3A" stroke-width="5" stroke-linecap="round" fill="none"/>'; },
    garlic: function () { return '<path d="M0-34C6-26 8-20 14-16C30-8 34 10 26 24C18 34-18 34-26 24C-34 10-30-8-14-16C-8-20-6-26 0-34Z" fill="#FBF6EC" stroke="#D8CDB8" stroke-width="1.5"/><path d="M0-30C-4-14-6 10-4 32M0-30C6-14 10 10 8 32M-14-16C-22 0-20 20-14 30M14-16C24 0 22 20 16 30" stroke="#D6C7AE" stroke-width="1.4" fill="none"/><path d="M-10-8C-16 2-16 14-12 22" stroke="#C79BD0" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-6 33l-3 6M0 34v7M6 33l3 6" stroke="#CDBE9F" stroke-width="1.6" stroke-linecap="round"/>'; },
    coffee: function () { return '<ellipse rx="22" ry="30" fill="#5B2E15" transform="rotate(20)"/><path d="M-6-26C6-10-6 8 6 26" stroke="#23100A" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(20)"/><ellipse cx="-9" cy="-12" rx="5" ry="10" fill="#fff" opacity=".18" transform="rotate(20)"/>'; },
    egg: function (p) { return '<path d="' + 'M-36 4C-38-18-20-34 0-34C22-34 38-16 36 6C34 26 18 36 0 36C-20 36-34 24-36 4Z' + '" fill="#FFFDF6" stroke="#EDE3CF" stroke-width="1.5"/><circle cx="2" cy="2" r="17" fill="url(#' + p + 'yolk)"/><ellipse cx="-4" cy="-4" rx="6" ry="4" fill="#fff" opacity=".6"/>'; },
    cheese: function () { return '<path d="M-38 18L-26-22 34-8 30 26Z" fill="#F7DC8E" stroke="#D9B45A" stroke-width="2" stroke-linejoin="round"/><path d="M-38 18L30 26 34-8" fill="none" stroke="#C99A3C" stroke-width="5" stroke-linejoin="round" opacity=".7"/><circle cx="-8" cy="2" r="2" fill="#E8C46C"/><circle cx="8" cy="-6" r="1.5" fill="#E8C46C"/><circle cx="12" cy="10" r="2.2" fill="#E8C46C"/><path d="M-24-16L28-5" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>'; },
    pepper: function () { var o = ''; [[-14, -10, 12], [10, -14, 11], [14, 10, 12], [-10, 14, 11], [0, 0, 12]].forEach(function (c) { o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#2B1C14"/><path d="M' + (c[0] - 6) + ' ' + c[1] + 'q6 -5 12 0" stroke="#4E3A2E" stroke-width="2" fill="none"/><circle cx="' + (c[0] - 4) + '" cy="' + (c[1] - 4) + '" r="3" fill="#fff" opacity=".3"/>'; }); return o; },
    biscuit: function () { var o = '<rect x="-44" y="-14" width="88" height="28" rx="14" fill="#F2C47A" transform="rotate(-20)"/><rect x="-40" y="-10" width="80" height="12" rx="6" fill="#FADFA6" transform="rotate(-20)"/>'; for (var i = 0; i < 14; i++) o += '<circle cx="' + (-34 + i * 5) + '" cy="' + (i % 2 ? -2 : 4) + '" r="1.6" fill="#fff" transform="rotate(-20)"/>'; return o; }
  };

  function dishSVG(id, prefix, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="-104 -104 208 208" aria-hidden="true">' + defs(prefix) + DRAW[id](prefix, id.length * 97) + '</svg>';
  }
  function ingSVG(type, prefix) { return '<svg viewBox="-52 -52 104 104" aria-hidden="true">' + defs(prefix) + ING[type](prefix) + '</svg>'; }

  function boardSVG(ids, prefix) {
    var R = rng(11), p = prefix, o = '<svg viewBox="-500 -500 1000 1000" aria-hidden="true">' + defs(p) + '<circle r="494" fill="url(#' + p + 'wood)"/>', i;
    for (i = 0; i < 17; i++) o += '<path d="' + blob((R() - .5) * 18, (R() - .5) * 18, 30 + i * 27 + R() * 10, .03, 26, R) + '" fill="none" stroke="#B8773B" stroke-opacity="' + f(.1 + R() * .14) + '" stroke-width="' + f(1 + R() * 2.4) + '"/>';
    for (i = 0; i < 30; i++) { var a = R() * TAU, r = 60 + R() * 400, l = 14 + R() * 40, b = R() * TAU; o += '<path d="M' + f(Math.cos(a) * r) + ' ' + f(Math.sin(a) * r) + 'l' + f(Math.cos(b) * l) + ' ' + f(Math.sin(b) * l) + '" stroke="#FFF3DC" stroke-opacity=".28" stroke-width="1.2"/>'; }
    o += '<circle r="489" fill="none" stroke="#9C5E28" stroke-opacity=".55" stroke-width="9"/><circle r="478" fill="none" stroke="#FFE6BA" stroke-opacity=".55" stroke-width="3"/>';
    for (i = 0; i < 140; i++) { a = R() * TAU; r = 150 + R() * 320; o += '<circle cx="' + f(Math.cos(a) * r) + '" cy="' + f(Math.sin(a) * r) + '" r="' + f(.8 + R() * 2.4) + '" fill="#fff" opacity="' + f(.25 + R() * .4) + '"/>'; }
    // drobnosti mezi talíři
    ids.forEach(function (id, k) {
      var ang = (k + .5) * 360 / ids.length;
      o += '<g transform="rotate(' + ang + ') translate(0 -400)">' + leaf(p, -10, 0, 34, -60 + k * 37) + '<g transform="translate(22 30) scale(.3)">' + ING[k % 2 ? 'tomato' : 'garlic'](p) + '</g></g>';
    });
    ids.forEach(function (id, k) { o += '<g class="dish" data-k="' + k + '" transform="rotate(' + (k * 360 / ids.length) + ') translate(0 -330) scale(1.42)">' + DRAW[id](p, id.length * 97) + '</g>'; });
    return o + '</svg>';
  }

  W.PASTICKA_ART = { board: boardSVG, dish: dishSVG, ing: ingSVG, types: Object.keys(ING) };
})(window);
