/* The pictures of TollRoll's empty cards, in GlimStone's house style (styles/glim-art.css).
 * empty(kind, title) draws one over its title, as GlimStone's empty state stands. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TollRollArt = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PICTURES = {
    // Outside a fortress: a gatehouse with its gate shut and a key beside it.
    fortress:
      '<svg viewBox="26 24 172 112" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="wall" class="glim-art-l1"><clipPath id="glim-fc-empty-c1"><path d="M34 50Q34 44 40 44H52V36Q52 32 56 32H66Q70 32 70 36V44H90V36Q90 32 94 32H106Q110 32 110 36V44H130V36Q130 32 134 32H144Q148 32 148 36V44H150Q156 44 156 50V128H34Z"/></clipPath><path d="M34 50Q34 44 40 44H52V36Q52 32 56 32H66Q70 32 70 36V44H90V36Q90 32 94 32H106Q110 32 110 36V44H130V36Q130 32 134 32H144Q148 32 148 36V44H150Q156 44 156 50V128H34Z" class="glim-art-fill-stone-shade"/><path d="M34 32H156L34 128Z" clip-path="url(#glim-fc-empty-c1)" class="glim-art-fill-stone"/></g>' +
      '<g data-part="gate" class="glim-art-l2"><path d="M70 128V94Q70 70 95 70Q120 70 120 94V128Z" class="glim-art-fill-deep"/><rect x="81" y="80" width="5" height="48" rx="2.5" class="glim-art-fill-detail"/><rect x="92.5" y="72" width="5" height="56" rx="2.5" class="glim-art-fill-detail"/><rect x="104" y="80" width="5" height="48" rx="2.5" class="glim-art-fill-detail"/><rect x="72" y="98" width="46" height="5" rx="2.5" class="glim-art-fill-detail"/><circle cx="52" cy="66" r="5" class="glim-art-fill-detail"/><circle cx="138" cy="66" r="5" class="glim-art-fill-detail"/></g>' +
      '<g data-part="key" class="glim-art-l3"><g class="glim-art-pop glim-art-idle"><circle cx="174" cy="74" r="16" class="glim-art-fill-accent-shade"/><path d="M162.69 85.31A16 16 0 0 1 185.31 62.69Z" class="glim-art-fill-accent"/><circle cx="174" cy="74" r="6" class="glim-art-fill-deep"/><rect x="168" y="86" width="12" height="44" rx="6" class="glim-art-fill-accent-shade"/><path d="M179.19 88.98A6 6 0 0 0 174 86H174A6 6 0 0 0 168 92V124A6 6 0 0 0 168.81 127.02Z" class="glim-art-fill-accent"/><rect x="180" y="110" width="12" height="7" rx="3" class="glim-art-fill-accent-shade"/><path d="M190.87 110.66A3 3 0 0 0 189 110H183A3 3 0 0 0 180 113V114A3 3 0 0 0 181.13 116.34Z" class="glim-art-fill-accent"/><rect x="180" y="121" width="9" height="7" rx="3" class="glim-art-fill-accent-shade"/><path d="M188.01 121.77A3 3 0 0 0 186 121H183A3 3 0 0 0 180 124V125A3 3 0 0 0 180.99 127.23Z" class="glim-art-fill-accent"/></g></g>' +
      '</svg>',
    // Nothing in the log yet: a log sheet with only its first lines written.
    log:
      '<svg viewBox="46 6 115 136" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="sheet" class="glim-art-l1"><clipPath id="trl-art-log-c1"><path d="M52 21Q52 12 61 12H119.2L148 40.8V127Q148 136 139 136H61Q52 136 52 127Z"/></clipPath><path d="M52 21Q52 12 61 12H119.2L148 40.8V127Q148 136 139 136H61Q52 136 52 127Z" class="glim-art-fill-stone-shade"/><path d="M52 12H148L52 136Z" clip-path="url(#trl-art-log-c1)" class="glim-art-fill-stone"/><path d="M119.2 12L148 40.8H127.2Q119.2 40.8 119.2 32.8Z" class="glim-art-fill-detail"/></g>' +
      '<g data-part="lines" class="glim-art-l2"><rect x="66" y="34" width="34" height="8" rx="4" class="glim-art-fill-accent"/><rect x="66" y="56" width="62" height="6" rx="3" class="glim-art-fill-detail"/><rect x="66" y="72" width="48" height="6" rx="3" class="glim-art-fill-detail"/></g>' +
      '<g data-part="pen" class="glim-art-l3"><g class="glim-art-pop glim-art-idle"><g transform="rotate(-38 132 104)"><rect x="124" y="70" width="16" height="56" rx="6" class="glim-art-fill-accent-shade"/><path d="M139.16 72.94A6 6 0 0 0 134 70H130A6 6 0 0 0 124 76V120A6 6 0 0 0 124.84 123.06Z" class="glim-art-fill-accent"/><path d="M124 126H140L132 140Z" class="glim-art-fill-stone"/><circle cx="132" cy="136.5" r="2.5" class="glim-art-fill-deep"/></g></g></g>' +
      '</svg>',
    // Nothing open: a list with every line ticked and the green seal.
    open:
      '<svg viewBox="40 6 139 138" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="sheet" class="glim-art-l1"><clipPath id="trl-art-open-c1"><path d="M46 21Q46 12 55 12H113.2L142 40.8V127Q142 136 133 136H55Q46 136 46 127Z"/></clipPath><path d="M46 21Q46 12 55 12H113.2L142 40.8V127Q142 136 133 136H55Q46 136 46 127Z" class="glim-art-fill-stone-shade"/><path d="M46 12H142L46 136Z" clip-path="url(#trl-art-open-c1)" class="glim-art-fill-stone"/><path d="M113.2 12L142 40.8H121.2Q113.2 40.8 113.2 32.8Z" class="glim-art-fill-detail"/></g>' +
      '<g data-part="lines" class="glim-art-l2"><path d="M60 44l5 5l9 -10" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" class="glim-art-stroke-ok"/><rect x="82" y="42" width="44" height="6" rx="3" class="glim-art-fill-detail"/><path d="M60 66l5 5l9 -10" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" class="glim-art-stroke-ok"/><rect x="82" y="64" width="36" height="6" rx="3" class="glim-art-fill-detail"/><path d="M60 88l5 5l9 -10" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" class="glim-art-stroke-ok"/><rect x="82" y="86" width="28" height="6" rx="3" class="glim-art-fill-detail"/></g>' +
      '<g data-part="seal" class="glim-art-l3"><g class="glim-art-pop"><circle cx="138" cy="112" r="26" class="glim-art-fill-ok-shade"/><path d="M119.62 130.38A26 26 0 0 1 156.38 93.62Z" class="glim-art-fill-ok"/></g></g>' +
      '<g data-part="check" class="glim-art-l4"><g class="glim-art-draw"><path d="M126.86 112.62L134.9 120.67L149.76 103.95" pathLength="1" fill="none" stroke-width="5.57" stroke-linecap="round" stroke-linejoin="round" class="glim-art-stroke-on-ok"/></g></g>' +
      '<g data-part="glint-1" class="glim-art-l5"><g class="glim-art-pop glim-art-twinkle"><path d="M164 71Q164 80 173 80Q164 80 164 89Q164 80 155 80Q164 80 164 71Z" class="glim-art-fill-accent"/></g></g>' +
      '<g data-part="glint-2" class="glim-art-l6"><g class="glim-art-pop glim-art-twinkle"><path d="M152 58Q152 64 158 64Q152 64 152 70Q152 64 146 64Q152 64 152 58Z" class="glim-art-fill-accent"/></g></g>' +
      '</svg>',
    // No other device yet: this server alone, a free place beside it.
    alone:
      '<svg viewBox="28 28 152 114" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="server" class="glim-art-l1"><rect x="42" y="126" width="14" height="10" rx="4" class="glim-art-fill-stone-shade"/><path d="M54.63 126.98A4 4 0 0 0 52 126H46A4 4 0 0 0 42 130V132A4 4 0 0 0 43.37 135.02Z" class="glim-art-fill-stone"/><rect x="80" y="126" width="14" height="10" rx="4" class="glim-art-fill-stone-shade"/><path d="M92.63 126.98A4 4 0 0 0 90 126H84A4 4 0 0 0 80 130V132A4 4 0 0 0 81.37 135.02Z" class="glim-art-fill-stone"/><rect x="34" y="34" width="68" height="96" rx="9" class="glim-art-fill-stone-shade"/><path d="M99.8 37.1A9 9 0 0 0 93 34H43A9 9 0 0 0 34 43V121A9 9 0 0 0 36.2 126.9Z" class="glim-art-fill-stone"/><rect x="43" y="45" width="50" height="16" rx="5" class="glim-art-fill-deep"/><rect x="49" y="51" width="22" height="4" rx="2" class="glim-art-fill-detail"/><circle cx="84" cy="53" r="3" class="glim-art-fill-ok"/><rect x="43" y="69" width="50" height="16" rx="5" class="glim-art-fill-deep"/><rect x="49" y="75" width="22" height="4" rx="2" class="glim-art-fill-detail"/><circle cx="84" cy="77" r="3" class="glim-art-fill-ok"/><rect x="43" y="93" width="50" height="16" rx="5" class="glim-art-fill-deep"/><rect x="49" y="99" width="22" height="4" rx="2" class="glim-art-fill-detail"/><circle cx="84" cy="101" r="3" class="glim-art-fill-ok"/><rect x="44" y="116" width="48" height="5" rx="2.5" class="glim-art-fill-detail"/></g>' +
      '<g data-part="place" class="glim-art-l2"><rect x="118" y="46" width="56" height="86" rx="9" fill="none" stroke-width="4" stroke-dasharray="9 8" class="glim-art-stroke-detail"/><path d="M106 88H116" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="glim-art-stroke-detail"/></g>' +
      '<g data-part="add" class="glim-art-l3"><g class="glim-art-pop glim-art-idle"><clipPath id="trl-art-alone-c1"><path d="M141.5 75H150.5V83.5H159V92.5H150.5V101H141.5V92.5H133V83.5H141.5Z"/></clipPath><path d="M141.5 75H150.5V83.5H159V92.5H150.5V101H141.5V92.5H133V83.5H141.5Z" class="glim-art-fill-accent-shade"/><path d="M133 75H159L133 101Z" clip-path="url(#trl-art-alone-c1)" class="glim-art-fill-accent"/></g></g>' +
      '</svg>',
    // No rules yet: an empty rule list waiting for its first line.
    rules:
      '<svg viewBox="38 6 125 136" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="sheet" class="glim-art-l1"><clipPath id="trl-art-rules-c1"><path d="M44 21Q44 12 53 12H111.2L140 40.8V127Q140 136 131 136H53Q44 136 44 127Z"/></clipPath><path d="M44 21Q44 12 53 12H111.2L140 40.8V127Q140 136 131 136H53Q44 136 44 127Z" class="glim-art-fill-stone-shade"/><path d="M44 12H140L44 136Z" clip-path="url(#trl-art-rules-c1)" class="glim-art-fill-stone"/><path d="M111.2 12L140 40.8H119.2Q111.2 40.8 111.2 32.8Z" class="glim-art-fill-detail"/></g>' +
      '<g data-part="lines" class="glim-art-l2"><circle cx="62" cy="46" r="4.5" class="glim-art-fill-accent"/><rect x="74" y="43" width="46" height="6" rx="3" class="glim-art-fill-detail"/><circle cx="62" cy="68" r="4.5" class="glim-art-fill-accent"/><rect x="74" y="65" width="36" height="6" rx="3" class="glim-art-fill-detail"/><circle cx="62" cy="90" r="4.5" class="glim-art-fill-accent"/><rect x="74" y="87" width="26" height="6" rx="3" class="glim-art-fill-detail"/></g>' +
      '<g data-part="add" class="glim-art-l3"><g class="glim-art-pop glim-art-idle"><clipPath id="trl-art-rules-c2"><path d="M139.5 99H148.5V107.5H157V116.5H148.5V125H139.5V116.5H131V107.5H139.5Z"/></clipPath><path d="M139.5 99H148.5V107.5H157V116.5H148.5V125H139.5V116.5H131V107.5H139.5Z" class="glim-art-fill-accent-shade"/><path d="M131 99H157L131 125Z" clip-path="url(#trl-art-rules-c2)" class="glim-art-fill-accent"/></g></g>' +
      '</svg>',
    // Nothing to suggest: the server with the green seal.
    advice:
      '<svg viewBox="52 28 129 114" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="server" class="glim-art-l1"><rect x="66" y="126" width="14" height="10" rx="4" class="glim-art-fill-stone-shade"/><path d="M78.63 126.98A4 4 0 0 0 76 126H70A4 4 0 0 0 66 130V132A4 4 0 0 0 67.37 135.02Z" class="glim-art-fill-stone"/><rect x="104" y="126" width="14" height="10" rx="4" class="glim-art-fill-stone-shade"/><path d="M116.63 126.98A4 4 0 0 0 114 126H108A4 4 0 0 0 104 130V132A4 4 0 0 0 105.37 135.02Z" class="glim-art-fill-stone"/><rect x="58" y="34" width="68" height="96" rx="9" class="glim-art-fill-stone-shade"/><path d="M123.8 37.1A9 9 0 0 0 117 34H67A9 9 0 0 0 58 43V121A9 9 0 0 0 60.2 126.9Z" class="glim-art-fill-stone"/><rect x="67" y="45" width="50" height="16" rx="5" class="glim-art-fill-deep"/><rect x="73" y="51" width="22" height="4" rx="2" class="glim-art-fill-detail"/><circle cx="108" cy="53" r="3" class="glim-art-fill-ok"/><rect x="67" y="69" width="50" height="16" rx="5" class="glim-art-fill-deep"/><rect x="73" y="75" width="22" height="4" rx="2" class="glim-art-fill-detail"/><circle cx="108" cy="77" r="3" class="glim-art-fill-ok"/><rect x="67" y="93" width="50" height="16" rx="5" class="glim-art-fill-deep"/><rect x="73" y="99" width="22" height="4" rx="2" class="glim-art-fill-detail"/><circle cx="108" cy="101" r="3" class="glim-art-fill-ok"/><rect x="68" y="116" width="48" height="5" rx="2.5" class="glim-art-fill-detail"/></g>' +
      '<g data-part="seal" class="glim-art-l2"><g class="glim-art-pop"><circle cx="138" cy="108" r="28" class="glim-art-fill-ok-shade"/><path d="M118.2 127.8A28 28 0 0 1 157.8 88.2Z" class="glim-art-fill-ok"/></g></g>' +
      '<g data-part="check" class="glim-art-l3"><g class="glim-art-draw"><path d="M126 108.67L134.67 117.33L150.67 99.33" pathLength="1" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" class="glim-art-stroke-on-ok"/></g></g>' +
      '<g data-part="glint-1" class="glim-art-l4"><g class="glim-art-pop glim-art-twinkle"><path d="M166 65Q166 74 175 74Q166 74 166 83Q166 74 157 74Q166 74 166 65Z" class="glim-art-fill-accent"/></g></g>' +
      '<g data-part="glint-2" class="glim-art-l5"><g class="glim-art-pop glim-art-twinkle"><path d="M152 52Q152 58 158 58Q152 58 152 64Q152 58 146 58Q152 58 152 52Z" class="glim-art-fill-accent"/></g></g>' +
      '</svg>',
    // No app reports a status yet: a board of apps with their lamps dark and the flag waiting.
    apps:
      '<svg viewBox="28 4 140 136" class="glim-art glim-art-scene" focusable="false">' +
      '<g data-part="board" class="glim-art-l1"><rect x="128" y="10" width="6" height="40" rx="3" class="glim-art-fill-stone-shade"/><path d="M133.73 11.77A3 3 0 0 0 131 10H131A3 3 0 0 0 128 13V47A3 3 0 0 0 128.27 48.23Z" class="glim-art-fill-stone"/><rect x="34" y="46" width="112" height="88" rx="12" class="glim-art-fill-stone-shade"/><path d="M142.05 49.1A12 12 0 0 0 134 46H46A12 12 0 0 0 34 58V122A12 12 0 0 0 37.95 130.9Z" class="glim-art-fill-stone"/><rect x="46" y="58" width="44" height="30" rx="6" class="glim-art-fill-deep"/><rect x="53" y="66" width="14" height="14" rx="4" class="glim-art-fill-stone-shade"/><path d="M65.83 67.17A4 4 0 0 0 63 66H57A4 4 0 0 0 53 70V76A4 4 0 0 0 54.17 78.83Z" class="glim-art-fill-stone"/><circle cx="80" cy="73" r="4" class="glim-art-fill-detail"/><rect x="90" y="58" width="44" height="30" rx="6" class="glim-art-fill-deep"/><rect x="97" y="66" width="14" height="14" rx="4" class="glim-art-fill-stone-shade"/><path d="M109.83 67.17A4 4 0 0 0 107 66H101A4 4 0 0 0 97 70V76A4 4 0 0 0 98.17 78.83Z" class="glim-art-fill-stone"/><circle cx="124" cy="73" r="4" class="glim-art-fill-detail"/><rect x="46" y="96" width="44" height="30" rx="6" class="glim-art-fill-deep"/><rect x="53" y="104" width="14" height="14" rx="4" class="glim-art-fill-stone-shade"/><path d="M65.83 105.17A4 4 0 0 0 63 104H57A4 4 0 0 0 53 108V114A4 4 0 0 0 54.17 116.83Z" class="glim-art-fill-stone"/><circle cx="80" cy="111" r="4" class="glim-art-fill-detail"/><rect x="90" y="96" width="44" height="30" rx="6" class="glim-art-fill-deep"/><rect x="97" y="104" width="14" height="14" rx="4" class="glim-art-fill-stone-shade"/><path d="M109.83 105.17A4 4 0 0 0 107 104H101A4 4 0 0 0 97 108V114A4 4 0 0 0 98.17 116.83Z" class="glim-art-fill-stone"/><circle cx="124" cy="111" r="4" class="glim-art-fill-detail"/></g>' +
      '<g data-part="flag" class="glim-art-l2"><g class="glim-art-pop glim-art-idle"><clipPath id="trl-art-apps-c1"><path d="M134 14L162 22L134 30Z"/></clipPath><path d="M134 14L162 22L134 30Z" class="glim-art-fill-accent-shade"/><path d="M134 14H162L134 30Z" clip-path="url(#trl-art-apps-c1)" class="glim-art-fill-accent"/></g></g>' +
      '</svg>'
  };

  function empty(kind, title) {
    var box = document.createElement('div');
    box.className = 'glim-empty';
    var art = document.createElement('span');
    art.className = 'glim-empty-art';
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = PICTURES[kind];
    box.appendChild(art);
    var p = document.createElement('p');
    p.className = 'glim-empty-title';
    p.textContent = title;
    box.appendChild(p);
    return box;
  }

  return { pictures: PICTURES, empty: empty };
});
