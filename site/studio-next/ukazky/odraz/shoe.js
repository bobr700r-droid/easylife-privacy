/* ODRAZ – vlastní kresba boty (SVG ve vrstvách, barvy z CSS proměnných). Ukázka EasyForLife. */
(function (W) {
  'use strict';
  function f(n) { return Math.round(n * 10) / 10; }
  // hřbet s tkaničkami (kubická Bézierova křivka)
  var P = [[470, 158], [566, 188], [704, 238], [812, 288]];
  function L(t) { var u = 1 - t; return [0, 1].map(function (k) { return u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]; }); }
  function N(t) { var a = L(Math.max(0, t - .01)), b = L(Math.min(1, t + .01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; }

  var UP = 'M96 382C74 340 70 262 104 204C116 186 150 176 186 180C232 186 286 226 342 228C372 229 392 214 404 196L470 158C566 188 704 238 812 288C884 304 938 334 954 374C958 390 946 398 930 398L120 398C104 396 96 390 96 382Z';
  var MID = 'M78 368C68 400 74 440 112 456C160 470 260 470 380 470L800 472C890 472 950 446 966 398C970 382 960 372 944 372C820 384 600 390 420 388C280 386 160 382 78 368Z';

  function svg(p, cls, vb) {
    var o = '<svg class="' + (cls || '') + '" viewBox="' + (vb || '40 60 960 450') + '" aria-hidden="true" focusable="false"><defs>' +
      '<clipPath id="' + p + 'cu"><path d="' + UP + '"/></clipPath>' +
      '<clipPath id="' + p + 'cm"><path d="' + MID + '"/></clipPath>' +
      '<clipPath id="' + p + 'co"><path d="' + MID + '" transform="translate(4 12)"/></clipPath>' +
      '<linearGradient id="' + p + 'gu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>' +
      '<radialGradient id="' + p + 'gh" cx=".55" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + p + 'gd" cx=".05" cy=".6" r=".45"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--mid)"/><stop offset="1" style="stop-color:var(--mid2)"/></linearGradient>' +
      '<linearGradient id="' + p + 'gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c3)"/><stop offset="1" style="stop-color:var(--c3d)"/></linearGradient>' +
      '<linearGradient id="' + p + 'gt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".5" stop-color="#000" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + p + 'ge" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#C9CED6"/><stop offset="1" stop-color="#8A93A0"/></radialGradient>' +
      '<pattern id="' + p + 'mesh" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4.5" cy="4.5" r="1.7" fill="#000" fill-opacity=".16"/><circle cx="3.6" cy="3.6" r=".8" fill="#fff" fill-opacity=".16"/></pattern>' +
      '</defs>';

    // podešev (guma)
    var tread = '';
    for (var x = 130; x < 930; x += 21) tread += '<rect x="' + x + '" y="470" width="9" height="20" rx="2" fill="#000" fill-opacity=".3"/>';
    o += '<g class="l-out"><path d="' + MID + '" transform="translate(4 12)" fill="var(--sole)"/><g clip-path="url(#' + p + 'co)">' + tread + '</g>' +
      '<path d="M120 472C200 482 300 482 400 482L800 484C880 484 940 462 962 418" stroke="#fff" stroke-opacity=".15" stroke-width="2" fill="none"/></g>';

    // jazyk (za svrškem)
    o += '<g class="l-tongue"><path d="M388 222C382 186 388 140 402 110C410 94 436 88 454 98L482 116C490 124 488 142 480 160L470 176Z" fill="var(--c1)"/>' +
      '<path d="M388 222C382 186 388 140 402 110C410 94 436 88 454 98L482 116C490 124 488 142 480 160L470 176Z" fill="url(#' + p + 'gt)"/>' +
      '<path d="M406 112C414 100 432 96 448 104" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="412" y="110" width="40" height="24" rx="6" transform="rotate(14 432 122)" fill="var(--c2)"/>' +
      '<path d="M420 124q6-8 12 0t12 0" transform="rotate(14 432 122)" stroke="var(--c3)" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>';

    // svršek
    var up = '<path d="' + UP + '" fill="var(--c1)"/>' +
      '<g clip-path="url(#' + p + 'cu)"><rect x="60" y="100" width="920" height="320" fill="url(#' + p + 'mesh)"/>' +
      // panely
      '<path d="M96 382C74 340 70 262 104 204C132 214 178 250 206 300C224 334 232 366 234 398L120 398Z" fill="var(--c2)"/>' +
      '<path d="M758 400C760 350 788 312 826 296C886 306 940 334 954 374L958 400Z" fill="var(--c2)"/>' +
      '<path d="M404 196L470 158C566 188 704 238 812 288L808 318C704 272 576 228 478 192L426 226Z" fill="var(--c2)"/>' +
      '<path d="M236 400C242 384 266 376 300 375L736 380C752 382 760 392 758 400Z" fill="var(--c2)" fill-opacity=".35"/>' +
      // logo vlna
      '<path d="M290 326C344 286 392 352 450 318S552 282 640 300" stroke="#fff" stroke-opacity=".95" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<path d="M290 326C344 286 392 352 450 318S552 282 640 300" stroke="var(--c3)" stroke-width="22" fill="none" stroke-linecap="round"/>' +
      '<path d="M300 318C346 288 390 342 448 310" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      // stínování
      '<rect x="60" y="100" width="920" height="320" fill="url(#' + p + 'gu)"/>' +
      '<ellipse cx="560" cy="250" rx="330" ry="120" fill="url(#' + p + 'gh)"/>' +
      '<rect x="60" y="100" width="420" height="320" fill="url(#' + p + 'gd)"/>' +
      // prošívání
      '<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-dasharray="6 5"><path d="M114 210C142 222 186 258 214 306C232 338 240 368 243 396"/><path d="M768 398C771 354 796 320 830 306"/><path d="M432 234L480 204C580 236 704 282 806 326"/></g>' +
      '</g>' +
      // límec
      '<path d="M106 206C118 188 150 178 186 182C232 188 286 228 342 230C372 231 392 216 404 198" stroke="var(--c2)" stroke-width="17" fill="none" stroke-linecap="round"/>' +
      '<path d="M112 196C126 182 152 172 186 175C232 180 286 220 342 222C370 222 388 210 398 196" stroke="var(--lin)" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M110 212C124 196 152 188 186 191C230 196 284 236 342 238" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      // poutko na patě
      '<path d="M112 198C94 158 116 128 146 146C158 154 158 170 150 182" stroke="var(--c3)" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      '<text x="0" y="0" transform="translate(138 340) rotate(-72)" font-family="Archivo,sans-serif" font-weight="900" font-stretch="125%" font-size="19" letter-spacing="2" fill="var(--c3)">ODRAZ</text>' +
      // odlesk hrany
      '<path d="M470 162C566 192 704 242 812 292C880 320 930 342 946 370" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    o += '<g class="l-up">' + up + '</g>';

    // tkaničky a očka
    var ts = [.06, .24, .42, .6, .78], eyes = '', laces = '';
    ts.forEach(function (t, i) {
      var a = L(t), n = N(t), e = [a[0] + n[0] * 15, a[1] + n[1] * 15], q = L(Math.max(0, t - .1)), top = [q[0] + n[0] * 1, q[1] + n[1] * 1];
      var d = 'M' + f(e[0]) + ' ' + f(e[1]) + 'Q' + f((e[0] + top[0]) / 2 - 6) + ' ' + f((e[1] + top[1]) / 2 - 10) + ' ' + f(top[0]) + ' ' + f(top[1]);
      laces += '<path d="' + d + '" stroke="#000" stroke-opacity=".28" stroke-width="15" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="var(--lace)" stroke-width="11" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none" stroke-linecap="round" transform="translate(-1.5 -2)"/>';
      eyes += '<circle cx="' + f(e[0]) + '" cy="' + f(e[1]) + '" r="7.5" fill="url(#' + p + 'ge)"/><circle cx="' + f(e[0]) + '" cy="' + f(e[1]) + '" r="3.6" fill="#111"/>';
    });
    // mašle
    var bow = '<g transform="translate(448 152) rotate(-14) scale(.78)"><path d="M0 0C-30-26-58-12-48 6C-40 18-14 10 0 0Z" fill="var(--lace)" stroke="#000" stroke-opacity=".25" stroke-width="2.5"/><path d="M0 0C24-30 56-22 50-2C46 12 18 8 0 0Z" fill="var(--lace)" stroke="#000" stroke-opacity=".25" stroke-width="2.5"/>' +
      '<path d="M0 0C-8 30-26 60-30 96" stroke="#000" stroke-opacity=".25" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M0 0C-8 30-26 60-30 96" stroke="var(--lace)" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M0 0C14 28 12 58 22 84" stroke="#000" stroke-opacity=".25" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M0 0C14 28 12 58 22 84" stroke="var(--lace)" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<rect x="-34" y="92" width="9" height="16" rx="3" transform="rotate(8 -30 100)" fill="var(--c3)"/><rect x="18" y="80" width="9" height="16" rx="3" transform="rotate(-12 22 88)" fill="var(--c3)"/>' +
      '<circle r="9" fill="var(--lace)" stroke="#000" stroke-opacity=".25" stroke-width="2.5"/></g>';
    o += '<g class="l-lace">' + eyes + laces + bow + '</g>';

    // mezipodešev s pružinou
    var pil = '';
    for (var k = 0; k < 6; k++) pil += '<rect x="' + (162 + k * 24) + '" y="410" width="13" height="40" rx="6.5" fill="var(--mid)" fill-opacity=".9"/>';
    o += '<g class="l-mid"><path d="' + MID + '" fill="url(#' + p + 'gm)"/>' +
      '<g clip-path="url(#' + p + 'cm)"><path d="M90 428C220 440 330 414 452 428C574 444 702 440 970 408" stroke="#000" stroke-opacity=".1" stroke-width="10" fill="none"/>' +
      '<path d="M90 422C220 434 330 408 452 422C574 438 702 434 970 402" stroke="#fff" stroke-opacity=".8" stroke-width="2.5" fill="none"/>' +
      '<rect x="146" y="400" width="176" height="58" rx="22" fill="url(#' + p + 'gs)"/>' + pil +
      '<rect x="146" y="400" width="176" height="58" rx="22" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>' +
      '<path d="M700 450L900 440" stroke="var(--c3)" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M78 368C160 382 280 386 420 388C600 390 820 384 944 372" stroke="#fff" stroke-width="3" fill="none"/></g></g>';
    return o + '</svg>';
  }
  W.ODRAZ_SHOE = svg;
})(window);
