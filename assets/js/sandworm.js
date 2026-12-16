/* ============================================================
   Sandworm — canvas 2D, no libraries
   - draws an original segmented, leathery sandworm with a
     crystal-toothed round mouth along a smooth trailing spine
   - one ~9s intro per visit (sessionStorage), then one short,
     small, hazy horizon sighting about every 30 seconds
   - sits between the back and front dunes, never above content
   - 30 fps cap, pauses when hidden/off-screen, reduced-motion aware
   ============================================================ */
(function () {
  "use strict";

  var scene = document.querySelector(".dune-scene");
  if (!scene || scene.querySelector(".sandworm-layer")) {
    return;
  }

  var midDune = scene.querySelector(".dune-dunes--mid");
  var backDune = scene.querySelector(".dune-dunes--back");
  var canvas = document.createElement("canvas");
  canvas.className = "sandworm-layer";
  canvas.setAttribute("aria-hidden", "true");
  scene.insertBefore(canvas, midDune || scene.firstChild);

  var ctx = canvas.getContext ? canvas.getContext("2d") : null;
  if (!ctx || !midDune || !backDune) {
    return;
  }

  /* ---------- constants ---------- */

  var STORAGE_KEY = "ashish-dune-sandworm-seen";
  var INTRO_MS = 9000;
  var AMBIENT_MS = 6000;
  var INTERVAL_MS = 30000;
  var INTERVAL_JITTER = 4000;
  var FRAME_MS = 1000 / 30;
  var MAX_FRAME_STEP = 120;
  var TAU = Math.PI * 2;

  var RINGS = 48;
  var INTRO_SPAN = 0.24;
  var AMBIENT_SPAN = 0.34;
  var LAND_U = 0.83;
  var SHAKE_SECONDS = 0.48;

  /* Pre-rendered ring sprites keep per-frame work to cheap drawImage calls. */
  var RING_BASE_R = 24;
  var RING_SS = 2;
  var RING_DIRS = 16;
  var RING_VARIANTS = 6;
  var RING_STEP = TAU / RING_DIRS;
  var RING_HALF_W = 13;
  var RING_HALF_H = 28;
  var MOUTH_BASE_R = 28;
  var MOUTH_SS = 2;
  var MOUTH_CELLS = 32;
  var LIGHT_X = -0.42;
  var LIGHT_Y = -0.58;

  var HAZE_RGB = [238, 211, 170];
  var DUST_COLORS = ["#FFD996", "#E9B06B", "#C88B52", "#F7E0B0"];
  var TOOTH_BRIGHT = ["#F4DFB4", "#E8CB99", "#D9B57F", "#F9EAC8"];
  var TOOTH_SHADE = ["#B89362", "#A37F54", "#C9A46F", "#8F6C48"];

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- state ---------- */

  var w = 0;
  var h = 0;
  var dpr = 1;
  var geo = null;

  var baseRIntro = 18;
  var idleR = 6;
  var introTrack = [];
  var ambientTrack = [];
  var ambientSx = 0.42;

  var mode = "idle"; /* idle | intro | ambient | static */
  var rafId = 0;
  var lastDraw = 0;
  var lastFrame = 0;
  var elapsed = 0;
  var hiddenAt = 0;
  var scheduleTimer = 0;
  var scheduleDue = 0;
  var resizeTimer = 0;

  var introFx = null;
  var introImpactReached = false;
  var sceneQuaking = false;

  var ringSpritesNormal = [];
  var ringSpritesHaze = [];
  var ringVariant = [];
  var mouthSprite = null;
  var dustSprite = null;
  var grainSprites = [];

  /* ---------- small helpers ---------- */

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function smooth(t) {
    var x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }

  function now() {
    return window.performance && window.performance.now ? window.performance.now() : Date.now();
  }

  function makeRng(seed) {
    var state = seed >>> 0;
    return function () {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function rgb(c) {
    return "rgb(" + Math.round(clamp(c[0], 0, 255)) + "," + Math.round(clamp(c[1], 0, 255)) + "," + Math.round(clamp(c[2], 0, 255)) + ")";
  }

  function rgba(c, a) {
    return "rgba(" + Math.round(clamp(c[0], 0, 255)) + "," + Math.round(clamp(c[1], 0, 255)) + "," + Math.round(clamp(c[2], 0, 255)) + "," + a + ")";
  }

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function scaleColor(c, f) {
    return [c[0] * f, c[1] * f, c[2] * f];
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
      /* Private mode or file URLs can block storage; the intro still works. */
    }
  }

  /* ---------- geometry: real dune ridge positions ---------- */

  function buildRidge(container) {
    if (!container) {
      return null;
    }
    var svg = container.querySelector("svg");
    var path = svg ? svg.querySelector("path") : null;
    if (!svg || !path || typeof path.getTotalLength !== "function") {
      return null;
    }
    var ctm;
    try {
      ctm = svg.getScreenCTM();
    } catch (error) {
      ctm = null;
    }
    if (!ctm) {
      return null;
    }
    var total = 0;
    try {
      total = path.getTotalLength();
    } catch (error) {
      total = 0;
    }
    if (!total) {
      return null;
    }
    var pts = [];
    var samples = 100;
    for (var i = 0; i <= samples; i += 1) {
      var p = path.getPointAtLength((total * i) / samples);
      if (p.y > 188) {
        continue; /* ignore the closing bottom edge of the fill path */
      }
      var sx;
      var sy;
      if (typeof p.matrixTransform === "function") {
        var transformed = p.matrixTransform(ctm);
        sx = transformed.x;
        sy = transformed.y;
      } else {
        sx = ctm.a * p.x + ctm.e;
        sy = ctm.d * p.y + ctm.f;
      }
      pts.push({ x: sx, y: sy });
    }
    pts.sort(function (a, b) {
      return a.x - b.x;
    });
    return pts.length ? pts : null;
  }

  function ridgeAt(pts, x, fallback) {
    if (!pts || !pts.length) {
      return fallback;
    }
    if (x <= pts[0].x) {
      return pts[0].y;
    }
    var last = pts.length - 1;
    if (x >= pts[last].x) {
      return pts[last].y;
    }
    var lo = 0;
    var hi = last;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (pts[mid].x <= x) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    var span = pts[hi].x - pts[lo].x;
    var t = span > 0.001 ? (x - pts[lo].x) / span : 0;
    return pts[lo].y + (pts[hi].y - pts[lo].y) * t;
  }

  function buildGeometry() {
    var midRect = midDune.getBoundingClientRect();
    var backRect = backDune.getBoundingClientRect();
    var midPts = buildRidge(midDune);
    var fallbackMid = h - midRect.height * 0.68;
    var fallbackBack = backRect.height ? h - backRect.height * 0.68 : fallbackMid;
    var horizonMid = ridgeAt(midPts, w * 0.5, fallbackMid);
    return {
      midPts: midPts,
      fallbackMid: fallbackMid,
      horizonMid: horizonMid,
      horizonMidY: horizonMid,
      backTop: h - backRect.height,
      midTop: midRect.top,
      midHeight: midRect.height,
      horizon: function (x) {
        return ridgeAt(midPts, x, fallbackMid);
      },
      horizonBack: function (x) {
        return fallbackBack;
      }
    };
  }

  /* ---------- head trajectories (smoothed keyframes) ---------- */

  function sampleTrack(track, t) {
    var n = track.length;
    if (t <= track[0].t) {
      return { x: track[0].x, y: track[0].y, s: track[0].s };
    }
    if (t >= track[n - 1].t) {
      return { x: track[n - 1].x, y: track[n - 1].y, s: track[n - 1].s };
    }
    var i = 0;
    while (i < n - 2 && t > track[i + 1].t) {
      i += 1;
    }
    var p1 = track[i];
    var p2 = track[i + 1];
    var p0 = track[i - 1] || p1;
    var p3 = track[i + 2] || p2;
    var dt = p2.t - p1.t;
    var u = dt > 0 ? (t - p1.t) / dt : 0;
    var u2 = u * u;
    var u3 = u2 * u;
    var h00 = 2 * u3 - 3 * u2 + 1;
    var h10 = u3 - 2 * u2 + u;
    var h01 = -2 * u3 + 3 * u2;
    var h11 = u3 - u2;

    function value(k) {
      var m1 = p2.t - p0.t !== 0 ? ((p2[k] - p0[k]) / (p2.t - p0.t)) * dt : 0;
      var m2 = p3.t - p1.t !== 0 ? ((p3[k] - p1[k]) / (p3.t - p1.t)) * dt : 0;
      return h00 * p1[k] + h10 * m1 + h01 * p2[k] + h11 * m2;
    }

    return {
      x: value("x"),
      y: value("y"),
      s: Math.max(0.12, value("s"))
    };
  }

  function makeIntroTrack() {
    var horizon = geo.horizon;
    return [
      { t: -INTRO_SPAN, x: w * 0.74, y: horizon(w * 0.74) + 92, s: 0.2 },
      { t: 0, x: w * 0.7, y: horizon(w * 0.7) + 24, s: 0.22 },
      { t: 0.09, x: w * 0.68, y: horizon(w * 0.68) - 32, s: 0.27 },
      { t: 0.22, x: w * 0.56, y: h * 0.62, s: 0.48 },
      { t: 0.36, x: w * 0.36, y: h * 0.4, s: 0.88 },
      { t: 0.48, x: w * 0.28, y: h * 0.22, s: 1.36 },
      { t: 0.59, x: w * 0.5, y: h * 0.15, s: 2.15 },
      { t: 0.69, x: w * 0.8, y: h * 0.27, s: 1.65 },
      { t: 0.78, x: w * 0.78, y: horizon(w * 0.78) - 86, s: 1.02 },
      { t: LAND_U, x: w * 0.62, y: horizon(w * 0.62) + 8, s: 0.86 },
      { t: 0.9, x: w * 0.605, y: horizon(w * 0.605) + h * 0.16, s: 0.78 },
      { t: 1, x: w * 0.6, y: horizon(w * 0.6) + h * 0.34, s: 0.72 }
    ];
  }

  function makeAmbientTrack(sx) {
    var horizon = geo.horizon;
    var travel = clamp(w * 0.15, 120, 220);
    var humpH = clamp(h * 0.055, 26, 56);
    function xAt(frac) {
      return sx + travel * frac;
    }
    function yAt(frac) {
      var x = clamp(xAt(frac), 0, w);
      return horizon(x);
    }
    return [
      { t: -AMBIENT_SPAN, x: xAt(-0.8), y: yAt(-0.8) + humpH * 0.9, s: 1 },
      { t: 0, x: xAt(-0.06), y: yAt(-0.06) + humpH * 0.8, s: 1 },
      { t: 0.15, x: xAt(0), y: yAt(0) + 8, s: 1 },
      { t: 0.34, x: xAt(0.52), y: yAt(0.52) - humpH, s: 1 },
      { t: 0.53, x: xAt(1), y: yAt(1) + 8, s: 1 },
      { t: 0.7, x: xAt(1.08), y: yAt(1.08) + humpH * 0.8, s: 1 },
      { t: 1, x: xAt(1.3), y: yAt(1.3) + humpH * 0.9, s: 1 }
    ];
  }

  /* ---------- palettes / textures / sprites ---------- */

  function buildPalette(grey, tone, hazeAmount, outlineAlpha) {
    var dark = grey ? [64, 57, 51] : [62, 45, 35];
    var mid = grey ? [108, 96, 85] : [108, 82, 62];
    var light = grey ? [160, 142, 122] : [164, 131, 100];
    var hi = grey ? [208, 190, 166] : [222, 190, 148];
    if (hazeAmount > 0) {
      dark = mix(dark, HAZE_RGB, hazeAmount);
      mid = mix(mid, HAZE_RGB, hazeAmount);
      light = mix(light, HAZE_RGB, hazeAmount);
      hi = mix(hi, HAZE_RGB, hazeAmount);
    }
    dark = scaleColor(dark, tone);
    mid = scaleColor(mid, tone);
    light = scaleColor(light, tone);
    hi = scaleColor(hi, tone);
    return {
      outline: rgba(scaleColor(dark, 0.48), outlineAlpha),
      dark: rgb(dark),
      mid: rgb(mid),
      light: rgba(light, 0.72),
      hi: rgba(hi, 0.58),
      groove: rgba(scaleColor(dark, 0.42), 0.62),
      speckDark: rgba(scaleColor(dark, 0.52), 0.56),
      speckLight: rgba(hi, 0.36)
    };
  }

  function drawRingTexture(g, pal, seeds, lightAngle) {
    var r = RING_BASE_R;
    var a = r * 0.43;
    var b = r;
    var hx = Math.cos(lightAngle);
    var hy = Math.sin(lightAngle);
    var i;

    g.fillStyle = pal.outline;
    g.beginPath();
    g.ellipse(0, 0, a + Math.max(0.7, r * 0.045), b + Math.max(0.7, r * 0.06), 0, 0, TAU);
    g.fill();

    g.fillStyle = pal.dark;
    g.beginPath();
    g.ellipse(0, 0, a, b, 0, 0, TAU);
    g.fill();

    g.fillStyle = pal.mid;
    g.beginPath();
    g.ellipse(hx * a * 0.1, hy * b * 0.12, a * 0.87, b * 0.88, 0, 0, TAU);
    g.fill();

    g.fillStyle = pal.light;
    g.beginPath();
    g.ellipse(hx * a * 0.25, hy * b * 0.32, a * 0.6, b * 0.64, 0, 0, TAU);
    g.fill();

    g.fillStyle = pal.hi;
    g.beginPath();
    g.ellipse(hx * a * 0.36, hy * b * 0.47, a * 0.34, b * 0.36, 0, 0, TAU);
    g.fill();

    /* Crease around the trailing side of the ring. */
    g.strokeStyle = pal.groove;
    g.lineWidth = Math.max(0.8, r * 0.075);
    g.beginPath();
    g.ellipse(0, 0, a, b, 0, Math.PI * 0.55, Math.PI * 1.45);
    g.stroke();

    /* Leathery speckles and small wrinkles. */
    for (i = 0; i < seeds.length; i += 1) {
      var sp = seeds[i];
      g.fillStyle = sp.dark ? pal.speckDark : pal.speckLight;
      g.fillRect(sp.x * a * 0.72, sp.y * b * 0.74, Math.max(0.85, r * sp.w), Math.max(0.55, r * sp.h));
    }
  }

  function makeRingSprite(pal, seeds, lightAngle) {
    var c = document.createElement("canvas");
    c.width = RING_HALF_W * 2 * RING_SS;
    c.height = RING_HALF_H * 2 * RING_SS;
    var g = c.getContext("2d");
    if (!g) {
      return c;
    }
    g.setTransform(
      RING_SS, 0, 0, RING_SS,
      RING_HALF_W * RING_SS,
      RING_HALF_H * RING_SS
    );
    drawRingTexture(g, pal, seeds, lightAngle);
    return c;
  }

  function buildRingSpritesFor(palette, seeds) {
    var sprites = [];
    for (var d = 0; d < RING_DIRS; d += 1) {
      sprites.push(makeRingSprite(palette, seeds, d * RING_STEP));
    }
    return sprites;
  }

  function initRingSprites() {
    var normal = [];
    var haze = [];
    for (var v = 0; v < RING_VARIANTS; v += 1) {
      var rng = makeRng(v * 9173 + 71);
      var grey = v === 2 || v === 4;
      var tone = 0.86 + rng() * 0.26;
      var seeds = [];
      for (var s = 0; s < 6; s += 1) {
        seeds.push({
          x: (rng() * 2 - 1) * 0.62,
          y: (rng() * 2 - 1) * 0.62,
          w: 0.06 + rng() * 0.09,
          h: 0.035 + rng() * 0.045,
          dark: rng() < 0.56
        });
      }
      var palNormal = buildPalette(grey, tone, 0, 0.7);
      var palHaze = buildPalette(grey, tone, 0.68, 0.42);
      normal.push(buildRingSpritesFor(palNormal, seeds));
      haze.push(buildRingSpritesFor(palHaze, seeds));
    }
    ringSpritesNormal = normal;
    ringSpritesHaze = haze;
    ringVariant = [];
    for (var i = 0; i < RINGS; i += 1) {
      ringVariant.push((i + Math.floor(i / 3)) % RING_VARIANTS);
    }
  }

  function makeMouthSprite() {
    var c = document.createElement("canvas");
    c.width = MOUTH_CELLS * 2 * MOUTH_SS;
    c.height = MOUTH_CELLS * 2 * MOUTH_SS;
    var g = c.getContext("2d");
    if (!g) {
      return null;
    }
    g.setTransform(
      MOUTH_SS, 0, 0, MOUTH_SS,
      MOUTH_CELLS * MOUTH_SS,
      MOUTH_CELLS * MOUTH_SS
    );
    g.scale(MOUTH_BASE_R, MOUTH_BASE_R);

    var lip = g.createRadialGradient(-0.18, -0.22, 0.06, 0, 0, 1);
    lip.addColorStop(0, "#9a6a50");
    lip.addColorStop(0.55, "#6a4534");
    lip.addColorStop(1, "#3a241b");
    g.fillStyle = lip;
    g.beginPath();
    g.arc(0, 0, 1, 0, TAU);
    g.fill();

    g.fillStyle = "#4c2c20";
    g.beginPath();
    g.arc(0, 0, 0.9, 0, TAU);
    g.fill();

    g.fillStyle = "#2b1511";
    g.beginPath();
    g.arc(0, 0, 0.8, 0, TAU);
    g.fill();

    var throat = g.createRadialGradient(-0.05, -0.08, 0.02, 0, 0, 0.56);
    throat.addColorStop(0, "#050201");
    throat.addColorStop(0.55, "#1b0b08");
    throat.addColorStop(1, "#3c1a12");
    g.fillStyle = throat;
    g.beginPath();
    g.arc(0, 0, 0.54, 0, TAU);
    g.fill();

    var rings = [
      { n: 18, out: 0.84, inn: 0.56, skip: 0.0 },
      { n: 14, out: 0.6, inn: 0.36, skip: 0.14 },
      { n: 10, out: 0.4, inn: 0.21, skip: 0.3 }
    ];

    for (var q = 0; q < rings.length; q += 1) {
      var ring = rings[q];
      for (var k = 0; k < ring.n; k += 1) {
        var a = (k / ring.n) * TAU + ring.skip + (hash(k + q * 31) - 0.5) * 0.09;
        var half = (TAU / ring.n) * 0.36;
        var outR = ring.out + (hash(k * 3 + q) - 0.5) * 0.03;
        var inR = ring.inn + (hash(k * 7 + q * 5) - 0.5) * 0.04;
        var tipA = a + (hash(k * 11 + q) - 0.5) * 0.16 * (TAU / ring.n);

        var lx = Math.cos(a - half) * outR;
        var ly = Math.sin(a - half) * outR;
        var mx = Math.cos(a) * (outR + 0.015);
        var my = Math.sin(a) * (outR + 0.015);
        var rx2 = Math.cos(a + half) * outR;
        var ry2 = Math.sin(a + half) * outR;
        var tx = Math.cos(tipA) * inR;
        var ty = Math.sin(tipA) * inR;

        g.beginPath();
        g.moveTo(lx, ly);
        g.lineTo(mx, my);
        g.lineTo(rx2, ry2);
        g.lineTo(tx, ty);
        g.closePath();
        g.fillStyle = TOOTH_BRIGHT[(k + q) % 4];
        g.fill();

        g.beginPath();
        g.moveTo(mx, my);
        g.lineTo(rx2, ry2);
        g.lineTo(tx, ty);
        g.closePath();
        g.fillStyle = TOOTH_SHADE[(k + q) % 4];
        g.fill();

        if ((k + q) % 3 === 0) {
          g.beginPath();
          g.moveTo(lx, ly);
          g.lineTo(mx, my);
          g.lineTo(tx, ty);
          g.closePath();
          g.fillStyle = "rgba(255,248,226,0.28)";
          g.fill();
        }
      }
    }

    g.fillStyle = "#070302";
    g.beginPath();
    g.arc(0, 0, 0.16, 0, TAU);
    g.fill();

    g.strokeStyle = "rgba(255,224,180,0.42)";
    g.lineWidth = 0.035;
    g.beginPath();
    g.arc(0, 0, 0.965, Math.PI * 1.02, Math.PI * 1.55);
    g.stroke();

    return { canvas: c, size: MOUTH_CELLS * 2 };
  }

  function makeDustSprite() {
    var c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    var g = c.getContext("2d");
    if (!g) {
      return null;
    }
    var grad = g.createRadialGradient(48, 48, 2, 48, 48, 46);
    grad.addColorStop(0, "rgba(246,221,176,0.9)");
    grad.addColorStop(0.45, "rgba(229,190,134,0.48)");
    grad.addColorStop(1, "rgba(214,162,102,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 96, 96);
    return c;
  }

  function makeGrainSprites() {
    var sprites = [];
    for (var i = 0; i < DUST_COLORS.length; i += 1) {
      var c = document.createElement("canvas");
      c.width = 8;
      c.height = 8;
      var g = c.getContext("2d");
      if (!g) {
        continue;
      }
      g.fillStyle = DUST_COLORS[i];
      g.beginPath();
      g.ellipse(4, 4, 3, 2.2, 0, 0, TAU);
      g.fill();
      sprites.push(c);
    }
    return sprites;
  }

  /* ---------- worm rendering (drawImage sprites only) ---------- */

  function drawRingSprite(x, y, ang, r, sprites) {
    if (r < 0.35) {
      return;
    }
    var cs = Math.cos(ang);
    var sn = Math.sin(ang);
    var hx = cs * LIGHT_X + sn * LIGHT_Y;
    var hy = -sn * LIGHT_X + cs * LIGHT_Y;
    var dir = Math.round(Math.atan2(hy, hx) / RING_STEP);
    dir = ((dir % RING_DIRS) + RING_DIRS) % RING_DIRS;

    var scale = r / RING_BASE_R;
    var dw = RING_HALF_W * 2 * scale;
    var dh = RING_HALF_H * 2 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.drawImage(sprites[dir], -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function drawMouth(cx, cy, ang, r, cam) {
    if (!mouthSprite) {
      return;
    }
    var rx = r * (0.64 + 0.3 * cam);
    var ry = r * 0.93;
    if (rx < 0.8) {
      return;
    }
    var dw = mouthSprite.size * (rx / MOUTH_BASE_R);
    var dh = mouthSprite.size * (ry / MOUTH_BASE_R);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.drawImage(mouthSprite.canvas, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function drawWorm(track, u, span, baseRadius, sprites, opts) {
    var pts = new Array(RINGS);
    var sink = opts.sink || 0;
    var i;
    for (i = 0; i < RINGS; i += 1) {
      var t = u - (i / (RINGS - 1)) * span;
      var sample = sampleTrack(track, t);
      pts[i] = { x: sample.x, y: sample.y + sink, s: sample.s };
    }

    var angles = new Array(RINGS);
    for (i = 0; i < RINGS; i += 1) {
      var ahead = i === 0 ? pts[0] : pts[i - 1];
      var behind = i === RINGS - 1 ? pts[RINGS - 1] : pts[i + 1];
      angles[i] = Math.atan2(ahead.y - behind.y, ahead.x - behind.x);
    }

    ctx.save();
    ctx.globalAlpha = opts.alpha === undefined ? 1 : clamp(opts.alpha, 0, 1);

    /* Tail first, head last: each ring overlaps the one behind it. */
    for (i = RINGS - 1; i >= 0; i -= 1) {
      var p = pts[i];
      drawRingSprite(p.x, p.y, angles[i], baseRadius * p.s, sprites[ringVariant[i]]);
    }

    var head = pts[0];
    var headR = baseRadius * head.s;
    var cam = opts.cam ? clamp((head.s - 1) / 0.9, 0, 1) : 0;
    var mouthX = head.x + Math.cos(angles[0]) * headR * 0.28;
    var mouthY = head.y + Math.sin(angles[0]) * headR * 0.28;
    drawMouth(mouthX, mouthY, angles[0], headR, cam);

    ctx.restore();
  }

  /* ---------- impact particles and shake ---------- */

  function makeImpactFx() {
    var landX = w * 0.62;
    var landY = geo.horizon(landX) + 2;
    var rng = makeRng(1337);
    var count = w < 700 ? 46 : 82;
    var side = clamp(w / 1100, 0.55, 1.2);
    var lift = clamp(h / 800, 0.7, 1.15);

    var particles = [];
    for (var i = 0; i < count; i += 1) {
      particles.push({
        x: landX + (rng() * 2 - 1) * 26,
        y: landY + rng() * 8,
        vx: (rng() + rng() - 1) * 390 * side,
        vy: -(110 + rng() * 540) * lift,
        gravity: 860 + rng() * 360,
        life: 0.55 + rng() * 0.95,
        size: 1 + rng() * 2.5,
        color: Math.floor(rng() * DUST_COLORS.length),
        rot: rng() * TAU,
        spin: (rng() - 0.5) * 10
      });
    }

    var puffs = [];
    var puffCount = w < 700 ? 6 : 10;
    for (var j = 0; j < puffCount; j += 1) {
      puffs.push({
        x: landX + (rng() * 2 - 1) * 38,
        y: landY + (rng() * 2 - 1) * 5,
        vx: (rng() * 2 - 1) * 74,
        vy: -(12 + rng() * 48) * lift,
        r0: 18 + rng() * 20,
        r1: 72 + rng() * 96,
        life: 1.1 + rng() * 0.75,
        delay: rng() * 0.18,
        alpha: 0.36 + rng() * 0.22
      });
    }

    return { particles: particles, puffs: puffs };
  }

  function drawImpact(age) {
    if (!introFx || !dustSprite || !grainSprites.length) {
      return;
    }
    var i;
    ctx.save();

    for (i = 0; i < introFx.puffs.length; i += 1) {
      var puff = introFx.puffs[i];
      var pa = age - puff.delay;
      if (pa <= 0 || pa >= puff.life) {
        continue;
      }
      var pt = pa / puff.life;
      var px = puff.x + puff.vx * pa;
      var py = puff.y + puff.vy * pa - 10 * pa * pa;
      var radius = puff.r0 + (puff.r1 - puff.r0) * (1 - Math.pow(1 - pt, 2));
      var pAlpha = puff.alpha * Math.min(1, pa / 0.12) * Math.pow(1 - pt, 1.5);
      ctx.globalAlpha = Math.max(0, pAlpha);
      ctx.drawImage(dustSprite, px - radius, py - radius * 0.76, radius * 2, radius * 1.52);
    }

    for (i = 0; i < introFx.particles.length; i += 1) {
      var p = introFx.particles[i];
      if (age >= p.life) {
        continue;
      }
      var x = p.x + p.vx * age;
      var y = p.y + p.vy * age + 0.5 * p.gravity * age * age;
      if (y > h + 24) {
        continue;
      }
      var fade = 1 - Math.pow(age / p.life, 1.5);
      var size = p.size * (1 - (age / p.life) * 0.25);
      var sprite = grainSprites[p.color % grainSprites.length];
      ctx.globalAlpha = Math.max(0, fade);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot + p.spin * age);
      ctx.drawImage(sprite, -size, -size * 0.75, size * 2, size * 1.5);
      ctx.restore();
    }

    ctx.restore();
  }

  function resetSceneShake() {
    if (sceneQuaking || scene.style.transform) {
      scene.style.transform = "";
      scene.classList.remove("is-sandworm-quaking");
      sceneQuaking = false;
    }
  }

  function updateSceneShake(age) {
    if (age < 0 || age >= SHAKE_SECONDS) {
      resetSceneShake();
      return;
    }
    var k = 1 - age / SHAKE_SECONDS;
    var amp = 6.5 * k * k * (w < 700 ? 0.7 : 1);
    var dx = Math.sin(age * 92) * amp;
    var dy = Math.cos(age * 71) * amp * 0.65;
    if (!sceneQuaking) {
      sceneQuaking = true;
      scene.classList.add("is-sandworm-quaking");
    }
    scene.style.transform =
      "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0) scale(1.012)";
  }

  /* ---------- frames ---------- */

  function drawHorizonHaze() {
    var y = geo.horizonMidY;
    var grad = ctx.createLinearGradient(0, y - 90, 0, y + 58);
    grad.addColorStop(0, "rgba(244,214,166,0)");
    grad.addColorStop(0.62, "rgba(244,214,166,0.2)");
    grad.addColorStop(1, "rgba(244,214,166,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - 90, w, 148);
  }

  function renderIntro(u) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var sink = smooth(clamp((u - LAND_U) / (1 - LAND_U), 0, 1)) * h * 0.34;
    var fade = smooth(clamp((u - 0.84) / 0.06, 0, 1));
    var distanceHaze = 1 - smooth((u - 0.05) / 0.2);
    var alpha = (1 - fade * 0.96) * (1 - distanceHaze * 0.48);

    drawWorm(introTrack, u, INTRO_SPAN, baseRIntro, ringSpritesNormal, {
      sink: sink,
      alpha: alpha,
      cam: true
    });

    if (u >= LAND_U) {
      drawImpact((u - LAND_U) * (INTRO_MS / 1000));
      updateSceneShake((u - LAND_U) * (INTRO_MS / 1000));
    } else if (sceneQuaking) {
      resetSceneShake();
    }
  }

  function renderAmbient(u) {
    if (!geo) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawHorizonHaze();

    var fadeIn = smooth(u / 0.06);
    var fadeOut = 1 - smooth((u - 0.9) / 0.1);
    drawWorm(ambientTrack, u, AMBIENT_SPAN, idleR, ringSpritesHaze, {
      alpha: fadeIn * fadeOut * 0.94,
      cam: false
    });
  }

  function renderStatic() {
    if (!geo) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawHorizonHaze();
    drawWorm(ambientTrack, 0.42, AMBIENT_SPAN, idleR, ringSpritesHaze, {
      alpha: 1,
      cam: false
    });
  }

  function clearCanvas() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ---------- scheduling / state changes ---------- */

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastDraw = 0;
    lastFrame = 0;
  }

  function startLoop() {
    if (rafId || (mode !== "intro" && mode !== "ambient") || motionQuery.matches) {
      return;
    }
    lastDraw = 0;
    lastFrame = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function frame(time) {
    if (mode !== "intro" && mode !== "ambient") {
      rafId = 0;
      return;
    }
    rafId = window.requestAnimationFrame(frame);
    if (document.hidden) {
      lastFrame = 0;
      return;
    }
    if (lastDraw && time - lastDraw < FRAME_MS - 0.5) {
      return;
    }
    lastDraw = time;
    if (!lastFrame) {
      lastFrame = time;
    }
    /* Accumulate capped steps so a stalled tab or slow frame cannot skip the intro. */
    elapsed += clamp(time - lastFrame, 0, MAX_FRAME_STEP);
    lastFrame = time;
    tick();
  }

  function tick() {
    if (mode === "intro") {
      var u = elapsed / INTRO_MS;
      if (u >= 1) {
        finishIntro();
        return;
      }
      if (u >= LAND_U) {
        introImpactReached = true;
      }
      renderIntro(u);
    } else if (mode === "ambient") {
      var au = elapsed / AMBIENT_MS;
      if (au >= 1) {
        finishAmbient();
        return;
      }
      renderAmbient(au);
    }
  }

  function nextDelay() {
    return INTERVAL_MS + (Math.random() * 2 - 1) * INTERVAL_JITTER;
  }

  function armTimer(delay) {
    if (scheduleTimer) {
      window.clearTimeout(scheduleTimer);
      scheduleTimer = 0;
    }
    if (motionQuery.matches) {
      return;
    }
    scheduleTimer = window.setTimeout(function () {
      scheduleTimer = 0;
      scheduleDue = 0;
      if (document.hidden || motionQuery.matches) {
        return;
      }
      runAmbient();
    }, Math.max(0, delay));
  }

  function scheduleNext(delay) {
    cancelSchedule();
    if (motionQuery.matches) {
      return;
    }
    scheduleDue = now() + delay;
    armTimer(delay);
  }

  function cancelSchedule() {
    if (scheduleTimer) {
      window.clearTimeout(scheduleTimer);
      scheduleTimer = 0;
    }
    scheduleDue = 0;
  }

  function finishIntro() {
    stopLoop();
    resetSceneShake();
    clearCanvas();
    mode = "idle";
    introFx = null;
    scheduleNext(nextDelay());
  }

  function finishAmbient() {
    stopLoop();
    clearCanvas();
    mode = "idle";
    scheduleNext(nextDelay());
  }

  function runIntro() {
    cancelSchedule();
    if (motionQuery.matches) {
      showStatic();
      return;
    }
    mode = "intro";
    introImpactReached = false;
    introFx = makeImpactFx();
    markSeen();
    elapsed = 0;
    lastDraw = 0;
    lastFrame = 0;
    startLoop();
  }

  function runAmbient() {
    cancelSchedule();
    if (motionQuery.matches || document.hidden) {
      mode = "idle";
      return;
    }
    ambientSx = 0.24 + Math.random() * 0.38;
    ambientTrack = makeAmbientTrack(ambientSx * w);
    mode = "ambient";
    elapsed = 0;
    lastDraw = 0;
    lastFrame = 0;
    startLoop();
  }

  function showStatic() {
    cancelSchedule();
    stopLoop();
    resetSceneShake();
    mode = "static";
    introFx = null;
    if (!geo) {
      resizeNow();
    }
    clearCanvas();
    renderStatic();
  }

  /* ---------- sizing ---------- */

  function resizeNow() {
    resetSceneShake();
    w = window.innerWidth;
    h = window.innerHeight;
    var lowPower =
      w < 700 ||
      (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4);
    dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.25);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    geo = buildGeometry();
    baseRIntro = clamp(Math.min(w, h) * 0.022, 12, 21);
    idleR = clamp(w * 0.0048, 4.4, 7);
    introTrack = makeIntroTrack();
    ambientTrack = makeAmbientTrack(ambientSx * w);

    if (mode === "intro" && !introImpactReached) {
      introFx = makeImpactFx();
    } else if (mode === "ambient") {
      renderAmbient(clamp(elapsed / AMBIENT_MS, 0, 1));
    } else if (mode === "static") {
      renderStatic();
    } else if (mode === "idle") {
      clearCanvas();
    }
  }

  function handleResize() {
    if (resizeTimer) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(function () {
      resizeTimer = 0;
      resizeNow();
    }, 110);
  }

  /* ---------- visibility, resize, motion preference ---------- */

  function handleVisibility() {
    var time = now();
    if (document.hidden) {
      hiddenAt = time;
      stopLoop();
      if (scheduleTimer) {
        window.clearTimeout(scheduleTimer);
        scheduleTimer = 0;
      }
      return;
    }

    hiddenAt = 0;
    if (motionQuery.matches) {
      return;
    }

    if (mode === "intro" || mode === "ambient") {
      lastDraw = 0;
      lastFrame = 0;
      startLoop();
    } else if (mode === "idle" && scheduleDue) {
      armTimer(Math.max(0, scheduleDue - time));
    }
  }

  function handleMotionChange() {
    if (motionQuery.matches) {
      showStatic();
    } else {
      mode = "idle";
      cancelSchedule();
      clearCanvas();
      scheduleNext(2500);
    }
  }

  window.addEventListener("resize", handleResize, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);
  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", handleMotionChange);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(handleMotionChange);
  }

  /* ---------- boot ---------- */

  initRingSprites();
  mouthSprite = makeMouthSprite();
  dustSprite = makeDustSprite();
  grainSprites = makeGrainSprites();
  resizeNow();

  function boot() {
    if (motionQuery.matches) {
      showStatic();
    } else if (readSeen()) {
      mode = "idle";
      scheduleNext(nextDelay());
    } else {
      runIntro();
    }
  }

  /* If the word-drum intro is playing, wait for its lift before the worm enters. */
  if (window.__ashishDrumHold) {
    window.addEventListener("ashish:drum-done", boot, { once: true });
  } else {
    boot();
  }
})();
