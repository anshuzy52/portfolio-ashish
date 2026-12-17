/* ============================================================
   Anime title-card intro controller
   - Letter-by-letter "ASHISH SAHU" flip, particle + speed-line
     canvas, pointer-driven 3D tilt, timed slam/flash/shake.
   - After the title card, a 3D katana (Three.js, katana.js) rises
     from the bottom, catches a glint, and slashes the screen,
     which then cuts, flashes, and splits into the site.
   - Skipped on repeat visits this session / reduced motion.
   ============================================================ */
(function () {
  "use strict";

  var intro = document.getElementById("intro");
  if (!intro) {
    return;
  }

  var seen = false;
  try {
    seen = sessionStorage.getItem("introSeen") === "1";
  } catch (error) {}

  if (
    seen ||
    (window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  ) {
    intro.remove();
    return;
  }

  document.body.style.overflow = "hidden";

  var nm = document.getElementById("nm");
  if (nm) {
    var letters = "ASHISH SAHU".split("");
    for (var i = 0; i < letters.length; i += 1) {
      var span = document.createElement("span");
      span.textContent = letters[i] === " " ? "\u00A0" : letters[i];
      span.style.setProperty("--i", i);
      nm.appendChild(span);
    }
  }

  var T_DASH = 4200;
  var cv = document.getElementById("fx");
  var ctx = cv ? cv.getContext("2d") : null;
  var w = 0;
  var h = 0;
  function size() {
    if (!cv) {
      return;
    }
    w = cv.width = window.innerWidth;
    h = cv.height = window.innerHeight;
  }
  size();
  window.addEventListener("resize", size);

  function mk(first) {
    return {
      x: Math.random() * 2.4 - 1.2,
      y: Math.random() * 2 - 1,
      z: first ? Math.random() * 0.9 + 0.1 : 1,
      r: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.1
    };
  }
  var petals = [];
  for (var p = 0; p < 50; p += 1) {
    petals.push(mk(true));
  }
  var lines = [];
  var lastLines = 0;
  var running = true;
  var last = 0;
  var t0 = performance.now();
  window.__introT0 = t0;

  function genLines() {
    lines = [];
    for (var l = 0; l < 70; l += 1) {
      lines.push({
        a: Math.random() * 6.283,
        inner: 0.25 + Math.random() * 0.35,
        wd: 1 + Math.random() * 2.5,
        al: 0.4 + Math.random() * 0.5,
        pink: Math.random() < 0.25
      });
    }
  }
  genLines();

  function frame(now) {
    if (!running || !ctx) {
      return;
    }
    window.requestAnimationFrame(frame);
    if (now - last < 33) {
      return;
    }
    last = now;
    var t = now - t0;
    var intensity = t < 150 ? 0 : t < 1200 ? 1 : t < T_DASH ? 0.25 : 1;
    var cx = w / 2;
    var cy = h / 2;
    var R = Math.sqrt(cx * cx + cy * cy);
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < petals.length; i += 1) {
      var pt = petals[i];
      pt.z -= intensity > 0.5 ? 0.02 : 0.011;
      pt.r += pt.vr;
      if (pt.z < 0.06) {
        Object.assign(pt, mk(false));
      }
      var sx = cx + (pt.x / pt.z) * cx * 0.5;
      var sy = cy + (pt.y / pt.z) * cy * 0.5;
      var sz = 6 / pt.z;
      ctx.fillStyle =
        "rgba(255,183,213," + Math.min(1, (1 - pt.z) * 1.5 + 0.2) + ")";
      ctx.beginPath();
      ctx.ellipse(sx, sy, sz, sz * 0.55, pt.r, 0, 6.283);
      ctx.fill();
    }

    if (intensity > 0) {
      if (now - lastLines > 90) {
        genLines();
        lastLines = now;
      }
      for (var j = 0; j < lines.length; j += 1) {
        var ln = lines[j];
        var c = Math.cos(ln.a);
        var s = Math.sin(ln.a);
        ctx.strokeStyle = ln.pink
          ? "rgba(255,111,165," + ln.al * intensity + ")"
          : "rgba(255,255,255," + ln.al * intensity + ")";
        ctx.lineWidth = ln.wd;
        ctx.beginPath();
        ctx.moveTo(cx + c * R * ln.inner, cy + s * R * ln.inner);
        ctx.lineTo(cx + c * R * 1.1, cy + s * R * 1.1);
        ctx.stroke();
      }
    }
  }
  window.requestAnimationFrame(frame);

  var rig = intro.querySelector(".rig");
  function look(event) {
    var nx = event.clientX / window.innerWidth - 0.5;
    var ny = event.clientY / window.innerHeight - 0.5;
    if (rig) {
      rig.style.setProperty("--ry", nx * 14 + "deg");
      rig.style.setProperty("--rx", -ny * 14 + "deg");
    }
  }
  window.addEventListener("pointermove", look);

  var timers = [];
  function at(ms, fn) {
    timers.push(window.setTimeout(fn, ms));
  }
  at(50, function () { intro.classList.add("go"); });
  at(1200, function () { intro.classList.add("slam"); });
  at(1650, function () { intro.classList.add("settle", "show"); });
  at(T_DASH, function () { intro.classList.add("dash"); });
  at(5560, function () {
    intro.classList.add("cut");
    end();
  });

  var ended = false;
  function end() {
    if (ended) {
      return;
    }
    ended = true;
    for (var i = 0; i < timers.length; i += 1) {
      window.clearTimeout(timers[i]);
    }
    intro.classList.add("go", "out");
    window.setTimeout(function () {
      intro.classList.add("split");
      document.body.style.overflow = "";
      try {
        sessionStorage.setItem("introSeen", "1");
      } catch (error) {}
    }, 250);
    window.setTimeout(function () {
      running = false;
      window.removeEventListener("pointermove", look);
      window.removeEventListener("resize", size);
      window.dispatchEvent(new Event("intro:end"));
      intro.remove();
    }, 1200);
  }
})();
