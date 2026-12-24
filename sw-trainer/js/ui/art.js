/* The app's drawings: a small ladybug (the friendly kind of bug) that studies along, one scene for each state of the plan.
   Every scene is an inline SVG in the theme's own colours (css/app.css, --art-*), so it follows light, dark and black. They are
   decoration: hidden from screen readers, and nothing is said by a picture only. */
(function (root) {
  'use strict';
  var BI = root.BI = root.BI || {};

  function g(x, y, s, inner, r) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' + (r ? ' rotate(' + r + ')' : '') + '">' + inner + '</g>'; }
  /**
   * The ladybug, about 100 wide and 112 high, its feet near y = 104. eyes: open | closed | happy | look (to the side).
   * arms: down | up | out (a hand each side) | none.
   */
  function bug(o) {
    o = o || {};
    var eyes = o.eyes || 'open', arms = o.arms || 'down', h = '';
    h += '<g class="a-line" stroke-width="5"><path d="M34 88 L26 101"/><path d="M66 88 L74 101"/></g>';
    if (arms === 'down') h += '<g class="a-line" stroke-width="5"><path d="M18 62 Q8 68 7 79"/><path d="M82 62 Q92 68 93 79"/></g>';
    if (arms === 'up') h += '<g class="a-line" stroke-width="5"><path d="M19 58 Q5 48 5 30"/><path d="M81 58 Q95 48 95 30"/></g>';
    if (arms === 'out') h += '<g class="a-line" stroke-width="5"><path d="M18 62 Q6 62 -3 56"/><path d="M82 62 Q94 62 103 56"/></g>';
    h += '<ellipse class="a-shell" cx="50" cy="66" rx="36" ry="30"/><path class="a-shell2" d="M50 96 A36 30 0 0 0 86 66 Q86 60 84 56 Q76 86 50 96 Z"/>';
    h += '<path class="a-line" stroke-width="3" d="M50 40 V96"/>';
    h += '<g class="a-ink"><circle cx="32" cy="60" r="5.5"/><circle cx="68" cy="60" r="5.5"/><circle cx="36" cy="79" r="4.5"/><circle cx="64" cy="79" r="4.5"/></g>';
    h += '<g class="a-ant"><g class="a-line" stroke-width="3.5"><path d="M38 17 Q35 6 27 4"/><path d="M62 17 Q65 6 73 4"/></g><g class="a-ink"><circle cx="26" cy="4" r="3.6"/><circle cx="74" cy="4" r="3.6"/></g></g>';
    h += '<ellipse class="a-ink" cx="50" cy="31" rx="27" ry="20"/>';
    if (eyes === 'closed') h += '<g class="a-eyeline"><path d="M33 31 Q39 36 45 31"/><path d="M55 31 Q61 36 67 31"/></g>';
    else if (eyes === 'happy') h += '<g class="a-eyeline"><path d="M33 32 Q39 24 45 32"/><path d="M55 32 Q61 24 67 32"/></g>';
    else {
      var dx = eyes === 'look' ? 2.4 : 0;
      h += '<g class="a-eyes"><g class="a-white"><circle cx="39" cy="29" r="7.6"/><circle cx="61" cy="29" r="7.6"/></g><g class="a-pupil"><circle cx="' + (40 + dx) + '" cy="30" r="3.6"/><circle cx="' + (60 + dx) + '" cy="30" r="3.6"/></g></g>';
    }
    h += '<g class="a-cheek"><circle cx="31" cy="39" r="3.4"/><circle cx="69" cy="39" r="3.4"/></g>';
    h += eyes === 'closed' ? '<path class="a-eyeline" d="M46 42 Q50 44 54 42"/>' : '<path class="a-eyeline" d="M43 40 Q50 47 57 40"/>';
    return h;
  }
  function star(x, y, s) { return g(x, y, s, '<path class="a-sun a-star" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z"/>'); }
  function tick(x, y, s) { return g(x, y, s, '<circle class="a-ok" r="9"/><path class="a-tick" d="M-4 0 L-1 3.4 L4.4 -3"/>'); }
  function ground(w, y) { return '<path class="a-ground" d="M8 ' + y + ' H' + (w - 8) + '"/>'; }
  function flag(x, y, s) { return g(x, y, s, '<path class="a-line" stroke-width="4" d="M0 0 V-46"/><path class="a-accent" d="M2 -46 L30 -38 L2 -28 Z"/>'); }

  var SCENES = {
    // the road from the first day to the flag
    start: { w: 260, h: 150, d: function () {
      return '<circle class="a-sun" cx="214" cy="34" r="15"/><path class="a-hill2" d="M96 128 Q168 40 252 128 Z"/><path class="a-hill" d="M8 128 Q70 78 150 128 Z"/>' + ground(260, 128) +
        '<path class="a-road" d="M84 126 Q120 112 146 116 T186 96 T178 76"/><path class="a-roadline" d="M84 126 Q120 112 146 116 T186 96 T178 76"/>' + flag(178, 78, 0.72) + star(120, 34, 1) + star(150, 56, 0.7) +
        g(18, 50, 0.76, '<path class="a-bag" d="M8 52 Q-6 54 -4 76 Q-3 88 12 86 L20 60 Z"/>' + bug({ arms: 'out' }));
    } },
    // at the desk
    study: { w: 220, h: 150, d: function () {
      return '<circle class="a-soft" cx="110" cy="76" r="62"/>' + star(34, 36, 1.1) + star(190, 52, 0.9) + g(60, 14, 1, bug({ arms: 'none', eyes: 'open' })) +
        '<rect class="a-screen" x="66" y="80" width="88" height="46" rx="6"/><g class="a-code"><path d="M78 94 H104"/><path d="M78 104 H118"/><path d="M78 114 H98"/></g>' + tick(136, 103, 0.95) +
        '<path class="a-desk" d="M18 130 H202"/><path class="a-base" d="M56 126 H164 L170 131 H50 Z"/>' + g(182, 108, 1, '<path class="a-cup" d="M-9 0 H9 V14 Q9 20 3 20 H-3 Q-9 20 -9 14 Z"/><path class="a-line" stroke-width="2.6" d="M9 4 Q16 5 15 10 Q14 14 9 14"/><path class="a-steam" d="M-3 -6 Q-6 -10 -3 -14 M4 -6 Q1 -10 4 -14"/>');
    } },
    // the review day: cards
    review: { w: 220, h: 150, d: function () {
      return '<circle class="a-soft" cx="100" cy="76" r="62"/>' + ground(220, 130) + g(34, 24, 1, bug({ arms: 'out', eyes: 'look' })) +
        g(150, 78, 1, '<rect class="a-card2" x="-14" y="-30" width="42" height="56" rx="6" transform="rotate(-16)"/>') + g(158, 78, 1, '<rect class="a-card1" x="-14" y="-30" width="42" height="56" rx="6" transform="rotate(4)"/>') +
        g(168, 80, 1, '<g transform="rotate(20)"><rect class="a-card" x="-14" y="-30" width="42" height="56" rx="6"/><path class="a-code2" d="M-5 -16 H18 M-5 -6 H12"/></g>') + tick(176, 92, 0.9) + star(28, 34, 1) + star(196, 30, 0.8);
    } },
    // the day off: asleep under the moon
    rest: { w: 220, h: 150, d: function () {
      return '<circle class="a-night" cx="110" cy="76" r="64"/><path class="a-moon" transform="translate(22 -8)" d="M150 22 A24 24 0 1 0 172 58 A19 19 0 0 1 150 22 Z"/>' + star(58, 36, 0.9) + star(98, 22, 0.6) + star(192, 92, 0.6) + ground(220, 132) +
        g(48, 42, 0.86, bug({ arms: 'none', eyes: 'closed' })) + '<path class="a-blanket" d="M44 132 Q46 92 92 92 Q140 92 142 132 Z"/><path class="a-blanket2" d="M58 104 Q92 92 128 104"/>' +
        '<g class="a-z"><path d="M132 74 H142 L132 86 H142"/><path d="M144 58 H151 L144 67 H151"/></g>';
    } },
    // the exam weeks
    exam: { w: 220, h: 150, d: function () {
      var row = function (y, on) { return '<circle class="' + (on ? 'a-ok' : 'a-ring') + '" cx="134" cy="' + y + '" r="6"/>' + (on ? '<path class="a-tick" stroke-width="2" d="M131 ' + y + ' l2.2 2.4 l4 -4.6"/>' : '') + '<path class="a-code2" d="M147 ' + y + ' H178"/>'; };
      return '<circle class="a-soft" cx="104" cy="76" r="62"/>' + ground(220, 130) + g(24, 24, 1, bug({ arms: 'out', eyes: 'look' })) + '<rect class="a-card" x="120" y="28" width="70" height="98" rx="7"/><path class="a-code2" d="M134 44 H164"/>' + row(62) + row(80, 1) + row(98) + row(114) +
        g(196, 104, 0.95, '<g transform="rotate(-128)"><rect class="a-sun" x="-4" y="-34" width="8" height="30" rx="2"/><path class="a-ink" d="M-4 -4 L0 6 L4 -4 Z"/></g>') + star(204, 30, 0.9);
    } },
    // everything ticked, or the end of the plan
    done: { w: 220, h: 150, d: function () {
      var bits = [[30, 30, 'a-accent', 20], [58, 18, 'a-sun', -15], [168, 20, 'a-shell', 30], [194, 44, 'a-accent', -30], [22, 66, 'a-shell', 50], [200, 84, 'a-sun', 12], [88, 12, 'a-ok', 40], [138, 12, 'a-accent', 10]];
      return '<circle class="a-soft" cx="110" cy="78" r="60"/>' + bits.map(function (b) { return '<g class="a-bit"><rect class="' + b[2] + '" x="-4" y="-2.5" width="9" height="5" rx="1.5" transform="translate(' + b[0] + ' ' + b[1] + ') rotate(' + b[3] + ')"/></g>'; }).join('') + ground(220, 132) +
        '<path class="a-hill" d="M52 132 Q110 104 168 132 Z"/>' + g(62, 18, 0.96, bug({ arms: 'up', eyes: 'happy' })) + flag(156, 58, 0.7) + star(44, 48, 1.1) + star(178, 66, 1);
    } },
    // building a plan of one's own out of days
    build: { w: 240, h: 150, d: function () {
      var cell = function (x, y, c, on) { return '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="26" height="24" rx="5"/>' + (on ? '<path class="a-tick" stroke-width="2.4" d="M' + (x + 7) + ' ' + (y + 12) + ' l4 4.4 l8 -9"/>' : ''); };
      return '<circle class="a-soft" cx="92" cy="78" r="62"/>' + ground(240, 132) + '<rect class="a-card" x="122" y="26" width="106" height="100" rx="9"/><path class="a-accent" d="M122 35 Q122 26 131 26 H219 Q228 26 228 35 V44 H122 Z"/>' +
        cell(130, 52, 'a-ok', 1) + cell(162, 52, 'a-ok', 1) + cell(194, 52, 'a-card1') + cell(130, 82, 'a-ok', 1) + '<rect class="a-slot" x="162" y="82" width="26" height="24" rx="5"/>' + cell(194, 82, 'a-card1') + g(30, 26, 1, bug({ arms: 'out' })) + g(150, 88, 1, '<g transform="rotate(-14)"><rect class="a-sun" x="2" y="0" width="26" height="24" rx="5"/></g>') + star(24, 40, 1);
    } },
    // reading: the library, the lessons
    read: { w: 220, h: 150, d: function () {
      return '<circle class="a-soft" cx="110" cy="76" r="62"/>' + ground(220, 132) + star(30, 40, 1) + star(194, 34, 0.8) + g(60, 14, 1, bug({ arms: 'none' })) +
        '<path class="a-accent" d="M50 88 Q82 76 110 90 Q138 76 170 88 V130 Q138 118 110 132 Q82 118 50 130 Z"/><path class="a-page" d="M58 88 Q84 80 108 93 V124 Q84 112 58 120 Z"/><path class="a-page" d="M162 88 Q136 80 112 93 V124 Q136 112 162 120 Z"/>' +
        '<path class="a-code2" stroke-width="3" d="M67 97 Q82 93 99 100 M67 107 Q82 103 99 110 M153 97 Q138 93 121 100 M153 107 Q138 103 121 110"/>';
    } },
    // speaking aloud: the drills
    speak: { w: 220, h: 150, d: function () {
      return '<circle class="a-soft" cx="104" cy="76" r="62"/>' + ground(220, 132) + g(30, 26, 1, bug({ arms: 'out', eyes: 'happy' })) + '<g class="a-line" stroke-width="4"><path d="M150 100 V126"/><path d="M138 128 H162"/><path d="M137 78 Q137 98 150 98 Q163 98 163 78"/></g><rect class="a-sun" x="141" y="54" width="18" height="36" rx="9"/>' +
        '<g class="a-wave"><path class="a-sound" d="M176 62 Q184 72 176 84"/><path class="a-sound" d="M187 54 Q200 72 187 92"/></g>' + star(24, 38, 0.9);
    } },
    // the tests written by hand: a list being filled
    list: { w: 220, h: 150, d: function () {
      var row = function (y, w, on) { return '<rect class="' + (on ? 'a-ok' : 'a-card1') + '" x="126" y="' + (y - 7) + '" width="14" height="14" rx="4"/>' + (on ? '<path class="a-tick" stroke-width="2.2" d="M129.5 ' + y + ' l2.6 2.8 l4.6 -5.2"/>' : '') + '<path class="a-code2" d="M148 ' + y + ' H' + w + '"/>'; };
      return '<circle class="a-soft" cx="104" cy="76" r="62"/>' + ground(220, 132) + g(24, 26, 1, bug({ arms: 'out', eyes: 'look' })) + '<rect class="a-card" x="114" y="30" width="84" height="98" rx="8"/><path class="a-line" stroke-width="5" d="M142 30 H170"/>' + row(52, 186, 1) + row(72, 178, 1) + row(92, 186, 1) + row(112, 170) + star(30, 36, 1);
    } },
    // a bug report: something is wrong on this page
    report: { w: 220, h: 150, d: function () {
      return '<circle class="a-soft" cx="104" cy="76" r="62"/>' + ground(220, 132) + '<rect class="a-card" x="112" y="34" width="88" height="82" rx="8"/><path class="a-accent" d="M112 42 Q112 34 120 34 H192 Q200 34 200 42 V50 H112 Z"/><g class="a-white"><circle cx="122" cy="42" r="2.6"/><circle cx="131" cy="42" r="2.6"/></g>' +
        '<path class="a-sun" d="M156 60 L175 92 Q176 95 173 95 H139 Q136 95 137 92 Z"/><path class="a-line" stroke-width="4" d="M156 71 V81"/><circle class="a-ink" cx="156" cy="88" r="2.4"/><path class="a-code2" d="M126 106 H184"/>' +
        g(16, 26, 1, bug({ arms: 'out', eyes: 'look' })) + star(26, 36, 1);
    } },
    // the numbers: how far along
    chart: { w: 220, h: 150, d: function () {
      return '<circle class="a-soft" cx="104" cy="76" r="62"/>' + ground(220, 132) + g(20, 26, 1, bug({ arms: 'out' })) + '<rect class="a-hill" x="124" y="98" width="18" height="33" rx="3"/><rect class="a-accent" x="148" y="78" width="18" height="53" rx="3"/><rect class="a-sun" x="172" y="52" width="18" height="79" rx="3"/>' +
        '<g class="a-line" stroke-width="4"><path d="M126 78 L152 58 L180 32"/><path d="M168 32 H181 V45"/></g>' + star(28, 38, 1);
    } },
    // nothing here yet
    empty: { w: 180, h: 120, d: function () {
      return '<circle class="a-soft" cx="88" cy="60" r="50"/>' + ground(180, 104) + g(36, 22, 0.78, bug({ arms: 'none', eyes: 'look' })) + g(118, 60, 1, '<circle class="a-glass" r="22"/><path class="a-line" stroke-width="7" d="M16 16 L32 32"/><path class="a-shine" d="M-12 -6 Q-9 -14 -1 -15"/>');
    } },
    // one small face, for a line of text
    face: { w: 60, h: 52, d: function () { return g(4, 2, 0.52, bug({ arms: 'none' })); } },
    right: { w: 64, h: 58, d: function () { return g(6, 4, 0.5, bug({ arms: 'up', eyes: 'happy' })); } },
    wrong: { w: 76, h: 58, d: function () { return g(4, 4, 0.5, bug({ arms: 'none', eyes: 'look' })) + g(56, 26, 0.6, '<circle class="a-glass" r="15"/><path class="a-line" stroke-width="6" d="M11 11 L22 22"/>'); } }
  };
  function scene(name, cls) {
    var s = SCENES[name]; if (!s) return '';
    return '<svg class="art' + (cls ? ' ' + cls : '') + '" data-art="' + name + '" viewBox="0 0 ' + s.w + ' ' + s.h + '" width="' + s.w + '" height="' + s.h + '" aria-hidden="true" focusable="false">' + s.d() + '</svg>';
  }
  /** Small line icons, 24 x 24, in the colour of the text beside them: the subjects of a plan. */
  var ICONS = {
    ctfl: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4 V2.8 H15 V4"/><path d="M8.5 13 l2.4 2.6 l4.6 -5.2"/>',
    practice: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15 L20.5 20.5"/><path d="M8 10.5 H13 M10.5 8 V13"/>',
    api: '<path d="M8 6 L3 12 L8 18"/><path d="M16 6 L21 12 L16 18"/><circle cx="12" cy="12" r="1.4"/>',
    sql: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6 V18 Q5 21 12 21 T19 18 V6"/><path d="M5 12 Q5 15 12 15 T19 12"/>',
    java: '<path d="M5 10 H16 V15 Q16 20 11 20 H10 Q5 20 5 15 Z"/><path d="M16 11.5 Q20 11.5 20 14 T16 16.5"/><path d="M8.5 7 Q7 5 8.5 3 M12.5 7 Q11 5 12.5 3"/>',
    cpp: '<path d="M9 4 Q6 4 6 7 V9.5 Q6 12 3.5 12 Q6 12 6 14.5 V17 Q6 20 9 20"/><path d="M15 4 Q18 4 18 7 V9.5 Q18 12 20.5 12 Q18 12 18 14.5 V17 Q18 20 15 20"/>',
    auto: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8 V4.5"/><circle cx="12" cy="3.6" r="1"/><circle cx="9.3" cy="13" r="1.1"/><circle cx="14.7" cy="13" r="1.1"/><path d="M9.5 16.3 H14.5"/>',
    english: '<path d="M4 5 H20 V16 H11 L7 20 V16 H4 Z"/><path d="M8 9 H16 M8 12.4 H13"/>',
    iq: '<path d="M9 17 H15 M10 20 H14"/><path d="M9.2 17 Q9.2 14.6 7.6 13 A6 6 0 1 1 16.4 13 Q14.8 14.6 14.8 17"/>',
    iti: '<path d="M2.5 9 L12 4.5 L21.5 9 L12 13.5 Z"/><path d="M6.5 11.2 V16 Q12 19.6 17.5 16 V11.2"/><path d="M21.5 9 V15"/>',
    exam: '<path d="M6 3 V21"/><path d="M6 4 H18 L15 8 L18 12 H6"/>', end: '<path d="M8 21 H16 M12 17 V21"/><path d="M7 4 H17 V9 Q17 14 12 14 T7 9 Z"/><path d="M7 6 H4 Q4 10 7.4 10.4 M17 6 H20 Q20 10 16.6 10.4"/>'
  };
  function icon(name) { return ICONS[name] ? '<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>' : ''; }

  BI.art = { scene: scene, icon: icon, bug: bug, names: Object.keys(SCENES), icons: Object.keys(ICONS) };
})(typeof self !== 'undefined' ? self : this);
