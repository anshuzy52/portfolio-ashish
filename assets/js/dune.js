/* ============================================================
   Dune theme scene — original inline SVG artwork (ornithopter
   and layered dunes). Pairs with assets/css/theme-dune.css.
   Removing both files/links restores the site to its previous
   state.
   ============================================================ */
(function () {
  "use strict";

  if (!document.body || document.querySelector(".dune-scene")) {
    return;
  }

  var scene = document.createElement("div");
  scene.className = "dune-scene";
  scene.setAttribute("aria-hidden", "true");

  scene.innerHTML = [
    /* Ornithopter: original dragonfly-inspired silhouette, four flapping wings. */
    '<div class="dune-ornithopter">',
    '  <div class="dune-ornithopter__bob">',
    '    <svg viewBox="0 0 220 120" focusable="false">',
    '      <g class="dune-orn__wing dune-orn__wing--upper" fill="#2A1620">',
    '        <path d="M132 58 C 108 32 78 14 46 6 C 68 30 96 48 128 62 Z"/>',
    '        <path d="M120 57 C 98 28 70 10 38 2 C 58 24 86 47 116 61 Z" opacity=".78"/>',
    '        <path d="M132 58 C 104 36 74 20 46 6" fill="none" stroke="#F2C680" stroke-opacity=".3" stroke-width="1.2"/>',
    '        <path d="M120 57 C 94 32 64 14 38 2" fill="none" stroke="#F2C680" stroke-opacity=".22" stroke-width="1"/>',
    '      </g>',
    '      <g class="dune-orn__wing dune-orn__wing--lower" fill="#2A1620">',
    '        <path d="M132 63 C 110 88 82 106 50 114 C 72 92 98 74 128 60 Z"/>',
    '        <path d="M120 64 C 98 92 72 110 42 118 C 62 96 88 74 116 60 Z" opacity=".78"/>',
    '        <path d="M132 63 C 108 86 80 102 50 114" fill="none" stroke="#F2C680" stroke-opacity=".3" stroke-width="1.2"/>',
    '      </g>',
    '      <g fill="#2A1620">',
    '        <path d="M14 62 C 30 58 46 57 64 58 L 146 54 C 162 53 176 54 190 58 L 206 62 L 190 66 C 176 70 162 71 146 68 L 64 68 C 46 69 30 66 14 62 Z"/>',
    '        <path d="M140 55 C 148 46 164 45 174 53 Z"/>',
    '        <path d="M22 62 L 40 59 M 30 62 L 48 59" fill="none" stroke="#F2C680" stroke-opacity=".28" stroke-width="1.2"/>',
    '      </g>',
    '      <circle cx="194" cy="61" r="2.2" fill="#F0B45C"/>',
    '    </svg>',
    '  </div>',
    '</div>',

    /* Back dune layer. */
    '<div class="dune-dunes dune-dunes--back">',
    '  <svg viewBox="0 0 1440 200" preserveAspectRatio="none" focusable="false">',
    '    <path d="M0 128 C 150 70 290 146 470 112 C 650 78 760 148 940 104 C 1100 64 1260 124 1440 86 L1440 200 L0 200 Z" fill="#F3D39C"/>',
    '    <path d="M0 154 C 220 118 380 168 600 142 C 830 114 1040 164 1260 132 C 1340 120 1400 126 1440 118 L1440 200 L0 200 Z" fill="#EFC68A" opacity=".7"/>',
    '  </svg>',
    '</div>',

    /* Mid dune layer. */
    '<div class="dune-dunes dune-dunes--mid">',
    '  <svg viewBox="0 0 1440 200" preserveAspectRatio="none" focusable="false">',
    '    <path d="M0 104 C 200 52 360 128 600 98 C 820 70 980 136 1200 94 C 1330 70 1400 82 1440 68 L1440 200 L0 200 Z" fill="#E4B172"/>',
    '    <path d="M0 138 C 230 102 430 156 680 130 C 900 108 1120 152 1440 112 L1440 200 L0 200 Z" fill="#DC9F5E" opacity=".7"/>',
    '  </svg>',
    '</div>',

    /* Front dune layer. */
    '<div class="dune-dunes dune-dunes--front">',
    '  <svg viewBox="0 0 1440 200" preserveAspectRatio="none" focusable="false">',
    '    <path d="M0 88 C 180 46 380 116 620 88 C 860 60 1080 120 1440 70 L1440 200 L0 200 Z" fill="#D18F55"/>',
    '    <path d="M0 132 C 260 96 470 146 760 120 C 1020 98 1240 130 1440 108 L1440 200 L0 200 Z" fill="#C57F48" opacity=".72"/>',
    '  </svg>',
    '</div>'
  ].join("\n");

  document.body.appendChild(scene);
})();
