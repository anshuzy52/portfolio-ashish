/* ============================================================
   Dune theme scene — original inline SVG artwork + sandworm entrance.
   Pairs with assets/css/theme-dune.css. Removing both files/links
   restores the site to its previous state.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "ashish-dune-worm-seen";
  var ENTRANCE_MS = 1900;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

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

    /* Back dune layer: sits behind the sandworm. */
    '<div class="dune-dunes dune-dunes--back">',
    '  <svg viewBox="0 0 1440 200" preserveAspectRatio="none" focusable="false">',
    '    <path d="M0 128 C 150 70 290 146 470 112 C 650 78 760 148 940 104 C 1100 64 1260 124 1440 86 L1440 200 L0 200 Z" fill="#F3D39C"/>',
    '    <path d="M0 154 C 220 118 380 168 600 142 C 830 114 1040 164 1260 132 C 1340 120 1400 126 1440 118 L1440 200 L0 200 Z" fill="#EFC68A" opacity=".7"/>',
    '  </svg>',
    '</div>',

    /* Sandworm: original ring-toothed design. */
    '<div class="dune-worm">',
    '  <div class="dune-worm__breath">',
    '    <svg viewBox="0 0 160 340" preserveAspectRatio="xMidYMax meet" focusable="false">',
    '      <defs>',
    '        <path id="dune-worm-tooth" d="M72 18 L80 46 L88 18 Z"/>',
    '      </defs>',
    '      <path d="M43 74 C 38 138 50 222 62 338 L98 338 C 110 222 122 138 117 74 Z" fill="#B86A45"/>',
    '      <path d="M102 86 C 110 154 104 244 98 338 L100 338 C 112 238 122 144 117 74 Z" fill="#8E4A2F" opacity=".85"/>',
    '      <path d="M52 92 C 50 160 58 250 68 338 L76 338 C 66 250 60 160 62 92 Z" fill="#D38A5C" opacity=".65"/>',
    '      <g fill="none" stroke="#6E3524" stroke-width="3" stroke-linecap="round" opacity=".6">',
    '        <path d="M44 118 C 64 130 96 130 117 116"/>',
    '        <path d="M47 148 C 66 158 94 158 113 146"/>',
    '        <path d="M50 180 C 68 188 92 188 111 178"/>',
    '        <path d="M53 212 C 69 220 90 220 107 210"/>',
    '        <path d="M56 244 C 70 250 88 250 103 242"/>',
    '        <path d="M58 276 C 71 282 86 282 100 274"/>',
    '        <path d="M61 304 C 72 309 84 309 97 303"/>',
    '      </g>',
    '      <ellipse cx="80" cy="66" rx="61" ry="55" fill="#6E3324"/>',
    '      <ellipse cx="80" cy="66" rx="55" ry="49" fill="#7E3D2A"/>',
    '      <ellipse cx="80" cy="66" rx="51" ry="46" fill="#C9825A"/>',
    '      <ellipse cx="80" cy="66" rx="42" ry="37" fill="#1E0F0D"/>',
    '      <g fill="#F3D2A2">',
    '        <use href="#dune-worm-tooth"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(30 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(60 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(90 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(120 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(150 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(180 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(210 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(240 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(270 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(300 80 66)"/>',
    '        <use href="#dune-worm-tooth" transform="rotate(330 80 66)"/>',
    '      </g>',
    '      <ellipse cx="80" cy="68" rx="21" ry="17" fill="#351713"/>',
    '      <ellipse cx="80" cy="69" rx="12" ry="9" fill="#160908"/>',
    '      <path d="M44 46 C 58 28 102 28 116 46" fill="none" stroke="#E0A077" stroke-width="3" stroke-linecap="round" opacity=".55"/>',
    '    </svg>',
    '  </div>',
    '</div>',

    /* Front dune layers: sit in front of the worm's buried base. */
    '<div class="dune-dunes dune-dunes--mid">',
    '  <svg viewBox="0 0 1440 200" preserveAspectRatio="none" focusable="false">',
    '    <path d="M0 104 C 200 52 360 128 600 98 C 820 70 980 136 1200 94 C 1330 70 1400 82 1440 68 L1440 200 L0 200 Z" fill="#E4B172"/>',
    '    <path d="M0 138 C 230 102 430 156 680 130 C 900 108 1120 152 1440 112 L1440 200 L0 200 Z" fill="#DC9F5E" opacity=".7"/>',
    '  </svg>',
    '</div>',
    '<div class="dune-dunes dune-dunes--front">',
    '  <svg viewBox="0 0 1440 200" preserveAspectRatio="none" focusable="false">',
    '    <path d="M0 88 C 180 46 380 116 620 88 C 860 60 1080 120 1440 70 L1440 200 L0 200 Z" fill="#D18F55"/>',
    '    <path d="M0 132 C 260 96 470 146 760 120 C 1020 98 1240 130 1440 108 L1440 200 L0 200 Z" fill="#C57F48" opacity=".72"/>',
    '  </svg>',
    '</div>'
  ].join("\n");

  document.body.appendChild(scene);

  var worm = scene.querySelector(".dune-worm");
  if (!worm) {
    return;
  }

  function readSeen() {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function markSeen() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch (error) {
      /* Storage can be unavailable in private or file contexts; the entrance
         still works, it just cannot be remembered for the visit. */
    }
  }

  function spawnPuffs() {
    if (motionQuery.matches) {
      return;
    }

    var centerX = worm.offsetLeft + worm.offsetWidth / 2;
    var spread = worm.offsetWidth * 0.9;
    var puffCount = 9;

    for (var i = 0; i < puffCount; i += 1) {
      var puff = document.createElement("span");
      var angle = (-160 + Math.random() * 140) * (Math.PI / 180);
      var distance = 28 + Math.random() * 70;

      puff.className = "dune-puff";
      puff.style.left = (centerX + (Math.random() - 0.5) * spread).toFixed(1) + "px";
      puff.style.bottom = (12 + Math.random() * 16).toFixed(1) + "px";
      puff.style.setProperty("--puff-x", (Math.cos(angle) * distance).toFixed(1) + "px");
      puff.style.setProperty("--puff-y", (Math.sin(angle) * distance - 18).toFixed(1) + "px");
      puff.style.setProperty("--puff-delay", Math.round(Math.random() * 90) + "ms");
      puff.style.setProperty("--puff-s", (1.1 + Math.random() * 1.2).toFixed(2));
      scene.appendChild(puff);

      window.setTimeout(function (node) {
        return function () {
          if (node.parentNode) {
            node.parentNode.removeChild(node);
          }
        };
      }(puff), 1300);
    }
  }

  function settledFraction() {
    if (window.innerWidth > 1100) {
      return 0.84;
    }
    if (window.innerWidth > 640) {
      return 0.76;
    }
    return 0.68;
  }

  function setSettledPosition() {
    worm.style.setProperty("--dune-worm-left", (settledFraction() * 100).toFixed(2) + "%");
  }

  function settleWorm() {
    worm.classList.remove("is-entering");
    worm.classList.add("is-settled", "is-visible");
    setSettledPosition();
  }

  function playEntrance() {
    var entrySide = ["left", "right", "below"][Math.floor(Math.random() * 3)];
    var finalFraction = settledFraction();
    worm.style.setProperty("--dune-worm-left", (finalFraction * 100).toFixed(2) + "%");

    var viewportWidth = window.innerWidth;
    var viewportHeight = window.innerHeight;
    var wormWidth = worm.offsetWidth;
    var wormHeight = worm.offsetHeight;
    var finalLeft = finalFraction * viewportWidth;
    var originLeft = entrySide === "left"
      ? viewportWidth * 0.04
      : entrySide === "right"
        ? viewportWidth - wormWidth - viewportWidth * 0.04
        : finalLeft;
    var dx = originLeft - finalLeft;
    var direction = dx < 0 ? 1 : dx > 0 ? -1 : 0.45;
    var startY = wormHeight * 0.64;
    var peakY = Math.min(viewportHeight * 0.28, wormHeight * 0.9, 230);
    var landingAt = 0.85;

    worm.classList.add("is-visible", "is-entering");
    markSeen();

    var keyframes = [
      {
        offset: 0,
        opacity: 0,
        transform: "translate3d(" + dx.toFixed(1) + "px, " + startY.toFixed(1) + "px, 0) rotate(" + (14 * direction).toFixed(1) + "deg) scale(0.92, 0.8)",
        easing: "cubic-bezier(0.2, 0.7, 0.3, 1)"
      },
      {
        offset: 0.08,
        opacity: 1,
        transform: "translate3d(" + (dx * 0.94).toFixed(1) + "px, " + (startY * 0.12).toFixed(1) + "px, 0) rotate(" + (12 * direction).toFixed(1) + "deg) scale(1, 1.03)",
        easing: "ease-out"
      },
      {
        offset: 0.28,
        opacity: 1,
        transform: "translate3d(" + (dx * 0.55).toFixed(1) + "px, " + (-peakY * 0.92).toFixed(1) + "px, 0) rotate(" + (8 * direction).toFixed(1) + "deg) scale(1, 1.02)",
        easing: "ease-in-out"
      },
      {
        offset: 0.5,
        opacity: 1,
        transform: "translate3d(" + (dx * 0.12).toFixed(1) + "px, " + (-peakY).toFixed(1) + "px, 0) rotate(" + (1 * direction).toFixed(1) + "deg) scale(1, 1)",
        easing: "ease-in"
      },
      {
        offset: 0.64,
        opacity: 1,
        transform: "translate3d(0, " + (wormHeight * 0.04).toFixed(1) + "px, 0) rotate(" + (-11 * direction).toFixed(1) + "deg) scale(1, 1.02)",
        easing: "ease-in"
      },
      {
        offset: 0.75,
        opacity: 1,
        transform: "translate3d(0, " + (wormHeight * 0.66).toFixed(1) + "px, 0) rotate(0deg) scale(0.94, 0.9)",
        easing: "cubic-bezier(0.2, 0.8, 0.3, 1)"
      },
      {
        offset: landingAt,
        opacity: 1,
        transform: "translate3d(0, " + (-wormHeight * 0.05).toFixed(1) + "px, 0) rotate(" + (-2 * direction).toFixed(1) + "deg) scale(1.02, 1.04)",
        easing: "ease-in-out"
      },
      {
        offset: 0.94,
        opacity: 1,
        transform: "translate3d(0, " + (wormHeight * 0.012).toFixed(1) + "px, 0) rotate(0deg) scale(0.995, 0.985)",
        easing: "ease-out"
      },
      {
        offset: 1,
        opacity: 1,
        transform: "translate3d(0, 0, 0) rotate(0deg) scale(1, 1)"
      }
    ];

    if (typeof worm.animate !== "function") {
      worm.classList.remove("is-entering");
      worm.classList.add("is-settled");
      spawnPuffs();
      return;
    }

    var animation = worm.animate(keyframes, {
      duration: ENTRANCE_MS,
      fill: "both"
    });
    var landed = false;
    var settled = false;

    function land() {
      if (landed) {
        return;
      }
      landed = true;
      spawnPuffs();
    }

    function finish() {
      if (settled) {
        return;
      }
      settled = true;
      land();
      if (animation.playState !== "idle") {
        animation.cancel();
      }
      settleWorm();
    }

    window.setTimeout(land, ENTRANCE_MS * landingAt);

    animation.onfinish = finish;
    animation.oncancel = function () {
      if (!settled) {
        finish();
      }
    };
  }

  var alreadySeen = readSeen();

  if (motionQuery.matches) {
    setSettledPosition();
    worm.classList.add("is-visible", "is-settled");
    markSeen();
  } else if (alreadySeen) {
    setSettledPosition();
    worm.classList.add("is-visible", "is-settled");
  } else {
    playEntrance();
  }

  window.addEventListener("resize", function () {
    if (worm.classList.contains("is-settled")) {
      setSettledPosition();
    }
  });

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) {
        worm.getAnimations().forEach(function (animation) {
          animation.finish();
        });
      }
    });
  }
})();
