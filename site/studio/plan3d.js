/* EasyForLife – 3D z půdorysu. Vlastní WebGL bez knihoven: zdi s otvory, okna, dveře,
   podlahy, nábytek, stíny (shadow map + kontaktní stíny), den/noc, nadhled/izometrie/průchod. */
(function () {
  'use strict';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TH = .2, GW = 16, GH = 12, PI = Math.PI, AC = '#ef8a17';
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var K = {
    wl: [.8, .64, .46], wd: [.43, .31, .22], wh: [.93, .92, .9], fr: [.9, .88, .84], blk: [.14, .14, .15], met: [.62, .64, .67],
    cer: [.97, .97, .98], fab: [.36, .44, .5], fab2: [.29, .35, .41], fab3: [.43, .51, .57], bl: [.83, .5, .33], pl: [.28, .5, .32],
    pl2: [.38, .62, .36], pot: [.74, .43, .3], wtr: [.62, .8, .9], mir: [.7, .78, .84], cap: [.16, .16, .18], wf: [.25, .27, .3],
    kf: [.5, .58, .52], seam: [.62, .6, .57], box: [.74, .58, .4], dk: [.26, .28, .31], lamp: [1, .9, .72], rug: [.72, .66, .58], gl: [1, 1, 1]
  };
  var FL = { wood: [.76, .55, .36], tile: [.86, .85, .82], carpet: [.55, .6, .66], conc: [.64, .64, .62] };
  var FM = { wood: 1, tile: 2, carpet: 3, conc: 4 };
  var F2 = { wood: 'rgba(214,160,104,.22)', tile: 'rgba(200,212,224,.14)', carpet: 'rgba(130,152,185,.22)', conc: 'rgba(170,170,170,.13)' };
  var PC = [[.86, .33, .27], [.95, .7, .25], [.3, .55, .75], [.4, .68, .45], [.92, .9, .86], [.58, .42, .7], [.95, .5, .3]];

  /* ---------- předvolby: zdi, otvory [x,y,typ,šířka,strana,parapet], místnosti, nábytek [typ,x,y,otočení,š,h,volby], start průchodu ---------- */
  var PS = {
    '1kk': {
      w: [[0, 0, 7, 0], [7, 0, 7, 5.5], [7, 5.5, 0, 5.5], [0, 5.5, 0, 0], [2.2, 0, 2.2, 2.2], [0, 2.2, 2.2, 2.2]],
      o: [[4.6, 0, 'w', 1.8], [7, 3, 'w', 1.4], [1.4, 5.5, 'd', .9], [1.1, 2.2, 'd', .8]],
      r: [[0, 0, 2.2, 2.2, 'tile', 'Koupelna'], [0, 2.2, 2.2, 5.5, 'tile', 'Kuchyň'], [2.2, 0, 7, 5.5, 'wood', 'Pokoj']],
      f: [['shower', .6, .6, 0], ['wc', 1.75, .43, 0], ['basin', .33, 1.65, 3], ['kitchen', .4, 3.85, 3, 2.4], ['bed', 6, 1.1, 0],
        ['night', 4.95, .33, 0], ['wardrobe', 6.6, 4.7, 1, 1.4], ['rug', 4.3, 3.75, 0, 2.2, 1.4], ['sofa', 4.3, 4.95, 2, 2],
        ['ctable', 4.3, 3.8, 0, .9, .5], ['table', 3.5, 1.05, 0, .9, .7], ['plant', 2.6, .45, 0], ['plant', 6.6, 3.8, 0]],
      e: [3.2, 4.3, -35]
    },
    '3kk': {
      w: [[0, 0, 10, 0], [10, 0, 10, 8], [10, 8, 0, 8], [0, 8, 0, 0], [0, 4, 7, 4], [4, 0, 4, 4], [7, 0, 7, 8], [7, 3, 10, 3]],
      o: [[2, 0, 'w', 1.4], [5.5, 0, 'w', 1.2], [0, 7, 'w', 1.4], [3.5, 8, 'g', 2], [10, 1.5, 'w', .8],
        [3.2, 4, 'd', .8, -1], [6.3, 4, 'd', .8, -1], [8.5, 3, 'd', .8], [7, 4.6, 'd', .9], [8.5, 8, 'd', 1]],
      r: [[0, 0, 4, 4, 'carpet', 'Ložnice'], [4, 0, 7, 4, 'wood', 'Pokoj'], [7, 0, 10, 3, 'tile', 'Koupelna'], [7, 3, 10, 8, 'tile', 'Předsíň'], [0, 4, 7, 8, 'wood', 'Obývák']],
      f: [['bed', 2.2, 1.1, 0], ['night', 1.15, .33, 0], ['night', 3.25, .33, 0], ['wardrobe', .4, 2.9, 3, 1.8], ['rug', 2.2, 2.85, 0, 1.8, 1.1, { c: [.62, .5, .42] }],
        ['desk', 5, .4, 0], ['bed', 5.1, 2.5, 3, .9, 2], ['plant', 6.6, .45, 0],
        ['bath', 8.95, .475, 0], ['wc', 9.575, 2.3, 1], ['basin', 7.325, 1.9, 3],
        ['wardrobe', 9.6, 5.2, 1, 1.6], ['plant', 7.5, 7.5, 0],
        ['kitchen', .4, 5.3, 3, 2], ['table', 2.3, 5.6, 1, 1.4, .8], ['sofa', 6.45, 6.3, 1, 2.2], ['rug', 5, 6.3, 0, 1.6, 2], ['ctable', 5, 6.3, 1, .9, .5], ['plant', .5, 7.5, 0]],
      e: [5.2, 7.3, 10]
    },
    dum: {
      w: [[0, 0, 12, 0], [12, 0, 12, 9], [12, 9, 0, 9], [0, 9, 0, 0], [0, 4.5, 8, 4.5], [10, 4.5, 12, 4.5], [4, 0, 4, 4.5], [8, 0, 8, 4.5], [8, 2.5, 12, 2.5], [10, 2.5, 10, 4.5]],
      o: [[2, 0, 'w', 1.6], [6, 0, 'w', 1.6], [10, 0, 'w', 1], [12, 3.5, 'w', .6], [0, 6.8, 'w', 1.8], [12, 7.9, 'w', 1.4], [4.2, 9, 'g', 2.4],
        [3.2, 4.5, 'd', .8, -1], [4.9, 4.5, 'd', .8, -1], [9, 2.5, 'd', .8], [10, 3.6, 'd', .7], [10.6, 9, 'd', 1]],
      r: [[0, 0, 4, 4.5, 'carpet', 'Ložnice'], [4, 0, 8, 4.5, 'wood', 'Dětský pokoj'], [8, 0, 12, 2.5, 'tile', 'Koupelna'], [8, 2.5, 10, 4.5, 'tile', 'Chodba'],
        [10, 2.5, 12, 4.5, 'tile', 'WC'], [0, 4.5, 12, 9, 'wood', 'Obývák s kuchyní']],
      f: [['bed', 2, 1.1, 0], ['night', .95, .33, 0], ['night', 3.05, .33, 0], ['wardrobe', .4, 3.2, 3, 2], ['rug', 2, 2.85, 0, 1.8, 1, { c: [.6, .52, .46] }],
        ['bed', 6.9, 1.2, 1, .9, 2], ['desk', 5, .4, 0], ['rug', 6, 3, 0, 1.6, 1.2, { c: [.86, .6, .34] }], ['cab', 7.65, 3.6, 1, 1, .5, { c: [.4, .62, .74] }],
        ['bath', 8.95, .475, 0], ['shower', 11.45, .55, 0], ['basin', 11, 2.175, 2], ['wc', 11.575, 3.5, 1],
        ['sofa', .55, 6.8, 3, 2.4], ['rug', 2.1, 6.8, 0, 1.8, 2.4], ['ctable', 2.1, 6.8, 1, 1, .55], ['tvcab', 3.7, 6.8, 1],
        ['table', 6.4, 7, 0, 1.8, .9], ['kitchen', 11.6, 6, 1, 2.4], ['island', 9.2, 6, 1], ['plant', .5, 5, 0], ['plant', 11.5, 8.5, 0]],
      e: [10, 8.2, 35]
    },
    obchod: {
      w: [[0, 0, 14, 0], [14, 0, 14, 9], [14, 9, 0, 9], [0, 9, 0, 0], [10, 0, 10, 9], [10, 6, 14, 6]],
      o: [[2.3, 9, 'w', 3, 1, .45], [7.7, 9, 'w', 3, 1, .45], [5, 9, 'g', 1.8], [10, 3.5, 'd', 1, -1], [10, 7.5, 'd', .8, -1], [14, 1.5, 'd', 1.2], [14, 7.5, 'w', 1]],
      r: [[0, 0, 10, 9, 'tile', 'Prodejna'], [10, 0, 14, 6, 'conc', 'Sklad'], [10, 6, 14, 9, 'wood', 'Zázemí']],
      f: [['shelf', 1.6, .33, 0], ['shelf', 4.3, .33, 0], ['shelf', 7, .33, 0], ['shelf', .33, 3.6, 3], ['gondola', 4, 3.4, 0], ['gondola', 4, 5.4, 0],
        ['counter', 8.6, 6, 1], ['plant', .6, 8.3, 0], ['plant', 9.4, 8.4, 0],
        ['shelf', 12, .33, 0, 3.6], ['shelf', 13.675, 4.4, 1], ['boxes', 11.2, 3.6, 0],
        ['table', 12.3, 7.6, 0, 1.2, .7], ['kitchen', 11.2, 6.4, 0, 1.6]],
      e: [7.5, 8.2, 25]
    }
  };

  var DIM = { bed: [1.6, 2], night: [.45, .4], wardrobe: [1.6, .6], sofa: [2.2, .9], table: [1.6, .9], ctable: [1, .55], kitchen: [2.4, .6], bath: [1.7, .75],
    shower: [.9, .9], wc: [.4, .65], basin: [.6, .45], desk: [1.2, .6], cab: [1.2, .45], tvcab: [1.6, .45], island: [1.8, .9], rug: [2, 1.4], plant: [.5, .5],
    shelf: [2.4, .45], gondola: [3, .9], counter: [2, .7], boxes: [1.2, 1] };
  function chair(b, x, z, s) {
    b(x, z, .44, .44, .44, .05, K.wd); b(x, z + s * .2, .44, .05, .49, .42, K.wd);
    for (var i = 0; i < 4; i++) b(x + (i & 1 ? .19 : -.19), z + (i & 2 ? .19 : -.19), .04, .04, 0, .44, K.blk);
  }
  function goods(b, x0, w, z, d, y, hmax, seed) {
    var x = x0 + .04;
    while (x < x0 + w - .12) {
      var r = rnd(seed++), bw = .1 + r * .18, bh = hmax * (.5 + rnd(seed++) * .45);
      if (x + bw > x0 + w - .04) break;
      b(x + bw / 2, z, bw, d * (.6 + rnd(seed++) * .3), y, bh, PC[Math.floor(rnd(seed++) * PC.length)]);
      x += bw + .03;
    }
    return seed;
  }
  function cap(el, e) { try { el.setPointerCapture(e.pointerId); } catch (x) { } }
  function rnd(s) { var x = Math.sin(s * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); }
  var FN = {
    bed: function (b, w, d) {
      b(0, 0, w, d, 0, .3, K.wl); b(0, .04, w - .08, d - .14, .3, .2, K.wh); b(0, d * .19, w - .02, d * .6, .48, .05, K.bl);
      if (w > 1.2) { b(-w / 4, -d / 2 + .3, w / 2 - .16, .34, .5, .1, K.cer); b(w / 4, -d / 2 + .3, w / 2 - .16, .34, .5, .1, K.cer); } else b(0, -d / 2 + .3, w - .22, .34, .5, .1, K.cer);
      b(0, -d / 2 + .04, w + .04, .08, 0, .9, K.wd);
    },
    night: function (b, w, d) { b(0, 0, w, d, 0, .5, K.wl); b(0, d / 2 + .006, w * .5, .012, .36, .02, K.met); b(0, -.03, .04, .04, .5, .16, K.blk); b(0, -.03, .2, .2, .64, .17, K.lamp, 10); },
    wardrobe: function (b, w, d) {
      b(0, 0, w, d, 0, 2.2, K.fr);
      var n = Math.max(2, Math.round(w / .55)), i;
      for (i = 1; i < n; i++) b(-w / 2 + w * i / n, d / 2 + .004, .012, .01, .06, 2.08, K.seam);
      for (i = 0; i < n; i++) b(-w / 2 + w * (i + .5) / n + (i & 1 ? -1 : 1) * (w / n / 2 - .07), d / 2 + .016, .02, .02, .9, .32, K.met);
    },
    sofa: function (b, w, d) {
      b(0, 0, w - .04, d - .04, 0, .1, K.blk); b(0, .08, w - .36, d - .2, .1, .3, K.fab);
      var cw = (w - .36) / 2; b(-cw / 2, .1, cw - .03, d - .28, .4, .1, K.fab3); b(cw / 2, .1, cw - .03, d - .28, .4, .1, K.fab3);
      b(0, -d / 2 + .13, w, .26, .1, .62, K.fab2); b(-w / 2 + .1, 0, .2, d, .1, .5, K.fab2); b(w / 2 - .1, 0, .2, d, .1, .5, K.fab2);
      b(-w / 2 + .5, -d / 2 + .34, .42, .12, .5, .36, K.bl);
    },
    table: function (b, w, d) {
      b(0, 0, w, d, .72, .04, K.wl);
      for (var i = 0; i < 4; i++) b((i & 1 ? 1 : -1) * (w / 2 - .07), (i & 2 ? 1 : -1) * (d / 2 - .07), .06, .06, 0, .72, K.wd);
      var n = Math.max(1, Math.round(w / .7));
      for (i = 0; i < n; i++) { var cx = -w / 2 + w * (i + .5) / n; chair(b, cx, -(d / 2 + .26), -1); chair(b, cx, d / 2 + .26, 1); }
    },
    ctable: function (b, w, d) { b(0, 0, w, d, .36, .05, K.wd); for (var i = 0; i < 4; i++) b((i & 1 ? 1 : -1) * (w / 2 - .06), (i & 2 ? 1 : -1) * (d / 2 - .06), .04, .04, 0, .36, K.blk); b(.15, 0, .22, .16, .41, .05, K.bl); },
    kitchen: function (b, w, d) {
      var col = w >= 2.4, bw = col ? w - .62 : w, bx = col ? -.31 : 0, n = Math.max(1, Math.round(bw / .6)), i;
      b(bx, .03, bw, d - .06, 0, .1, K.blk); b(bx, 0, bw, d, .1, .76, K.kf); b(bx, .01, bw + .02, d + .03, .86, .04, K.wl);
      b(bx - bw * .22, .02, .5, .38, .9, .012, K.met); b(bx + bw * .24, .03, .56, .48, .9, .008, K.blk);
      for (i = 0; i < n; i++) b(bx - bw / 2 + bw * (i + .5) / n, d / 2 + .012, .3, .02, .8, .02, K.met);
      b(bx, -d / 2 + .18, bw, .36, 1.45, .7, K.kf);
      if (col) { b(w / 2 - .31, 0, .6, d, 0, 2.15, K.fr); b(w / 2 - .55, d / 2 + .012, .02, .02, .9, .5, K.met); }
    },
    bath: function (b, w, d) { b(0, 0, w, d, 0, .56, K.cer); b(0, 0, w - .14, d - .14, 0, .566, K.wtr); b(-w / 2 + .1, 0, .05, .16, .56, .12, K.met); },
    shower: function (b, w, d) { b(0, 0, w, d, 0, .06, K.cer); b(0, d / 2 - .01, w, .02, .06, 1.9, K.gl, 5); b(w / 2 - .01, 0, .02, d, .06, 1.9, K.gl, 5); b(-w / 2 + .1, -d / 2 + .04, .03, .03, .9, 1.1, K.met); b(-w / 2 + .2, -d / 2 + .16, .22, .22, 1.98, .03, K.met); },
    wc: function (b, w, d) { b(0, .06, .36, .5, 0, .4, K.cer); b(0, -d / 2 + .09, .4, .18, .3, .46, K.cer); b(0, .07, .38, .46, .4, .03, K.wh); },
    basin: function (b, w, d) { b(0, 0, w, d, .4, .42, K.wl); b(0, .01, w + .02, d + .02, .82, .06, K.cer); b(0, -d / 2 + .01, w * .85, .02, 1.1, .72, K.mir); b(0, -d / 2 + .08, .03, .1, .88, .1, K.met); },
    desk: function (b, w, d) { b(0, 0, w, d, .73, .04, K.wl); b(-w / 2 + .03, 0, .04, d - .04, 0, .73, K.wh); b(w / 2 - .03, 0, .04, d - .04, 0, .73, K.wh); b(0, -d / 2 + .12, .56, .03, .84, .34, K.blk); b(0, -d / 2 + .12, .06, .06, .77, .08, K.blk); chair(b, 0, d / 2 + .28, 1); },
    cab: function (b, w, d, o) { b(0, 0, w, d, 0, .5, o.c || K.wl); b(0, 0, w + .02, d + .02, .5, .03, K.wh); },
    tvcab: function (b, w, d) { b(0, 0, w, d, .12, .38, K.wd); b(-w / 2 + .06, 0, .05, d - .06, 0, .12, K.blk); b(w / 2 - .06, 0, .05, d - .06, 0, .12, K.blk); b(0, -d / 2 + .14, .3, .14, .5, .06, K.blk); b(0, -d / 2 + .14, 1.2, .05, .56, .7, K.blk); },
    island: function (b, w, d) { b(0, 0, w - .04, d - .04, 0, .1, K.blk); b(0, 0, w, d, .1, .8, K.kf); b(0, 0, w + .06, d + .12, .9, .04, K.wl); for (var i = -1; i < 2; i += 2) { b(i * w / 4, d / 2 + .38, .36, .36, .62, .05, K.wd); b(i * w / 4, d / 2 + .38, .05, .05, 0, .62, K.blk); } },
    rug: function (b, w, d, o) { b(0, 0, w, d, .006, .012, o.c || K.rug, 3); },
    plant: function (b) { b(0, 0, .32, .32, 0, .32, K.pot); b(0, 0, .52, .52, .32, .42, K.pl); b(.05, -.03, .36, .36, .7, .32, K.pl2); b(-.04, .04, .2, .2, .98, .22, K.pl); },
    shelf: function (b, w, d) {
      var n = Math.max(2, Math.round(w / 1.2) + 1), i, s = Math.round(w * 13);
      for (i = 0; i < n; i++) b(-w / 2 + .02 + (w - .04) * i / (n - 1), 0, .04, d, 0, 2, K.dk);
      for (i = 0; i < 5; i++) { b(0, 0, w, d, .08 + i * .45, .03, K.met); if (i < 4) s = goods(b, -w / 2, w, .02, d - .1, .11 + i * .45, .34, s); }
    },
    gondola: function (b, w, d) {
      var s = Math.round(w * 7 + d * 3), i;
      b(0, 0, w, .06, 0, 1.5, K.dk); b(0, 0, w, d, 0, .12, K.dk);
      for (i = 0; i < 3; i++) {
        b(0, -d / 4, w, d / 2 - .04, .12 + i * .45, .03, K.met); b(0, d / 4, w, d / 2 - .04, .12 + i * .45, .03, K.met);
        s = goods(b, -w / 2, w, -d / 4, d / 2 - .1, .15 + i * .45, .32, s); s = goods(b, -w / 2, w, d / 4, d / 2 - .1, .15 + i * .45, .32, s);
      }
    },
    counter: function (b, w, d) { b(0, 0, w, d, 0, 1, K.dk); b(0, 0, w + .05, d + .05, 1, .04, K.wl); b(w / 4, .05, .36, .3, 1.04, .1, K.blk); b(w / 4, -.1, .32, .03, 1.14, .22, K.blk); b(-w / 4, 0, .3, .3, 1.04, .02, K.met); },
    boxes: function (b, w, d) { b(0, 0, w, d, 0, .14, K.wl); b(-.28, -.22, .56, .5, .14, .42, K.box); b(.3, -.2, .5, .52, .14, .38, K.box); b(-.25, .25, .6, .44, .14, .4, K.box); b(.28, .26, .5, .42, .14, .46, K.box); b(-.2, -.1, .5, .5, .56, .36, K.box); }
  };

  /* ---------- matice ---------- */
  function persp(f, a, n, r) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; }
  function ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function look(e, c) { var z = nrm(sub(e, c)), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  function mul(a, b) { var o = []; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

  /* ---------- shadery ---------- */
  /* řez stěn: místo zplacatění geometrie (dřív splývala okna a dveře do jedné roviny a blikala) se stěna nad výškou řezu zahodí
     a vnitřek řezu se vybarví jako plný průřez (rub plochy = barva průřezu) */
  var GROW = 'uniform vec4 uCut;uniform vec3 uCutP;attribute vec2 aW;varying float vCt;vec3 gr(vec3 p,float k){if(k==1.||k==3.)p.y*=uG.x;else if(k==2.||k==4.)p.y*=uG.y;else if(k==5.)p.y*=uG.z;' +
    'vCt=99.;if((k==1.||k==5.)&&uCutP.y>0.){float c=smoothstep(.12,.5,dot(aW-uCut.xy,uCut.zw)/uCutP.x)*uCutP.y;if(c>.001)vCt=mix(uCutP.z+.05,1.02,c);}return p;}';
  var VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;attribute vec2 aK;uniform mat4 uM;uniform mat4 uL;uniform vec3 uG;' +
    'varying vec3 vN;varying vec3 vC;varying vec3 vW;varying vec4 vS;varying vec2 vK;' + GROW +
    'void main(){vec3 p=gr(aP,floor(aK.y+.5));vN=aN;vC=aC;vW=p;vK=aK;vS=uL*vec4(p+aN*.035,1.);gl_Position=uM*vec4(p,1.);}';
  var SVS = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;attribute vec2 aK;uniform mat4 uL;uniform vec3 uG;' + GROW +
    'varying float vY;void main(){vec3 p=gr(aP,floor(aK.y+.5));vY=p.y;gl_Position=uL*vec4(p,1.);}';
  var SFS = 'precision highp float;varying float vCt;varying float vY;void main(){if(vY>vCt)discard;vec4 e=fract(vec4(1.,255.,65025.,16581375.)*gl_FragCoord.z);e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}';
  var FS = 'varying float vCt;uniform vec3 uE;uniform sampler2D uSh;uniform float uSz;uniform float uShOn;uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uSky;uniform vec3 uGnd;' +
    'uniform vec3 uWall;uniform vec3 uGc;uniform float uN;uniform vec4 uLR[6];uniform vec3 uLP[6];uniform vec2 uO;uniform float uRad;uniform vec3 uG;' +
    'varying vec3 vN;varying vec3 vC;varying vec3 vW;varying vec4 vS;varying vec2 vK;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}' +
    'float up(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}' +
    'float sh(){if(uShOn<.5)return 1.;vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float r=0.;' +
    'for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=step(s.z-.0009,up(texture2D(uSh,s.xy+vec2(float(i),float(j))*1.3/uSz)));return r/9.;}' +
    'void main(){if(vW.y>vCt)discard;float m=floor(vK.x+.5),k=floor(vK.y+.5);vec2 w=vW.xz;vec3 c=vC;vec3 n=normalize(vN);' +
    'if(vCt<50.&&m!=5.&&dot(n,uE-vW)<0.){gl_FragColor=vec4(mix(vec3(.2,.2,.22),vec3(.11,.12,.16),uN),1.);return;}' +
    'if(m==7.){vec2 q=abs(vC.xy);float d=length(max(q-.45,0.))/.55;gl_FragColor=vec4(0.,0.,0.,vC.z*(1.-smoothstep(0.,1.,d))*(k>3.5?uG.y:uG.x));return;}' +
    'if(m==8.){float u=clamp(vC.x,0.,1.);gl_FragColor=vec4(0.,0.,0.,vC.z*(1.-u)*(1.-u)*uG.x);return;}' +
    'if(m==1.){float r=floor(w.y/.2),o=h(vec2(r,7.))*3.,x=w.x+o,pl=floor(x/1.3);c*=.8+.32*h(vec2(r,pl));c*=.9+.18*ns(vec2(x*2.,w.y*60.));' +
    'float e=abs(fract(w.y/.2)-.5)*2.,e2=abs(fract(x/1.3)-.5)*2.;c*=mix(1.,.7,smoothstep(.88,1.,e))*mix(1.,.78,smoothstep(.985,1.,e2));}' +
    'else if(m==2.){vec2 g=w/.6,f=abs(fract(g)-.5)*2.;float e=max(f.x,f.y);c*=.94+.1*h(floor(g));c*=mix(1.,.78,smoothstep(.95,.98,e));c*=.96+.05*ns(w*9.);}' +
    'else if(m==3.){c*=.84+.16*ns(w*45.)+.08*ns(w*4.);}' +
    'else if(m==4.){c*=.8+.2*ns(w*1.3)+.07*ns(w*14.);}' +
    'else if(m==9.){c=uWall*vC*mix(.72,1.,smoothstep(0.,.9,vW.y));}' +
    'else if(m==6.){c=uGc;vec2 gg=abs(fract(w)-.5)*2.;c+=.03*smoothstep(.95,1.,max(gg.x,gg.y))*(1.-uN*.5);}' +
    'float s=sh();vec3 amb=mix(uGnd,uSky,n.y*.5+.5);float dl=max(dot(n,uSun),0.);vec3 L=c*(amb+uSunC*dl*s);' +
    'if(uN>.01){for(int i=0;i<6;i++){vec4 r=uLR[i];if(w.x>r.x&&w.x<r.z&&w.y>r.y&&w.y<r.w){vec3 d=uLP[i]-vW;float l=length(d);' +
    'L+=c*vec3(1.,.74,.46)*uN*1.45*(max(dot(n,d/l),0.)*.8+.2)/(1.+l*l*.2);}}}' +
    'if(m==10.)L+=c*uN*1.3;' +
    'if(m==5.){float a=.3+.12*uN;vec3 g=mix(vec3(.62,.78,.9),vec3(1.,.8,.52),uN)*(.55+.35*dl);gl_FragColor=vec4(g*a,a);return;}' +
    'L=L/(1.+L*.2)*1.1;float a=1.;if(m==6.)a=1.-smoothstep(.4,1.,length((w-uO)/uRad));gl_FragColor=vec4(L*a,a);}';

  function init(root) {
    if (root.dataset.p3) return;
    root.dataset.p3 = '1';
    var q = function (s) { return root.querySelector(s); };
    var gc = q('#p3-gl'), c2 = q('#p3-2d'), msg = q('#p3-msg'), hint = q('#p3-hint'), iH = q('#p3-h'), iC = q('#p3-col');
    if (!gc || !c2) return;
    var gPre = q('#p3-presets'), gView = q('#p3-view'), gTool = q('#p3-tool'), gFloor = q('#p3-floor');
    var bNight = q('#p3-night'), bFurn = q('#p3-furn'), bSpin = q('#p3-spin'), bCut = q('#p3-cut');

    var walls = [], ops = [], rooms = [], furn = [], hist = [], img = null, imgUrl = '', H = +iH.value || 2.6, WC = hex(iC.value);
    var floorMode = 'auto', showF = true, tool = 'w', mode = 'top', spin = false, night = 0, nightG = 0, start = [8, 6, 0], freshWall = -1;
    var cam = { yaw: .55, pitch: 1.02, dist: 18, tx: 8, tz: 6, ob: 0, cut: 1, wk: 0, wx: 8, wz: 6, wy: 0, wp: 0 }, G = {}, vel = { y: 0, p: 0 };
    for (var key in cam) G[key] = cam[key];
    var grow = { t0: 0, w: 1, f: 1, n: 1, on: false, nt0: 0 };
    function say(t) { if (msg) msg.textContent = t; }
    function pressed(g, v) { if (g) [].forEach.call(g.querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); }); }

    /* ---------- data ---------- */
    function wallLen(s) { return Math.hypot(s[2] - s[0], s[3] - s[1]); }
    function attach(x, y, k, w, s, sill) {
      var best = -1, bt = 0, bd = .08;
      walls.forEach(function (s0, i) {
        var L = wallLen(s0); if (L < .01) return;
        var ux = (s0[2] - s0[0]) / L, uz = (s0[3] - s0[1]) / L, t = (x - s0[0]) * ux + (y - s0[1]) * uz;
        if (t < 0 || t > L) return;
        var d = Math.abs((x - s0[0]) * -uz + (y - s0[1]) * ux);
        if (d < bd) { bd = d; best = i; bt = t; }
      });
      if (best >= 0) ops.push({ i: best, t: bt, k: k, w: w, s: s || 1, sill: sill || .9 });
    }
    function load(id) {
      var p = PS[id]; if (!p) return;
      var mx = 0, my = 0;
      p.w.forEach(function (s) { mx = Math.max(mx, s[0], s[2]); my = Math.max(my, s[1], s[3]); });
      var ox = Math.round(GW - mx) / 2, oy = Math.round(GH - my) / 2;
      walls = p.w.map(function (s) { return [s[0] + ox, s[1] + oy, s[2] + ox, s[3] + oy]; });
      ops = []; p.o.forEach(function (o) { attach(o[0] + ox, o[1] + oy, o[2], o[3], o[4], o[5]); });
      rooms = p.r.map(function (r) { return [r[0] + ox, r[1] + oy, r[2] + ox, r[3] + oy, r[4], r[5]]; });
      furn = p.f.map(function (f) { return [f[0], f[1] + ox, f[2] + oy, f[3] || 0, f[4], f[5], f[6] || {}]; });
      start = [p.e[0] + ox, p.e[1] + oy, p.e[2] * PI / 180];
      hist = []; freshWall = -1;
      pressed(gPre, id);
      gc.setAttribute('aria-label', '3D model: ' + (root.querySelector('#p3-presets [data-v="' + id + '"]') || { textContent: id }).textContent.trim() + '. Tažením nebo šipkami otáčíte.');
      fit(); toWalkStart(); growStart(); changed();
    }
    function box() {
      var b = [1e9, 1e9, -1e9, -1e9];
      walls.forEach(function (s) { b[0] = Math.min(b[0], s[0], s[2]); b[1] = Math.min(b[1], s[1], s[3]); b[2] = Math.max(b[2], s[0], s[2]); b[3] = Math.max(b[3], s[1], s[3]); });
      rooms.forEach(function (r) { b[0] = Math.min(b[0], r[0]); b[1] = Math.min(b[1], r[1]); b[2] = Math.max(b[2], r[2]); b[3] = Math.max(b[3], r[3]); });
      return b[0] > b[2] ? [4, 3, 12, 9] : b;
    }
    function fit() {
      var b = box(), w = b[2] - b[0], h = b[3] - b[1], asp = gc.clientWidth && gc.clientHeight ? gc.clientWidth / gc.clientHeight : 1.6;
      G.tx = (b[0] + b[2]) / 2; G.tz = (b[1] + b[3]) / 2;
      G.dist = Math.max(w, h) * (asp < 1.45 ? 1.3 : 1.06) + 4.5;
      if (mode === 'top') { G.yaw = .55; G.pitch = 1.02; }
      if (mode === 'iso') { G.yaw = PI / 4; G.pitch = .6155; }
      if (RM) settle();
    }
    function toWalkStart() { cam.wx = G.wx = start[0]; cam.wz = G.wz = start[1]; cam.wy = G.wy = start[2]; cam.wp = G.wp = -.12; }
    function settle() { for (var k in G) cam[k] = G[k]; }
    function growStart() { if (RM) { grow.w = grow.f = 1; grow.on = false; return; } grow.t0 = performance.now(); grow.w = grow.f = 0; grow.on = true; }

    /* ---------- geometrie ---------- */
    var A, GR, OP, DC, GLS, CE;
    var WM = [0, 0];
    function pv(x, y, z, n, c, m, k) { A.push(x, y, z, n[0], n[1], n[2], c[0], c[1], c[2], m, k, WM[0], WM[1]); }
    function quad(p, n, cs, m, k) { [0, 1, 2, 0, 2, 3].forEach(function (i) { pv(p[i][0], p[i][1], p[i][2], n, cs[i], m, k); }); }
    function prism(P, y0, y1, col, m, k, cap, noAo) {
      var cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cz = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
      var cb = noAo ? col : col.map(function (v) { return v * (y0 < .02 ? .62 : .9); });
      for (var i = 0; i < 4; i++) {
        var a = P[i], b = P[(i + 1) % 4], ex = b[0] - a[0], ez = b[1] - a[1], l = Math.hypot(ex, ez);
        if (l < 1e-4) continue;
        var n = [ez / l, 0, -ex / l];
        if (((a[0] + b[0]) / 2 - cx) * n[0] + ((a[1] + b[1]) / 2 - cz) * n[2] < 0) n = [-n[0], 0, -n[2]];
        quad([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], n, [cb, cb, col, col], m, k);
      }
      var t = cap || col;
      quad(P.map(function (p) { return [p[0], y1, p[1]]; }), [0, 1, 0], [t, t, t, t], m === 9 && cap ? 0 : m, k);
      if (y0 > .02) { var d = col.map(function (v) { return v * .8; }); quad(P.map(function (p) { return [p[0], y0, p[1]]; }), [0, -1, 0], [d, d, d, d], m, k); }
    }
    function rect(cx, cz, w, d, a) {
      var c = Math.cos(a), s = Math.sin(a), o = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      return o.map(function (v) { var x = v[0] * w / 2, z = v[1] * d / 2; return [cx + x * c - z * s, cz + x * s + z * c]; });
    }
    function decal(P, uv, str, m, k) { A = DC; var n = [0, 1, 0]; quad(P.map(function (p) { return [p[0], .014, p[1]]; }), n, uv.map(function (u) { return [u[0], u[1], str]; }), m, k); }

    function wallGeo(s, i) {
      var L = wallLen(s); if (L < .05) return;
      var ux = (s[2] - s[0]) / L, uz = (s[3] - s[1]) / L, nx = -uz, nz = ux, e = TH / 2, k = i === freshWall ? 5 : 1;
      WM = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2];
      var at = function (t, o) { return [s[0] + ux * t + nx * o, s[1] + uz * t + nz * o]; };
      var seg = function (t0, t1, o0, o1) { return [at(t0, o0), at(t1, o0), at(t1, o1), at(t0, o1)]; };
      var piece = function (t0, t1, y0, y1) { if (y1 - y0 > .005 && t1 - t0 > .005) { A = OP; prism(seg(t0, t1, -e, e), y0, y1, [1, 1, 1], 9, k, K.cap, true); } };
      var strip = function (t0, t1) { [-1, 1].forEach(function (sd) { decal([at(t0, sd * e), at(t1, sd * e), at(t1, sd * (e + .5)), at(t0, sd * (e + .5))], [[0, 0], [0, 0], [1, 0], [1, 0]], .34, 8, 3); }); };
      var bx = function (t, o, len, dep, y0, h, col, m) { A = m === 5 ? GLS : OP; var c = at(t, o); prism(rect(c[0], c[1], len, dep, Math.atan2(uz, ux)), y0, y0 + h, col, m || 0, k); };
      var my = ops.filter(function (o) { return o.i === i; }).sort(function (a, b) { return a.t - b.t; }), pos = -e;
      my.forEach(function (o) {
        var a = cl(o.t - o.w / 2, 0, L), b = cl(o.t + o.w / 2, 0, L);
        if (a > pos) { piece(pos, a, 0, H); strip(Math.max(pos, 0), a); }
        var dh = Math.min(2.05, H - .12), gh = Math.min(2.25, H - .1), sill = Math.min(o.sill, H * .4), wh = Math.min(2.15, H - .15), w = b - a, j;
        if (o.k === 'd') {
          piece(a, b, dh, H);
          bx(a + .025, 0, .05, TH + .04, 0, dh, K.wh); bx(b - .025, 0, .05, TH + .04, 0, dh, K.wh); bx((a + b) / 2, 0, w - .1, TH + .04, dh - .05, .05, K.wh);
          var ang = 1.15, sd = o.s, hx = at(a + .05, sd * (e + .02)), dx = ux * Math.cos(ang) + nx * sd * Math.sin(ang), dz = uz * Math.cos(ang) + nz * sd * Math.sin(ang), ll = w - .1;
          A = OP; prism(rect(hx[0] + dx * ll / 2, hx[1] + dz * ll / 2, ll, .04, Math.atan2(dz, dx)), 0, dh - .06, K.fr, 0, k);
          prism(rect(hx[0] + dx * (ll - .08), hx[1] + dz * (ll - .08), .14, .1, Math.atan2(dz, dx)), .98, 1.02, K.met, 0, k);
        } else if (o.k === 'w') {
          piece(a, b, 0, sill); piece(a, b, wh, H); strip(a, b);
          bx(a + .03, 0, .06, .1, sill, wh - sill, K.wf); bx(b - .03, 0, .06, .1, sill, wh - sill, K.wf);
          bx((a + b) / 2, 0, w - .12, .1, wh - .06, .06, K.wf); bx((a + b) / 2, 0, w - .12, .1, sill, .06, K.wf);
          bx((a + b) / 2, 0, w + .08, TH + .12, sill - .025, .04, K.wh);
          if (w > 1.3) for (j = 1; j < Math.round(w / .9); j++) bx(a + w * j / Math.round(w / .9), 0, .05, .08, sill, wh - sill, K.wf);
          bx((a + b) / 2, 0, w - .1, .02, sill + .06, wh - sill - .12, K.gl, 5);
        } else {
          piece(a, b, gh, H);
          bx(a + .03, 0, .06, .1, 0, gh, K.wf); bx(b - .03, 0, .06, .1, 0, gh, K.wf); bx((a + b) / 2, 0, w - .12, .1, gh - .06, .06, K.wf); bx((a + b) / 2, 0, w - .12, .1, 0, .04, K.wf);
          for (j = 1; j < Math.round(w / .9); j++) bx(a + w * j / Math.round(w / .9), 0, .05, .08, 0, gh, K.wf);
          bx((a + b) / 2, 0, w - .1, .02, .04, gh - .1, K.gl, 5);
        }
        pos = Math.max(pos, b);
      });
      if (pos < L + e) { piece(pos, L + e, 0, H); strip(Math.max(pos, 0), L); }
    }
    function furnGeo(f) {
      var t = f[0], fn = FN[t]; if (!fn) return;
      var dm = DIM[t], w = f[4] || dm[0], d = f[5] || dm[1], a = (f[3] || 0) * PI / 2, c = Math.cos(a), s = Math.sin(a), x = f[1], z = f[2];
      fn(function (lx, lz, bw, bd, y0, h, col, m) {
        A = m === 5 ? GLS : OP;
        prism(rect(x + lx * c - lz * s, z + lx * s + lz * c, bw, bd, a), y0, y0 + h, col, m || 0, 2);
      }, w, d, f[6] || {});
      if (t !== 'rug') decal(rect(x, z, w + .3, d + .3, a), [[-1, -1], [1, -1], [1, 1], [-1, 1]], t === 'plant' ? .3 : .42, 7, 4);
    }
    function floorMat(r) { return floorMode === 'auto' ? r : floorMode; }
    var LR = new Float32Array(24), LP = new Float32Array(18), GRc = [0, 0], GRr = 10;
    function build() {
      GR = []; OP = []; DC = []; GLS = []; CE = []; WM = [0, 0];
      var b = box(), cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2, R = Math.max(b[2] - b[0], b[3] - b[1]) * .9 + 6;
      A = GR; quad([[cx - R, -.01, cz - R], [cx + R, -.01, cz - R], [cx + R, -.01, cz + R], [cx - R, -.01, cz + R]], [0, 1, 0], [K.gl, K.gl, K.gl, K.gl], 6, 0);
      GRc = [cx, cz]; GRr = R;
      A = OP;
      var fl = rooms.length ? rooms : (walls.length ? [[b[0], b[1], b[2], b[3], 'wood', '']] : []);
      fl.forEach(function (r) { var m = floorMat(r[4]), c = FL[m]; quad([[r[0], .004, r[1]], [r[2], .004, r[1]], [r[2], .004, r[3]], [r[0], .004, r[3]]], [0, 1, 0], [c, c, c, c], FM[m], 0); });
      A = CE; var cc = [.95, .94, .92];
      fl.forEach(function (r) { quad([[r[0], H - .005, r[1]], [r[2], H - .005, r[1]], [r[2], H - .005, r[3]], [r[0], H - .005, r[3]]], [0, -1, 0], [cc, cc, cc, cc], 0, 1);
        prism(rect((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, .42, .42, 0), H - .07, H - .005, K.lamp, 10, 1, null, true); });
      walls.forEach(wallGeo); WM = [0, 0];
      if (showF) furn.forEach(furnGeo);
      LR.fill(0); LP.fill(0);
      fl.slice().sort(function (p, q) { return (q[2] - q[0]) * (q[3] - q[1]) - (p[2] - p[0]) * (p[3] - p[1]); }).slice(0, 6).forEach(function (r, i) {
        LR.set([r[0] - .14, r[1] - .14, r[2] + .14, r[3] + .14], i * 4); LP.set([(r[0] + r[2]) / 2, H - .35, (r[1] + r[3]) / 2], i * 3);
      });
      upload();
    }

    /* ---------- WebGL ---------- */
    var shYaw = 0, shCut = -1, gl = null, prog, sprog, buf, U = {}, SU = {}, fb = null, stex, SZ = 2048, shOn = false, shDirty = true, rng = {}, iso = null;
    try { gl = gc.getContext('webgl', { antialias: true, premultipliedAlpha: true }) || gc.getContext('experimental-webgl'); } catch (e) { gl = null; }
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    function mk(vs, fs, names, into) {
      var p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      ['aP', 'aN', 'aC', 'aK', 'aW'].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
      names.forEach(function (n) { into[n] = gl.getUniformLocation(p, n); });
      return p;
    }
    if (gl) {
      try {
        var hp = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT), hi = !hp || hp.precision > 0;
        prog = mk(VS, (hi ? 'precision highp float;' : 'precision mediump float;') + FS,
          ['uM', 'uL', 'uG', 'uCut', 'uCutP', 'uE', 'uSh', 'uSz', 'uShOn', 'uSun', 'uSunC', 'uSky', 'uGnd', 'uWall', 'uGc', 'uN', 'uLR', 'uLP', 'uO', 'uRad'], U);
        buf = gl.createBuffer();
        if (hi) {
          try {
            sprog = mk(SVS, SFS, ['uL', 'uG', 'uCut', 'uCutP'], SU);
            SZ = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 1024);
            stex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, stex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SZ, SZ, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); });
            [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); });
            var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SZ, SZ);
            fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, stex, 0);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
            shOn = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          } catch (e) { shOn = false; }
        }
      } catch (e) { gl = null; }
    }
    if (!gl) { iso = gc.getContext('2d'); say('Váš prohlížeč nemá zapnutou 3D grafiku (WebGL), proto ukazujeme zjednodušený náhled.'); }
    gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); say('3D grafika se uspala. Obnovte stránku.'); });

    function upload() {
      if (!gl) return;
      var all = GR.concat(OP, DC, GLS, CE), o = 0;
      [['gr', GR], ['op', OP], ['dc', DC], ['gls', GLS], ['ce', CE]].forEach(function (p) { rng[p[0]] = [o, p[1].length / 13]; o += p[1].length / 13; });
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(all), gl.STATIC_DRAW);
      [3, 3, 3, 2, 2].forEach(function (n, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, [0, 12, 24, 36, 44][i]); });
      shDirty = true;
    }
    function draw(r) { if (rng[r] && rng[r][1]) gl.drawArrays(gl.TRIANGLES, rng[r][0], rng[r][1]); }

    var SUN = nrm([-.55, .95, .4]), LM;
    function lightM() {
      var b = box(), c = [(b[0] + b[2]) / 2, 0, (b[1] + b[3]) / 2], R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 1.5;
      return mul(ortho(-R, R, -R, R, 1, 90), look([c[0] + SUN[0] * 45, SUN[1] * 45, c[2] + SUN[2] * 45], c));
    }
    function size() {
      var w = Math.round(gc.clientWidth * DPR), h = Math.round(gc.clientHeight * DPR);
      if (w && h && (gc.width !== w || gc.height !== h)) { gc.width = w; gc.height = h; }
      var w2 = Math.round(c2.clientWidth * DPR), h2 = Math.round(c2.clientHeight * DPR);
      if (w2 && h2 && (c2.width !== w2 || c2.height !== h2)) { c2.width = w2; c2.height = h2; draw2d(); }
    }
    function view() {
      var cp = Math.cos(cam.pitch), oe = [cam.tx + cam.dist * cp * Math.sin(cam.yaw), cam.dist * Math.sin(cam.pitch) + .3, cam.tz + cam.dist * cp * Math.cos(cam.yaw)], oc = [cam.tx, .3, cam.tz];
      var wcp = Math.cos(cam.wp), we = [cam.wx, 1.58, cam.wz], wc = [cam.wx - Math.sin(cam.wy) * wcp, 1.58 + Math.sin(cam.wp), cam.wz - Math.cos(cam.wy) * wcp];
      var t = cam.wk * cam.wk * (3 - 2 * cam.wk);
      return { e: mix(oe, we, t), c: mix(oc, wc, t), fov: .72 + .38 * t, ob: cam.ob * (1 - t), w: t };
    }
    function render() {
      size();
      if (!gc.width || !gc.height) return;
      if (!gl) return renderIso();
      var v = view(), asp = gc.width / gc.height, hh = cam.dist * Math.tan(.36), P = mix(persp(v.fov, asp, .05, 260), ortho(-hh * asp, hh * asp, -hh, hh, -60, 260), v.ob);
      var M = mul(P, look(v.e, v.c)), gG = [grow.w, grow.f, grow.n], bb = box(), cut = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, Math.sin(cam.yaw), Math.cos(cam.yaw)], cutP = [Math.max(bb[2] - bb[0], bb[3] - bb[1]) / 2 + .01, cam.cut * (1 - v.w), H * grow.w];
      if (Math.abs(cam.yaw - shYaw) > .008 || Math.abs(cutP[1] - shCut) > .005) { shDirty = true; shYaw = cam.yaw; shCut = cutP[1]; }
      if (shOn && shDirty) {
        LM = lightM();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ);
        gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(sprog); gl.uniformMatrix4fv(SU.uL, false, new Float32Array(LM)); gl.uniform3fv(SU.uG, gG); gl.uniform4fv(SU.uCut, cut); gl.uniform3fv(SU.uCutP, cutP);
        gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); draw('op');
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); shDirty = false;
      }
      if (!LM) LM = lightM();
      gl.viewport(0, 0, gc.width, gc.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);
      var nt = night;
      gl.uniformMatrix4fv(U.uM, false, new Float32Array(M)); gl.uniformMatrix4fv(U.uL, false, new Float32Array(LM));
      gl.uniform3fv(U.uG, gG); gl.uniform4fv(U.uCut, cut); gl.uniform3fv(U.uCutP, cutP); gl.uniform3fv(U.uE, v.e); gl.uniform1f(U.uShOn, shOn ? 1 : 0); gl.uniform1f(U.uSz, SZ);
      gl.activeTexture(gl.TEXTURE0); if (stex) gl.bindTexture(gl.TEXTURE_2D, stex); gl.uniform1i(U.uSh, 0);
      gl.uniform3fv(U.uSun, SUN); gl.uniform3fv(U.uSunC, mix([.78, .72, .62], [.13, .16, .26], nt));
      gl.uniform3fv(U.uSky, mix([.54, .57, .64], [.07, .09, .15], nt)); gl.uniform3fv(U.uGnd, mix([.36, .32, .28], [.04, .04, .06], nt));
      gl.uniform3fv(U.uWall, WC); gl.uniform3fv(U.uGc, mix([.2, .21, .24], [.08, .09, .13], nt)); gl.uniform1f(U.uN, nt);
      gl.uniform4fv(U.uLR, LR); gl.uniform3fv(U.uLP, LP); gl.uniform2f(U.uO, GRc[0], GRc[1]); gl.uniform1f(U.uRad, GRr);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); draw('gr');
      gl.disable(gl.BLEND); draw('op'); if (v.w > .55) draw('ce');
      gl.enable(gl.BLEND); gl.depthMask(false); draw('dc'); draw('gls'); gl.depthMask(true);
    }
    function renderIso() {
      var x = iso, w = gc.width, h = gc.height, b = box(), cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2, sp = b[2] - b[0] + b[3] - b[1];
      var k = Math.min(w / (sp * .9 + 4), h / (sp * .5 + H + 4));
      var P = function (px, pz, y) { var a = px - cx, c = pz - cz; return [w / 2 + (a - c) * .866 * k, h * .58 + (a + c) * .5 * k - y * k]; };
      var poly = function (p) { x.beginPath(); p.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.fill(); };
      x.clearRect(0, 0, w, h); x.fillStyle = '#5a5249'; poly([P(b[0], b[1], 0), P(b[2], b[1], 0), P(b[2], b[3], 0), P(b[0], b[3], 0)]);
      walls.slice().sort(function (p, q) { return (p[0] + p[2] + p[1] + p[3]) - (q[0] + q[2] + q[1] + q[3]); }).forEach(function (s) {
        var l = wallLen(s) || 1, f = .6 + .35 * Math.abs((s[2] - s[0]) / l);
        x.fillStyle = 'rgb(' + WC.map(function (v) { return Math.round(v * 255 * f); }).join(',') + ')';
        poly([P(s[0], s[1], 0), P(s[2], s[3], 0), P(s[2], s[3], H), P(s[0], s[1], H)]);
      });
    }

    /* ---------- smyčka ---------- */
    var raf = 0, last = 0, vis = true, keys = {};
    function req() { if (!raf && vis) raf = requestAnimationFrame(tick); }
    function tick(t) {
      raf = 0;
      var dt = last ? Math.min(.05, (t - last) / 1000) : .016, more = false;
      last = t;
      if (spin && mode !== 'walk') { G.yaw += dt * .28; more = true; }
      if (!drag3 && (Math.abs(vel.y) > .002 || Math.abs(vel.p) > .002)) {
        if (mode === 'walk') { G.wy += vel.y * dt; G.wp = cl(G.wp + vel.p * dt, -.7, .7); } else { G.yaw += vel.y * dt; G.pitch = cl(G.pitch + vel.p * dt, .12, 1.5); }
        var fr = Math.exp(-dt * 4); vel.y *= fr; vel.p *= fr; more = true;
      }
      var f = RM ? 1 : 1 - Math.exp(-dt * 7), f2 = RM ? 1 : 1 - Math.exp(-dt * 4.2);
      for (var k in G) {
        var d = G[k] - cam[k];
        if (Math.abs(d) > 1e-4) { cam[k] += d * (k === 'wk' || k === 'ob' ? f2 : f); more = true; } else cam[k] = G[k];
      }
      if (Math.abs(nightG - night) > .002) { night += (nightG - night) * f2; more = true; } else night = nightG;
      if (grow.on) {
        var g = (t - grow.t0) / 1000, eo = function (x) { x = cl(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
        grow.w = eo(g / 1.1); var y = cl((g - .5) / .75, 0, 1); grow.f = y === 1 ? 1 : 1 + 2.2 * Math.pow(y - 1, 3) + 1.2 * Math.pow(y - 1, 2);
        if (g > 1.3) { grow.on = false; grow.w = grow.f = 1; }
        shDirty = true; more = true;
      }
      if (grow.n < 1) { grow.n = RM ? 1 : Math.min(1, (t - grow.nt0) / 450); grow.n = 1 - Math.pow(1 - grow.n, 3); if ((t - grow.nt0) >= 450) grow.n = 1; shDirty = true; more = true; }
      render();
      if (more) req(); else last = 0;
    }

    /* ---------- 2D půdorys ---------- */
    var x2 = c2.getContext('2d'), drag = null, prev = null;
    function sc() { return c2.width / GW; }
    function ln(a, b, c, d, col, lw) { var s = sc(); x2.strokeStyle = col; x2.lineWidth = lw; x2.beginPath(); x2.moveTo(a * s, b * s); x2.lineTo(c * s, d * s); x2.stroke(); }
    function wallPt(s, t, o) { var L = wallLen(s), ux = (s[2] - s[0]) / L, uz = (s[3] - s[1]) / L; return [s[0] + ux * t - uz * o, s[1] + uz * t + ux * o]; }
    function draw2d() {
      var s = sc(), w = c2.width, h = c2.height, g;
      x2.clearRect(0, 0, w, h);
      if (img) { var k = Math.min(w / img.width, h / img.height); x2.globalAlpha = .5; x2.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k); x2.globalAlpha = 1; }
      for (g = 0; g <= GW * 2; g++) ln(g / 2, 0, g / 2, GH, g % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.09)', DPR);
      for (g = 0; g <= GH * 2; g++) ln(0, g / 2, GW, g / 2, g % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.09)', DPR);
      rooms.forEach(function (r) {
        x2.fillStyle = F2[floorMat(r[4])]; x2.fillRect(r[0] * s, r[1] * s, (r[2] - r[0]) * s, (r[3] - r[1]) * s);
      });
      if (showF) furn.forEach(function (f) {
        var dm = DIM[f[0]] || [1, 1], P = rect(f[1], f[2], f[4] || dm[0], f[5] || dm[1], (f[3] || 0) * PI / 2);
        x2.beginPath(); P.forEach(function (p, i) { x2[i ? 'lineTo' : 'moveTo'](p[0] * s, p[1] * s); }); x2.closePath();
        x2.fillStyle = 'rgba(255,255,255,.07)'; x2.fill(); x2.strokeStyle = 'rgba(255,255,255,.26)'; x2.lineWidth = DPR; x2.stroke();
      });
      walls.forEach(function (q, i) {
        var L = wallLen(q); if (L < .01) return;
        var my = ops.filter(function (o) { return o.i === i; }).sort(function (a, b) { return a.t - b.t; }), pos = -TH / 2, p0, p1;
        my.forEach(function (o) {
          var a = cl(o.t - o.w / 2, 0, L), b = cl(o.t + o.w / 2, 0, L);
          if (a > pos) { p0 = wallPt(q, pos, 0); p1 = wallPt(q, a, 0); ln(p0[0], p0[1], p1[0], p1[1], '#ece7dc', TH * s); }
          if (o.k === 'd') {
            var hg = wallPt(q, a, 0), L2 = wallLen(q), ux = (q[2] - q[0]) / L2, uz = (q[3] - q[1]) / L2, a0 = Math.atan2(uz, ux), a1 = a0 + (o.s > 0 ? PI / 2 : -PI / 2), r = (b - a) * s;
            x2.strokeStyle = 'rgba(236,231,220,.7)'; x2.lineWidth = 1.5 * DPR; x2.beginPath(); x2.moveTo(hg[0] * s, hg[1] * s); x2.lineTo(hg[0] * s + Math.cos(a1) * r, hg[1] * s + Math.sin(a1) * r); x2.stroke();
            x2.setLineDash([3 * DPR, 3 * DPR]); x2.beginPath(); x2.arc(hg[0] * s, hg[1] * s, r, Math.min(a0, a1), Math.max(a0, a1)); x2.stroke(); x2.setLineDash([]);
          } else {
            [-TH / 3, TH / 3].forEach(function (o2) { p0 = wallPt(q, a, o2); p1 = wallPt(q, b, o2); ln(p0[0], p0[1], p1[0], p1[1], '#8fc7e8', 1.5 * DPR); });
            p0 = wallPt(q, a, 0); p1 = wallPt(q, b, 0); ln(p0[0], p0[1], p1[0], p1[1], 'rgba(143,199,232,.55)', DPR);
          }
          pos = Math.max(pos, b);
        });
        if (pos < L + TH / 2) { p0 = wallPt(q, pos, 0); p1 = wallPt(q, L + TH / 2, 0); ln(p0[0], p0[1], p1[0], p1[1], '#ece7dc', TH * s); }
      });
      x2.font = 600 * 1 + ' ' + 10.5 * DPR + 'px system-ui,sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle';
      rooms.forEach(function (r) {
        if (!r[5]) return; var tw = x2.measureText(r[5]).width;
        if (tw + 8 * DPR < (r[2] - r[0]) * s) { x2.fillStyle = 'rgba(236,231,220,.62)'; x2.fillText(r[5], (r[0] + r[2]) / 2 * s, (r[1] + r[3]) / 2 * s); }
      });
      if (drag && drag.b) {
        ln(drag.a[0], drag.a[1], drag.b[0], drag.b[1], AC, TH * s);
        var Lr = Math.hypot(drag.b[0] - drag.a[0], drag.b[1] - drag.a[1]); x2.fillStyle = AC; x2.textAlign = 'left'; x2.font = 600 + ' ' + 12 * DPR + 'px system-ui,sans-serif';
        x2.fillText(Lr.toFixed(1).replace('.', ',') + ' m', Math.min(drag.b[0] * s + 8 * DPR, w - 50 * DPR), Math.max(drag.b[1] * s - 10 * DPR, 12 * DPR));
      }
      if (prev) { var p = walls[prev.i], u0 = wallPt(p, prev.t - prev.w / 2, 0), u1 = wallPt(p, prev.t + prev.w / 2, 0); ln(u0[0], u0[1], u1[0], u1[1], AC, TH * s * 1.4); }
    }
    function raw(e) { var r = c2.getBoundingClientRect(), k = GW / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
    function snap(p) { return [cl(Math.round(p[0] * 2) / 2, 0, GW), cl(Math.round(p[1] * 2) / 2, 0, GH)]; }
    function opAt(p) {
      var w = tool === 'd' ? .9 : 1.2, best = null, bd = .55;
      walls.forEach(function (s, i) {
        var L = wallLen(s); if (L < w + .2) return;
        var ux = (s[2] - s[0]) / L, uz = (s[3] - s[1]) / L, t = (p[0] - s[0]) * ux + (p[1] - s[1]) * uz, d = Math.abs((p[0] - s[0]) * -uz + (p[1] - s[1]) * ux);
        if (t < -.2 || t > L + .2 || d > bd) return;
        t = cl(Math.round(t * 10) / 10, w / 2 + .1, L - w / 2 - .1);
        var clash = ops.some(function (o) { return o.i === i && Math.abs(o.t - t) < (o.w + w) / 2 + .1; });
        if (!clash) { bd = d; best = { i: i, t: t, w: w }; }
      });
      return best;
    }
    c2.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return; e.preventDefault();
      if (tool === 'w') { cap(c2, e); drag = { a: snap(raw(e)), b: null }; return; }
      var o = opAt(raw(e));
      if (!o) { say(walls.length ? 'Klepněte blíž ke zdi, na volné místo (otvor potřebuje aspoň ' + (tool === 'd' ? '1,1' : '1,4') + ' m zdi).' : 'Nejdřív nakreslete zeď.'); return; }
      ops.push({ i: o.i, t: o.t, k: tool === 'd' ? 'd' : 'w', w: o.w, s: 1, sill: .9 }); hist.push('o'); prev = null;
      freshWall = o.i; grow.n = 0; grow.nt0 = performance.now();
      say(tool === 'd' ? 'Dveře přidány.' : 'Okno přidáno.'); changed();
    });
    c2.addEventListener('pointermove', function (e) {
      if (tool !== 'w') { if (e.pointerType === 'mouse') { prev = opAt(raw(e)); draw2d(); } return; }
      if (!drag) return;
      var p = snap(raw(e)), dx = p[0] - drag.a[0], dy = p[1] - drag.a[1];
      if (Math.abs(dx) < Math.abs(dy) * .2) p[0] = drag.a[0]; else if (Math.abs(dy) < Math.abs(dx) * .2) p[1] = drag.a[1];
      drag.b = p; draw2d();
    });
    c2.addEventListener('pointerleave', function () { if (prev) { prev = null; draw2d(); } });
    c2.addEventListener('pointerup', function () {
      if (!drag) return;
      var d = drag; drag = null;
      if (d.b && Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) >= .5) {
        walls.push([d.a[0], d.a[1], d.b[0], d.b[1]]); hist.push('w'); freshWall = walls.length - 1; grow.n = 0; grow.nt0 = performance.now();
        say('Zeď ' + wallLen(walls[freshWall]).toFixed(1).replace('.', ',') + ' m přidána. Zdí v půdorysu: ' + walls.length); changed();
      } else draw2d();
    });
    c2.addEventListener('pointercancel', function () { drag = null; draw2d(); });
    function changed() {
      if (!rooms.length && walls.length) { var b = box(), asp = gc.clientWidth / (gc.clientHeight || 1) || 1.6; G.tx = (b[0] + b[2]) / 2; G.tz = (b[1] + b[3]) / 2; G.dist = Math.max(G.dist, Math.max(b[2] - b[0], b[3] - b[1]) * (asp < 1.45 ? 1.3 : 1.06) + 4.5); }
      build(); draw2d(); req();
    }

    /* ---------- ovládání 3D ---------- */
    var pts = {}, pinch = 0, mid = null, drag3 = false, moved = 0, lastMv = 0, pan = false;
    function panBy(dx, dy) {
      var k = cam.dist * .0017, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), b = box();
      G.tx = cl(G.tx - (c * dx - s * dy) * k, b[0] - 2, b[2] + 2); G.tz = cl(G.tz - (-s * dx - c * dy) * k, b[1] - 2, b[3] + 2);
      cam.tx = G.tx; cam.tz = G.tz;
    }
    function zoom(f) { G.dist = cl(G.dist * f, 4, 48); }
    function blocked(ax, az, bx, bz) {
      var fr = 1, mx = bx - ax, mz = bz - az, ml = Math.hypot(mx, mz) || 1;
      walls.forEach(function (s, i) {
        var wx = s[2] - s[0], wz = s[3] - s[1], L = Math.hypot(wx, wz), den = mx * wz - mz * wx; if (Math.abs(den) < 1e-6 || L < .01) return;
        var t = ((s[0] - ax) * wz - (s[1] - az) * wx) / den, r = ((s[0] - ax) * mz - (s[1] - az) * mx) / den;
        if (t < -.05 || t > 1 + .3 / ml || r < -.1 / L || r > 1 + .1 / L) return;
        var open = ops.some(function (o) { return o.i === i && o.k !== 'w' && Math.abs(r * L - o.t) < o.w / 2 - .08; });
        if (!open) fr = Math.min(fr, Math.max(0, t - .3 / ml));
      });
      return fr;
    }
    function walkTo(x, z) {
      var f = blocked(cam.wx, cam.wz, x, z), b = box();
      G.wx = cl(cam.wx + (x - cam.wx) * f, b[0] - 1, b[2] + 1); G.wz = cl(cam.wz + (z - cam.wz) * f, b[1] - 1, b[3] + 1);
      req();
    }
    function step(d) { walkTo(G.wx - Math.sin(G.wy) * d, G.wz - Math.cos(G.wy) * d); }
    gc.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    gc.addEventListener('pointerdown', function (e) {
      cap(gc, e); pts[e.pointerId] = [e.clientX, e.clientY]; pinch = 0; mid = null; drag3 = true; moved = 0;
      pan = e.button === 2 || e.shiftKey; vel.y = vel.p = 0; spinOff();
      if (gc.focus) try { gc.focus({ preventScroll: true }); } catch (x) { }
    });
    gc.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId]; if (!p) return;
      var ids = Object.keys(pts), dx = e.clientX - p[0], dy = e.clientY - p[1], now = performance.now(), dt = Math.max(8, now - lastMv) / 1000;
      moved += Math.abs(dx) + Math.abs(dy); lastMv = now;
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (ids.length === 1) {
        if (mode === 'walk') {
          G.wy += dx * .005; G.wp = cl(G.wp + dy * .004, -.7, .7); cam.wy = G.wy; cam.wp = G.wp;
          vel.y = vel.y * .5 + dx * .005 / dt * .5; vel.p = vel.p * .5 + dy * .004 / dt * .5;
        } else if (pan) panBy(dx, dy);
        else {
          G.yaw -= dx * .008; G.pitch = cl(G.pitch + dy * .006, .12, 1.5); cam.yaw = G.yaw; cam.pitch = G.pitch;
          vel.y = vel.y * .5 - dx * .008 / dt * .5; vel.p = vel.p * .5 + dy * .006 / dt * .5;
        }
      } else if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (pinch) { if (mode === 'walk') step((d - pinch) * .02); else zoom(pinch / d); }
        if (mid && mode !== 'walk') panBy((m[0] - mid[0]), (m[1] - mid[1]));
        pinch = d; mid = m; vel.y = vel.p = 0;
      }
      req();
    });
    function end(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId]; pinch = 0; mid = null;
      if (!Object.keys(pts).length) {
        drag3 = false;
        if (RM || performance.now() - lastMv > 90) vel.y = vel.p = 0;
        vel.y = cl(vel.y, -3, 3); vel.p = cl(vel.p, -1.5, 1.5);
        if (mode === 'walk' && moved < 6 && e.type === 'pointerup') tapWalk(e);
        req();
      }
    }
    gc.addEventListener('pointerup', end); gc.addEventListener('pointercancel', end);
    function tapWalk(e) {
      var r = gc.getBoundingClientRect(), v = view(), f = nrm(sub(v.c, v.e)), rt = nrm(crs(f, [0, 1, 0])), u = crs(rt, f), t = Math.tan(v.fov / 2);
      var x = ((e.clientX - r.left) / r.width * 2 - 1) * t * r.width / r.height, y = (1 - (e.clientY - r.top) / r.height * 2) * t;
      var d = [f[0] + rt[0] * x + u[0] * y, f[1] + rt[1] * x + u[1] * y, f[2] + rt[2] * x + u[2] * y];
      if (d[1] > -.02) return;
      var k = -v.e[1] / d[1], px = v.e[0] + d[0] * k, pz = v.e[2] + d[2] * k, dl = Math.hypot(px - cam.wx, pz - cam.wz);
      if (dl > .6) { var s = (dl - .45) / dl; walkTo(cam.wx + (px - cam.wx) * s, cam.wz + (pz - cam.wz) * s); }
    }
    gc.addEventListener('wheel', function (e) {
      e.preventDefault(); spinOff();
      if (mode === 'walk') step(-e.deltaY * .004); else zoom(Math.exp(cl(e.deltaY, -120, 120) * .0016));
      req();
    }, { passive: false });
    gc.addEventListener('keydown', function (e) {
      var k = e.key, wk = mode === 'walk', done = true;
      if (k === 'ArrowLeft' || k === 'a') { if (wk) G.wy += .26; else G.yaw += .26; }
      else if (k === 'ArrowRight' || k === 'd') { if (wk) G.wy -= .26; else G.yaw -= .26; }
      else if (k === 'ArrowUp' || k === 'w') { if (wk) step(.6); else G.pitch = cl(G.pitch + .12, .12, 1.5); }
      else if (k === 'ArrowDown' || k === 's') { if (wk) step(-.6); else G.pitch = cl(G.pitch - .12, .12, 1.5); }
      else if (k === '+' || k === '=') { if (wk) step(.6); else zoom(.85); }
      else if (k === '-' || k === '_') { if (wk) step(-.6); else zoom(1 / .85); }
      else done = false;
      if (done) { e.preventDefault(); spinOff(); req(); }
    });

    /* ---------- přepínače ---------- */
    var HINT = {
      top: 'Tažením otáčejte · kolečkem nebo dvěma prsty přibližujte · se Shiftem posunete',
      iso: 'Izometrie bez perspektivy · tažením otáčejte · kolečkem přibližujte',
      walk: 'Tažením se rozhlížíte · klepnutím na podlahu dojdete · šipkami chodíte, dveřmi projdete'
    };
    function setMode(m) {
      if (m === mode && m !== 'top') return;
      var was = mode; mode = m; pressed(gView, m);
      G.wk = m === 'walk' ? 1 : 0; G.ob = m === 'iso' ? 1 : 0;
      if (m === 'iso') { G.yaw = Math.round((cam.yaw - PI / 4) / (PI / 2)) * PI / 2 + PI / 4; G.pitch = .6155; }
      if (m === 'top' && was !== 'top') G.pitch = 1.02;
      if (m === 'walk' && was !== 'walk') { toWalkStart(); spinOff(); }
      vel.y = vel.p = 0;
      if (hint) hint.textContent = HINT[m];
      if (RM) settle();
      req();
    }
    function spinOff() { if (spin) { spin = false; if (bSpin) bSpin.setAttribute('aria-pressed', 'false'); } }
    if (gPre) gPre.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) { load(b.dataset.v); say(''); } });
    if (gView) gView.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) setMode(b.dataset.v); });
    if (gTool) gTool.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return; tool = b.dataset.v; pressed(gTool, tool); prev = null;
      c2.setAttribute('aria-label', tool === 'w' ? 'Půdorys: tažením nakreslíte novou zeď' : 'Půdorys: klepnutím na zeď vložíte ' + (tool === 'd' ? 'dveře' : 'okno'));
      say(tool === 'w' ? 'Tažením v mřížce kreslíte zdi (přichytávají se po 0,5 m).' : 'Klepněte na zeď v půdorysu, kam chcete ' + (tool === 'd' ? 'dveře.' : 'okno.')); draw2d();
    });
    if (gFloor) gFloor.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) { floorMode = b.dataset.v; pressed(gFloor, floorMode); changed(); } });
    if (bNight) bNight.addEventListener('click', function () { nightG = nightG ? 0 : 1; bNight.setAttribute('aria-pressed', nightG ? 'true' : 'false'); root.classList.toggle('p3-night', !!nightG); if (RM) night = nightG; req(); });
    if (bFurn) bFurn.addEventListener('click', function () { showF = !showF; bFurn.setAttribute('aria-pressed', showF ? 'true' : 'false'); if (showF && !RM) { grow.f = 0; grow.t0 = performance.now() - 500; grow.on = true; grow.w = 1; } changed(); });
    if (bCut) bCut.addEventListener('click', function () { G.cut = G.cut > .5 ? 0 : 1; bCut.setAttribute('aria-pressed', G.cut ? 'true' : 'false'); if (RM) cam.cut = G.cut; req(); });
    if (bSpin) { bSpin.setAttribute('aria-pressed', 'false'); bSpin.addEventListener('click', function () { spin = !spin; if (spin && mode === 'walk') setMode('top'); bSpin.setAttribute('aria-pressed', spin ? 'true' : 'false'); req(); }); }
    iH.addEventListener('input', function () { H = +iH.value || 2.6; build(); req(); });
    iC.addEventListener('input', function () { WC = hex(iC.value); req(); });
    var bU = q('#p3-undo'), bC = q('#p3-clear'), iF = q('#p3-file');
    if (bU) bU.addEventListener('click', function () {
      var h = hist.pop();
      if (h === 'o') ops.pop();
      else if (h === 'w') { walls.pop(); var n = walls.length; ops = ops.filter(function (o) { return o.i < n; }); }
      else { say('Není co vracet – vrátit jde to, co jste sami přidali.'); return; }
      freshWall = -1; changed(); say('Vráceno. Zdí v půdorysu: ' + walls.length);
    });
    if (bC) bC.addEventListener('click', function () {
      walls = []; ops = []; rooms = []; furn = []; hist = []; freshWall = -1; pressed(gPre, '');
      changed(); say('Půdorys je prázdný. Tažením v mřížce nakreslete první zeď.');
    });
    if (iF) iF.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (imgUrl) URL.revokeObjectURL(imgUrl);
      imgUrl = URL.createObjectURL(f);
      var im = new Image();
      im.onload = function () { img = im; draw2d(); say('Podklad je načtený jen ve vašem prohlížeči. Obkreslete ho tažením.'); };
      im.onerror = function () { say('Tento soubor se nepodařilo otevřít jako obrázek.'); };
      im.src = imgUrl;
    });
    if ('ResizeObserver' in window) { new ResizeObserver(function () { req(); }).observe(gc); new ResizeObserver(function () { size(); draw2d(); }).observe(c2); }
    window.addEventListener('resize', req);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; if (vis) req(); }).observe(root);
    if (hint) hint.textContent = HINT.top;
    root.p3 = { cam: cam, G: G, setMode: setMode, state: function () { return { walls: walls.length, ops: ops.length, furn: furn.length, rooms: rooms.length, gl: !!gl, shadow: shOn, mode: mode, night: night }; } };
    size(); load((gPre && gPre.querySelector('button[data-v]') || { dataset: { v: '1kk' } }).dataset.v);
  }
  function boot() { [].forEach.call(document.querySelectorAll('.t-3d'), init); }
  boot();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
})();
