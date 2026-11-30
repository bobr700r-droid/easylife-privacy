/* Bujarka – ručně kreslené postavičky (SVG). Každá kresba = barevná výplň posunutá o pár px (jako tisk z rizografu) + roztřesená kontura. */
(function () {
  'use strict';
  var INK = '#24122B';
  var C = {
    red: '#D7352A', heart: '#C8314A', purple: '#7A3BA3', green: '#4E9A3C', lime: '#9CCB55', pea: '#B9DA6E',
    orange: '#EE7B2B', pumpkin: '#F08A2C', yellow: '#F6C12E', brown: '#7A4A26', terra: '#C8683A', pink: '#F29AA0', cream: '#FBF0DA'
  };

  /* výplň + linka */
  function sh(d, fill, extra) {
    return '<path d="' + d + '" fill="' + fill + '" transform="translate(4 3)"' + (extra || '') + '/>' +
      '<path d="' + d + '" class="ln"' + (extra || '') + '/>';
  }
  function ln(d, w) { return '<path d="' + d + '" class="ln"' + (w ? ' style="stroke-width:' + w + '"' : '') + '/>'; }

  /* list – kreslí se nahoru od bodu 0,0 (kvůli vlnění kolem řapíku) */
  function leaf(x, y, rot, s, fill, shape) {
    var d = shape === 'round'
      ? 'M0 0 C 22 -6 30 -40 0 -58 C -30 -40 -22 -6 0 0Z'
      : shape === 'thin'
        ? 'M0 0 C 10 -14 12 -40 0 -62 C -12 -40 -10 -14 0 0Z'
        : 'M0 0 C 18 -10 28 -36 2 -62 C -26 -38 -18 -10 0 0Z';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')"><g class="leaf">' +
      sh(d, fill) + ln('M0 -4 C 1 -20 1 -34 0 -46', 3) + '</g></g>';
  }

  /* obličej: oči sledují kurzor (třída eye + pupil) */
  function face(cx, cy, s, mood) {
    s = s || 1; mood = mood || 'smile';
    var ex = 14 * s, out = '<g class="face">';
    [-1, 1].forEach(function (k) {
      var x = cx + k * ex;
      out += '<g class="eye" data-x="' + x + '" data-y="' + cy + '">' +
        '<ellipse cx="' + x + '" cy="' + cy + '" rx="' + 8.5 * s + '" ry="' + 10.5 * s + '" fill="#fff" class="ln" style="fill:#fff;stroke-width:3"/>' +
        '<circle class="pupil" cx="' + x + '" cy="' + (cy + 1) + '" r="' + 4.6 * s + '" fill="' + INK + '"/>' +
        (mood === 'sleepy' ? '<path d="M' + (x - 9 * s) + ' ' + (cy - 1) + ' Q' + x + ' ' + (cy - 14 * s) + ' ' + (x + 9 * s) + ' ' + (cy - 1) + 'Z" fill="' + INK + '" class="lid"/>' : '<ellipse class="lid" cx="' + x + '" cy="' + cy + '" rx="' + 9 * s + '" ry="0" fill="' + INK + '"/>') +
        '</g>';
    });
    if (mood === 'angry') {
      out += ln('M' + (cx - ex - 10 * s) + ' ' + (cy - 16 * s) + ' L' + (cx - ex + 8 * s) + ' ' + (cy - 10 * s), 4);
      out += ln('M' + (cx + ex + 10 * s) + ' ' + (cy - 16 * s) + ' L' + (cx + ex - 8 * s) + ' ' + (cy - 10 * s), 4);
    }
    var my = cy + 17 * s;
    out += '<ellipse cx="' + (cx - ex - 8 * s) + '" cy="' + (my - 3) + '" rx="' + 6 * s + '" ry="' + 3.5 * s + '" fill="' + C.pink + '" opacity=".85"/>';
    out += '<ellipse cx="' + (cx + ex + 8 * s) + '" cy="' + (my - 3) + '" rx="' + 6 * s + '" ry="' + 3.5 * s + '" fill="' + C.pink + '" opacity=".85"/>';
    if (mood === 'grin' || mood === 'goofy') {
      out += '<path d="M' + (cx - 11 * s) + ' ' + (my - 2) + ' Q' + cx + ' ' + (my + 16 * s) + ' ' + (cx + 11 * s) + ' ' + (my - 2) + 'Z" fill="' + INK + '" class="ln" style="fill:' + INK + ';stroke-width:3"/>';
      out += '<path d="M' + (cx - 4 * s) + ' ' + (my + 6 * s) + ' Q' + (cx + 2 * s) + ' ' + (my + (mood === 'goofy' ? 18 : 11) * s) + ' ' + (cx + 7 * s) + ' ' + (my + 5 * s) + 'Z" fill="' + C.pink + '"/>';
    } else if (mood === 'o') {
      out += '<ellipse cx="' + cx + '" cy="' + (my + 3) + '" rx="' + 5 * s + '" ry="' + 6.5 * s + '" fill="' + INK + '"/>';
    } else if (mood === 'angry') {
      out += ln('M' + (cx - 9 * s) + ' ' + (my + 5) + ' Q' + cx + ' ' + (my - 3) + ' ' + (cx + 9 * s) + ' ' + (my + 5), 3.5);
    } else {
      out += ln('M' + (cx - 10 * s) + ' ' + (my - 1) + ' Q' + cx + ' ' + (my + 10 * s) + ' ' + (cx + 10 * s) + ' ' + (my - 1), 3.5);
    }
    return out + '</g>';
  }

  var calyx = 'M100 72 C90 62 74 60 64 66 C74 52 90 54 97 59 C94 47 99 38 108 33 C106 43 106 51 106 58 C114 49 128 49 137 56 C124 58 113 64 105 72 Z';

  var CH = {
    tomato: function () {
      return sh('M100 64 C148 60 176 94 172 130 C168 168 136 188 100 186 C60 188 28 164 30 128 C32 92 56 66 100 64 Z', C.red) +
        ln('M60 96 C52 110 52 124 56 134', 3) +
        '<g class="leaf-top">' + sh(calyx, C.green) + ln('M105 60 C106 50 110 42 117 37', 3.5) + '</g>' +
        face(100, 124, 1, 'smile');
    },
    heart: function () {
      return sh('M100 74 C70 52 30 72 34 114 C38 152 74 184 100 192 C126 184 162 152 166 114 C170 72 130 52 100 74 Z', C.heart) +
        ln('M74 82 C62 108 66 148 88 180', 3) + ln('M128 82 C140 108 136 148 114 180', 3) +
        '<g class="leaf-top">' + sh(calyx, C.green) + '</g>' +
        face(100, 122, 1, 'sleepy');
    },
    kohlrabi: function () {
      return leaf(80, 98, -38, 1, C.green) + leaf(100, 92, 4, 1.15, C.green) + leaf(122, 98, 40, 1, C.green) +
        ln('M80 98 C74 86 70 78 66 72', 4) + ln('M122 98 C128 86 132 78 138 72', 4) +
        sh('M100 92 C140 88 168 114 164 148 C160 178 130 192 100 190 C68 192 38 176 36 146 C34 114 62 94 100 92 Z', C.purple) +
        ln('M46 132 C38 128 32 128 26 132', 3.5) + ln('M154 130 C162 124 168 124 174 128', 3.5) +
        ln('M100 190 C100 198 96 204 92 208', 3) +
        face(100, 140, 1.05, 'grin');
    },
    carrot: function () {
      return leaf(96, 70, -30, .9, C.green, 'thin') + leaf(101, 68, 2, 1.05, C.green, 'thin') + leaf(106, 70, 32, .9, C.green, 'thin') +
        sh('M62 72 C90 62 130 62 140 74 C136 112 118 160 104 198 C100 203 95 201 93 196 C82 160 66 114 62 72 Z', C.orange) +
        ln('M70 104 L84 106', 3) + ln('M118 126 L130 123', 3) + ln('M86 156 L97 158', 3) +
        face(101, 100, .95, 'o');
    },
    pea: function () {
      return ln('M172 96 C184 86 188 72 180 64', 3.5) +
        sh('M26 122 C46 80 150 68 176 96 C170 134 122 162 70 158 C44 156 26 142 26 122 Z', C.lime) +
        sh('M54 118 C80 96 140 88 160 100 C150 122 112 138 74 138 C60 138 52 130 54 118 Z', '#7FB447') +
        '<circle cx="74" cy="122" r="15" fill="' + C.pea + '" class="ln" style="fill:' + C.pea + ';stroke-width:3"/>' +
        '<circle cx="106" cy="116" r="16" fill="' + C.pea + '" class="ln" style="fill:' + C.pea + ';stroke-width:3"/>' +
        '<circle cx="138" cy="106" r="14" fill="' + C.pea + '" class="ln" style="fill:' + C.pea + ';stroke-width:3"/>' +
        face(106, 112, .48, 'smile') + face(74, 119, .42, 'o') + face(138, 103, .42, 'smile');
    },
    pepper: function () {
      return sh('M84 62 C110 56 132 64 134 86 C136 122 124 162 90 192 C84 198 76 194 80 186 C96 158 92 122 76 94 C70 80 72 64 84 62 Z', C.red) +
        ln('M90 72 C100 90 104 120 98 150', 3) +
        '<g class="leaf-top">' + sh('M80 66 C90 54 112 52 124 62 C110 68 94 70 80 66 Z', C.green) + ln('M100 60 C100 46 106 38 118 34', 4) + '</g>' +
        face(106, 100, .85, 'angry');
    },
    pumpkin: function () {
      return '<g class="leaf-top">' + sh('M94 74 C92 58 96 46 106 40 L113 46 C105 52 104 62 107 74 Z', C.brown) + leaf(112, 64, 62, .7, C.green, 'round') + '</g>' +
        sh('M100 72 C150 64 186 92 184 130 C182 168 146 186 100 184 C54 186 18 168 16 130 C14 92 50 64 100 72 Z', C.pumpkin) +
        ln('M62 76 C40 102 42 160 64 180', 3) + ln('M138 76 C160 102 158 160 136 180', 3) +
        ln('M88 74 C80 100 80 152 90 182', 2.5) + ln('M112 74 C120 100 120 152 110 182', 2.5) +
        face(100, 124, 1.15, 'goofy');
    },
    basil: function () {
      return ln('M100 200 C100 168 100 132 100 96', 4) +
        leaf(100, 172, -70, .9, C.lime, 'round') + leaf(100, 168, 70, .9, C.lime, 'round') +
        leaf(100, 132, -58, 1.05, C.lime, 'round') + leaf(100, 128, 58, 1.05, C.lime, 'round') +
        '<g class="leaf-top">' + sh('M100 110 C134 104 140 60 100 26 C60 60 66 104 100 110 Z', '#B6D856') + '</g>' +
        face(100, 70, .8, 'smile');
    },
    mint: function () {
      return ln('M88 120 C84 96 74 78 62 66', 4) + ln('M100 118 C100 90 102 66 104 44', 4) + ln('M112 120 C118 98 130 84 142 74', 4) +
        leaf(62, 66, -40, .8, C.green) + leaf(104, 44, 4, .85, C.green) + leaf(142, 74, 44, .8, C.green) +
        leaf(80, 98, -70, .6, C.green) + leaf(120, 96, 70, .6, C.green) +
        sh('M50 116 L150 116 L148 134 L52 134 Z', C.terra) +
        sh('M58 134 L142 134 L132 194 L68 194 Z', C.terra) +
        face(100, 158, .9, 'sleepy');
    },
    dill: function () {
      var umb = '';
      [[-34, -26], [-18, -40], [0, -46], [18, -40], [34, -26]].forEach(function (p) {
        umb += ln('M100 58 L' + (100 + p[0]) + ' ' + (58 + p[1]), 2.5) + '<circle cx="' + (100 + p[0]) + '" cy="' + (58 + p[1]) + '" r="6" fill="' + C.yellow + '" class="ln" style="fill:' + C.yellow + ';stroke-width:2.5"/>';
      });
      return '<g class="leaf-top">' + umb + ln('M100 58 C100 80 104 96 108 110', 3.5) +
        ln('M102 80 C88 76 80 70 74 60 M90 76 L84 82 M80 68 L72 70', 2.5) + ln('M105 92 C120 88 128 80 134 70 M120 87 L126 94 M128 78 L136 80', 2.5) + '</g>' +
        sh('M62 128 C66 104 136 100 146 122 C156 150 150 182 128 194 C108 204 74 196 64 176 C56 160 58 144 62 128 Z', '#5FA03E') +
        '<circle cx="80" cy="168" r="3" fill="' + INK + '"/><circle cx="132" cy="140" r="3" fill="' + INK + '"/><circle cx="122" cy="180" r="3" fill="' + INK + '"/>' +
        face(104, 140, .9, 'grin');
    },
    calendula: function () {
      var p = '';
      for (var i = 0; i < 12; i++) {
        p += '<g transform="rotate(' + (i * 30 + (i % 2 ? 6 : 0)) + ' 100 84)">' + sh('M100 84 C88 64 90 40 100 30 C110 40 112 64 100 84 Z', i % 2 ? C.orange : C.yellow) + '</g>';
      }
      return ln('M100 120 C98 150 102 176 100 204', 4) + leaf(100, 168, -58, .8, C.green) + leaf(100, 160, 60, .75, C.green) +
        '<g class="leaf-top">' + p + '</g>' +
        sh('M100 56 C120 56 130 70 130 86 C130 104 116 114 100 114 C82 114 70 102 70 86 C70 68 82 56 100 56 Z', '#E8962A') +
        face(100, 84, .8, 'smile');
    },
    sunflower: function () {
      var p = '';
      for (var i = 0; i < 16; i++) {
        p += '<g transform="rotate(' + (i * 22.5) + ' 100 74)">' + sh('M100 74 C90 58 94 34 100 20 C106 34 110 58 100 74 Z', C.yellow) + '</g>';
      }
      return ln('M100 112 C102 150 98 180 100 210', 5) + leaf(100, 176, -62, 1, C.green, 'round') + leaf(100, 152, 64, .9, C.green, 'round') +
        '<g class="leaf-top">' + p + '</g>' +
        sh('M100 42 C122 42 134 56 134 74 C134 94 120 106 100 106 C80 106 66 94 66 74 C66 56 80 42 100 42 Z', C.brown) +
        '<path d="M80 60 l3 3 M118 56 l-2 4 M84 96 l3 -2 M118 94 l-3 -2 M72 78 l3 0 M128 76 l-3 1" class="ln" style="stroke:#E7B04A;stroke-width:3"/>' +
        face(100, 72, .82, 'o');
    },
    chamomile: function () {
      var p = '';
      for (var i = 0; i < 10; i++) p += '<g transform="rotate(' + i * 36 + ' 100 90)">' + sh('M100 90 C92 74 94 56 100 48 C106 56 108 74 100 90 Z', '#fff') + '</g>';
      return ln('M100 110 C100 150 98 180 100 206', 4) + '<g class="leaf-top">' + p + '</g>' +
        sh('M100 72 C112 72 120 80 120 90 C120 102 112 108 100 108 C88 108 80 102 80 90 C80 80 88 72 100 72 Z', C.yellow) + face(100, 88, .55, 'smile');
    }
  };

  /* semínko a klíček pro animaci přidání do košíku */
  var seed = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6 C30 10 32 26 20 34 C8 26 10 10 20 6Z" fill="#B98A4E" transform="translate(2 2)"/><path d="M20 6 C30 10 32 26 20 34 C8 26 10 10 20 6Z" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M20 12 C23 18 23 24 20 28" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/></svg>';

  function svg(name, label, cls) {
    var f = CH[name] || CH.tomato;
    return '<svg class="ill ' + (cls || '') + '" viewBox="0 0 200 212" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + ' focusable="false"><g filter="url(#wob)">' + f() + '</g></svg>';
  }

  window.BUJ_ILL = { svg: svg, seed: seed, colors: C };
})();
