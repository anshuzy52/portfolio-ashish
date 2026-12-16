/* ============================================================
   Dune data-pad note
   Progressive enhancement for the existing .hero__note:
   - keeps the label, headline and three list messages untouched
   - rotates the three messages with a typewriter cursor and a
     sand-grain dissolve on one small 30 fps canvas
   - pauses when the tab is hidden, off-screen, or reduced motion
   ============================================================ */
(function () {
  "use strict";

  var aside = document.querySelector(".hero__note");
  var list = aside ? aside.querySelector(".note__list") : null;
  if (!aside || !list || aside.classList.contains("note-pad")) {
    return;
  }

  var items = Array.prototype.filter.call(list.children, function (child) {
    return child.tagName === "LI";
  });
  if (items.length < 2) {
    return;
  }

  /* Read the messages exactly as authored before enhancing the note. */
  var messages = items.map(function (item) {
    var iconNode = item.querySelector('span[aria-hidden="true"]');
    var icon = iconNode ? iconNode.textContent.replace(/\s+/g, " ").trim() : "";
    var clone = item.cloneNode(true);
    var cloneIcon = clone.querySelector('span[aria-hidden="true"]');
    if (cloneIcon) {
      cloneIcon.parentNode.removeChild(cloneIcon);
    }
    var text = clone.textContent.replace(/\s+/g, " ").trim();
    return { icon: icon || "✦", text: text };
  });

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function toChars(text) {
    return typeof Array.from === "function" ? Array.from(text) : text.split("");
  }

  /* ---------- build the additive pad DOM ---------- */

  var padFrame = make("div", "note-pad__frame");
  padFrame.setAttribute("aria-hidden", "true");
  ["tl", "tr", "bl", "br"].forEach(function (position) {
    padFrame.appendChild(make("span", "note-pad__corner note-pad__corner--" + position));
  });

  var screen = make("div", "note-pad__screen");
  screen.setAttribute("aria-hidden", "true");

  var sweep = make("span", "note-pad__sweep");

  var meta = make("div", "note-pad__meta");
  var metaLabel = make("span", "note-pad__meta-label", "dune terminal // 01");
  var dots = make("span", "note-pad__dots");
  var dotNodes = messages.map(function () {
    var dot = make("i", "note-pad__dot");
    dots.appendChild(dot);
    return dot;
  });
  meta.appendChild(metaLabel);
  meta.appendChild(dots);

  var textRow = make("div", "note-pad__text");
  var icon = make("span", "note-pad__icon");
  var typebox = make("span", "note-pad__typebox");
  var typed = make("span", "note-pad__typed");
  var cursor = make("span", "note-pad__cursor");
  typebox.appendChild(typed);
  typebox.appendChild(cursor);
  textRow.appendChild(icon);
  textRow.appendChild(typebox);

  screen.appendChild(sweep);
  screen.appendChild(meta);
  screen.appendChild(textRow);

  var canvas = make("canvas", "note-pad__dust");
  canvas.setAttribute("aria-hidden", "true");
  var ctx = canvas.getContext ? canvas.getContext("2d") : null;

  var live = make("p", "sr-only");
  live.setAttribute("aria-live", "polite");
  live.setAttribute("aria-atomic", "true");

  aside.appendChild(padFrame);
  aside.appendChild(screen);
  if (ctx) {
    aside.appendChild(canvas);
  }
  aside.appendChild(live);
  aside.classList.add("note-pad");
  list.setAttribute("aria-hidden", "true");

  /* ---------- timing / state ---------- */

  var FRAME_MS = 1000 / 30;
  var CHAR_MS = 27;
  var HOLD_MS = 3100;
  var DISSOLVE_TOTAL = 1180;
  var GAP_MS = 380;
  var SWEEP_MS = 5200;

  var GRAIN_COLORS = ["#FFD28C", "#E9A85F", "#F7C27D", "#C6874E", "#FFE3B0"];
  var TAU = Math.PI * 2;

  if (!ctx) {
    aside.classList.add("is-static");
    return;
  }

  var running = false;
  var rafId = 0;
  var lastNow = 0;
  var clock = 0;
  var inView = true;
  var phase = "typing";
  var phaseStart = 0;
  var msgIndex = 0;
  var currentChars = [];
  var lastCharCount = -1;
  var lastCursor = -1;
  var iconTimer = 0;

  var charAnims = [];
  var grains = [];
  var dustParticles = [];

  var dpr = 1;
  var cw = 0;
  var ch = 0;
  var screenH = 0;

  function now() {
    return window.performance && window.performance.now ? window.performance.now() : Date.now();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* ---------- sizing ---------- */

  function measure() {
    var rect = canvas.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    screenH = screen.offsetHeight || 200;
    if (!dustParticles.length) {
      initDust();
    }
  }

  function initDust() {
    dustParticles = [];
    var count = window.innerWidth < 640 ? 16 : 22;
    for (var i = 0; i < count; i += 1) {
      var angle = Math.random() * TAU;
      var reach = 0.72 + Math.random() * 0.32;
      dustParticles.push({
        x: cw / 2 + Math.cos(angle) * (cw / 2) * reach,
        y: ch / 2 + Math.sin(angle) * (ch / 2) * reach,
        vx: 5 + Math.random() * 13,
        vy: 7 + Math.random() * 16,
        size: 0.7 + Math.random() * 1.1,
        alpha: 0.14 + Math.random() * 0.3,
        phase: Math.random() * TAU
      });
    }
  }

  /* ---------- messages ---------- */

  function setCursor(value) {
    if (Math.abs(value - lastCursor) < 0.02) {
      return;
    }
    lastCursor = value;
    cursor.style.opacity = value.toFixed(2);
  }

  function setDots(index) {
    dotNodes.forEach(function (dot, dotIndex) {
      dot.classList.toggle("is-active", dotIndex === index);
    });
  }

  function beginMessage(index, at) {
    msgIndex = index;
    phase = "typing";
    phaseStart = at;
    currentChars = toChars(messages[index].text);
    lastCharCount = -1;
    grains = [];
    charAnims = [];
    typed.textContent = "";
    icon.textContent = messages[index].icon;
    icon.classList.add("is-on");
    metaLabel.textContent = "dune terminal // " + (index + 1 < 10 ? "0" : "") + (index + 1);
    setDots(index);
    cursor.style.opacity = "1";
    lastCursor = 1;
    if (iconTimer) {
      window.clearTimeout(iconTimer);
      iconTimer = 0;
    }
  }

  function spawnGrain(x, y) {
    if (grains.length >= 180) {
      return;
    }
    grains.push({
      x: x,
      y: y,
      vx: 16 + Math.random() * 62,
      vy: -8 + Math.random() * 30,
      gravity: 150 + Math.random() * 90,
      age: 0,
      life: 0.55 + Math.random() * 0.55,
      size: 1 + Math.random() * 1.9,
      rot: Math.random() * TAU,
      spin: (Math.random() - 0.5) * 9,
      phase: Math.random() * TAU,
      color: GRAIN_COLORS[Math.floor(Math.random() * GRAIN_COLORS.length)]
    });
  }

  function startDissolve(at) {
    var chars = currentChars;
    var i = 0;
    typed.textContent = "";
    grains = [];
    charAnims = [];

    while (i < chars.length) {
      if (chars[i] === " ") {
        typed.appendChild(document.createTextNode(" "));
        i += 1;
        continue;
      }
      var word = make("span", "note-pad__word");
      while (i < chars.length && chars[i] !== " ") {
        var glyph = make("span", "note-pad__char", chars[i]);
        word.appendChild(glyph);
        charAnims.push(glyph);
        i += 1;
      }
      typed.appendChild(word);
    }

    var count = charAnims.length;
    var canvasRect = canvas.getBoundingClientRect();
    var anims = [];
    for (var c = 0; c < count; c += 1) {
      var span = charAnims[c];
      var rect = span.getBoundingClientRect();
      var centerX = rect.left - canvasRect.left + rect.width / 2;
      var centerY = rect.top - canvasRect.top + rect.height / 2;
      spawnGrain(centerX + (Math.random() - 0.5) * rect.width, centerY + (Math.random() - 0.5) * rect.height);
      spawnGrain(centerX + (Math.random() - 0.5) * rect.width, centerY + (Math.random() - 0.5) * rect.height);
      anims.push({
        el: span,
        delay: (c / Math.max(1, count - 1)) * 260 + Math.random() * 70,
        dur: 520 + Math.random() * 220,
        dx: 9 + Math.random() * 26,
        dy: 4 + Math.random() * 18,
        rot: (Math.random() - 0.5) * 75,
        done: false
      });
    }
    charAnims = anims;
    phase = "dissolving";
    phaseStart = at;
  }

  function updateMessage(t) {
    if (phase === "typing") {
      var elapsed = t - phaseStart;
      var count = Math.min(currentChars.length, Math.floor(elapsed / CHAR_MS));
      if (count !== lastCharCount) {
        lastCharCount = count;
        typed.textContent = currentChars.slice(0, count).join("");
      }
      if (count >= currentChars.length) {
        typed.textContent = messages[msgIndex].text;
        live.textContent = messages[msgIndex].text;
        phase = "holding";
        phaseStart = t;
      }
    } else if (phase === "holding") {
      if (t - phaseStart >= HOLD_MS) {
        startDissolve(t);
      }
    } else if (phase === "dissolving") {
      var dElapsed = t - phaseStart;
      for (var i = 0; i < charAnims.length; i += 1) {
        var anim = charAnims[i];
        if (anim.done) {
          continue;
        }
        var progress = (dElapsed - anim.delay) / anim.dur;
        if (progress < 0) {
          continue;
        }
        if (progress >= 1) {
          anim.done = true;
          anim.el.style.opacity = "0";
          anim.el.style.transform =
            "translate3d(" + anim.dx.toFixed(1) + "px," + anim.dy.toFixed(1) + "px,0) rotate(" + anim.rot.toFixed(1) + "deg)";
          continue;
        }
        var eased = progress * progress;
        anim.el.style.opacity = (1 - progress).toFixed(3);
        anim.el.style.transform =
          "translate3d(" + (anim.dx * eased).toFixed(1) + "px," +
          ((anim.dy + progress * 10) * eased).toFixed(1) + "px,0) rotate(" + (anim.rot * eased).toFixed(1) + "deg)";
      }
      if (dElapsed >= DISSOLVE_TOTAL) {
        typed.textContent = "";
        charAnims = [];
        icon.classList.remove("is-on");
        phase = "gap";
        phaseStart = t;
      }
    } else if (phase === "gap") {
      if (!iconTimer && t - phaseStart >= GAP_MS) {
        iconTimer = window.setTimeout(function () {
          iconTimer = 0;
          if (phase === "gap" && !motionQuery.matches) {
            beginMessage((msgIndex + 1) % messages.length, clock);
          }
        }, 140);
      }
    }
  }

  function updateCursor(t) {
    var target = 0;
    if (phase === "typing") {
      target = 1;
    } else if (phase === "holding") {
      target = Math.floor((t - phaseStart) / 260) % 2 === 0 ? 1 : 0.1;
    } else if (phase === "dissolving") {
      var elapsed = t - phaseStart;
      target = elapsed < 260 ? 1 : Math.max(0, 1 - (elapsed - 260) / 220);
    }
    setCursor(target);
  }

  /* ---------- canvas particles ---------- */

  function drawCanvas(t, dt) {
    if (!cw || !ch) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    for (var i = 0; i < dustParticles.length; i += 1) {
      var p = dustParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > cw + 6) {
        p.x = -6;
        p.y = Math.random() * ch;
      }
      if (p.y > ch + 6) {
        p.y = -6;
        p.x = Math.random() * cw;
      }
      var alpha = p.alpha * (0.62 + 0.38 * Math.sin(t * 0.0018 + p.phase));
      if (alpha <= 0.01) {
        continue;
      }
      ctx.fillStyle = "rgba(247,201,139," + alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }

    for (var g = grains.length - 1; g >= 0; g -= 1) {
      var grain = grains[g];
      grain.age += dt;
      grain.vy += grain.gravity * dt;
      grain.x += (grain.vx + Math.sin((grain.age + grain.phase) * 5) * 11) * dt;
      grain.y += grain.vy * dt;
      grain.rot += grain.spin * dt;
      if (grain.age >= grain.life || grain.y > ch + 14 || grain.x > cw + 18) {
        grains.splice(g, 1);
        continue;
      }
      var fade = 1 - grain.age / grain.life;
      ctx.globalAlpha = Math.max(0, fade);
      ctx.fillStyle = grain.color;
      ctx.save();
      ctx.translate(grain.x, grain.y);
      ctx.rotate(grain.rot);
      ctx.fillRect(-grain.size / 2, -grain.size * 0.35, grain.size, grain.size * 0.7);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- main 30 fps loop ---------- */

  function update(t, dt) {
    var fx = Math.sin(t * 0.00042) * 2.2 + Math.sin(t * 0.00017 + 1.2) * 1;
    var fy = Math.sin(t * 0.00055 + 0.8) * 3;
    var rot = Math.sin(t * 0.00031 + 0.5) * 0.65;
    aside.style.transform =
      "translate3d(" + fx.toFixed(2) + "px," + fy.toFixed(2) + "px,0) rotate(" + rot.toFixed(2) + "deg)";

    var sweepPhase = (t % SWEEP_MS) / SWEEP_MS;
    var sweepY = (-0.62 + sweepPhase * 2.35) * screenH;
    sweep.style.transform = "translate3d(0," + sweepY.toFixed(1) + "px,0)";

    updateMessage(t);
    updateCursor(t);
    drawCanvas(t, dt);
  }

  function frame(nowTime) {
    if (!running) {
      return;
    }
    rafId = window.requestAnimationFrame(frame);
    if (document.hidden) {
      return;
    }
    var delta = nowTime - lastNow;
    if (delta < FRAME_MS - 0.5) {
      return;
    }
    lastNow = nowTime;
    var dt = Math.min(delta / 1000, 0.066);
    clock += dt * 1000;
    update(clock, dt);
  }

  function startLoop() {
    if (running || aside.classList.contains("is-static") || document.hidden || !inView) {
      return;
    }
    running = true;
    lastNow = now() - FRAME_MS;
    rafId = window.requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  /* ---------- static fallback ---------- */

  function renderStatic() {
    typed.textContent = "";
    messages.forEach(function (message) {
      var row = make("span", "np-static-row");
      row.appendChild(make("span", "np-static-icon", message.icon));
      row.appendChild(make("span", "np-static-text", message.text));
      typed.appendChild(row);
    });
    live.textContent = "";
  }

  function applyMotionPreference() {
    if (motionQuery.matches) {
      stopLoop();
      if (iconTimer) {
        window.clearTimeout(iconTimer);
        iconTimer = 0;
      }
      aside.classList.add("is-static");
      aside.style.transform = "";
      grains = [];
      charAnims = [];
      phase = "static";
      cursor.style.opacity = "0";
      lastCursor = 0;
      icon.classList.remove("is-on");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      renderStatic();
    } else {
      aside.classList.remove("is-static");
      clock = 0;
      measure();
      beginMessage(0, 0);
      update(0, 0);
      startLoop();
    }
  }

  /* ---------- events ---------- */

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  window.addEventListener("resize", function () {
    if (!motionQuery.matches) {
      measure();
    }
  });

  if (typeof window.ResizeObserver === "function") {
    var resizeObserver = new ResizeObserver(function () {
      if (!motionQuery.matches) {
        measure();
      }
    });
    resizeObserver.observe(aside);
  }

  if ("IntersectionObserver" in window) {
    var intersectionObserver = new IntersectionObserver(function (entries) {
      var entry = entries[0];
      inView = Boolean(entry && entry.isIntersecting);
      if (inView) {
        startLoop();
      } else {
        stopLoop();
      }
    }, { threshold: 0.04 });
    intersectionObserver.observe(aside);
  }

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", applyMotionPreference);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(applyMotionPreference);
  }

  /* ---------- boot ---------- */

  if (motionQuery.matches) {
    applyMotionPreference();
  } else {
    measure();
    beginMessage(0, 0);
    update(0, 0);
    startLoop();
  }
})();
