/* Zapffass · Vorführung der Siebensegment-Anzeige.
   Zeigt den Ablauf wie am echten Fass: PUSH, PAY, ZAPF, die Milliliter, SAUF. */
(function () {
  'use strict';
  var svg = document.getElementById('anzeige');
  var text = document.getElementById('anzeigeText');
  var schritte = document.querySelectorAll('#schritte li');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';

  // Segmente a b c d e f g einer Stelle, 50 x 92 Einheiten, leicht kursiv.
  var SEG = {
    a: '8,4 42,4 36,10 14,10', b: '43,6 43,44 37,40 37,12', c: '43,48 43,86 37,80 37,52',
    d: '8,88 42,88 36,82 14,82', e: '7,48 13,52 13,80 7,86', f: '7,6 13,12 13,40 7,44',
    g: '9,46 14,42 36,42 41,46 36,50 14,50'
  };
  var ZEICHEN = {
    '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg',
    '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', 'P': 'abefg', 'A': 'abcefg', 'Y': 'bcdfg',
    'U': 'bcdef', 'S': 'acdfg', 'H': 'bcefg', 'Z': 'abdeg', 'F': 'aefg', ' ': ''
  };
  var stellen = [];
  for (var i = 0; i < 4; i++) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', 'translate(' + (16 + i * 64) + ',14) skewX(-6)');
    var segs = {};
    Object.keys(SEG).forEach(function (k) {
      var p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', SEG[k]);
      p.setAttribute('fill', '#3a1714');
      g.appendChild(p);
      segs[k] = p;
    });
    svg.appendChild(g);
    stellen.push(segs);
  }
  function zeige(wort) {
    wort = (wort + '    ').slice(0, 4);
    for (var i = 0; i < 4; i++) {
      var an = ZEICHEN[wort[i]] || '';
      Object.keys(stellen[i]).forEach(function (k) {
        var p = stellen[i][k];
        var leuchtet = an.indexOf(k) >= 0;
        p.setAttribute('fill', leuchtet ? '#ff3b2f' : '#3a1714');
        p.setAttribute('filter', leuchtet ? 'url(#gluehen)' : '');
      });
    }
  }
  var defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = '<filter id="gluehen" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  svg.insertBefore(defs, svg.firstChild);

  function schritt(n, satz) {
    schritte.forEach(function (li) { li.classList.toggle('an', li.dataset.schritt === String(n)); });
    if (text) text.textContent = satz;
  }

  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ruhig) { zeige('SAUF'); schritt(0, 'Fertig gezapft: 0,5 Liter, genau bemessen.'); return; }

  var ZIEL = 500;
  var ablauf = [
    function (w) { zeige('PUSH'); schritt(1, 'Bereit: Der Gast drückt die Taste für 0,5 Liter.'); w(2400); },
    function (w) { zeige('PAY '); schritt(2, 'PAY: bezahlen mit Karte oder Handy.'); w(2200); },
    function (w) { zeige('ZAPF'); schritt(3, 'ZAPF: Das Team hat an der Bar freigegeben.'); w(1800); },
    function (w) {
      schritt(4, 'Der Gast zapft selbst, die Anzeige zählt mit.');
      var t0 = performance.now(), dauer = 3200;
      (function tick(t) {
        var anteil = Math.min(1, (t - t0) / dauer);
        var ml = Math.round(15 + (ZIEL - 15) * (1 - Math.pow(1 - anteil, 1.6)));
        zeige(('    ' + ml).slice(-4));
        if (anteil < 1) requestAnimationFrame(tick); else w(900);
      })(t0);
    },
    function (w) { zeige('SAUF'); schritt(4, 'SAUF: Bei 0,5 Litern schließt das Ventil von selbst.'); w(2600); }
  ];
  var i = 0;
  (function weiter() { ablauf[i](function (ms) { i = (i + 1) % ablauf.length; setTimeout(weiter, ms); }); })();
})();
