/* ============================================================
   Duk — a small living pixel duck for the portfolio.
   Self-contained: builds its own DOM, art, and state machine.
   Optional API: window.Duk (state + vanish/appear for checks).
   ============================================================ */
(function () {
  "use strict";

  if (window.__dukMounted || !document.body) {
    return;
  }
  window.__dukMounted = true;

  var GRID = 32;
  var SIZE = 64;
  var VANISH_MS = 30000;
  var VISIBLE_MS = 30000;
  var WALK_SPEED = 26;
  var POS_KEY = "duk-pos";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

  var PALETTE = {
    outline: "#2A241C",
    cream: "#FFF6E4",
    shade: "#EFDDBB",
    bill: "#F5823F",
    billDark: "#D9652B",
    boot: "#4F9159",
    bootDark: "#2F6339",
    eye: "#241F18",
    white: "#FFFFFF",
    blush: "#F6B4A2"
  };

  var GREETINGS = ["hy", "hy!", "hy :)"];
  var CLICK_LINES = ["what quak ??", "wut???", "quak?!", "hey!!"];
  var DROP_LINES = ["wut???", "what quak ??", "put me down??"];
  var IDLE_LINES = ["wut???", "just waddling", "u ok?", "quak.", "still here"];
  var WAKE_LINES = ["wut???", "i wasn't asleep", "hm? quak"];

  /* ---------- tiny art helpers ---------- */

  function px(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, 1, 1);
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  function buildMask(bodyY, squash, headY) {
    var mask = new Uint8Array(GRID * GRID);
    var head = { cx: 15.5, cy: 9.5 + headY, rx: 7, ry: 6.5 };
    var body = { cx: 15.5, cy: 20.5 + bodyY, rx: 8 + squash, ry: 7.5 - squash * 0.35 };

    for (var y = 0; y < GRID; y += 1) {
      for (var x = 0; x < GRID; x += 1) {
        var hx = (x + 0.5 - head.cx) / head.rx;
        var hy = (y + 0.5 - head.cy) / head.ry;
        var bx = (x + 0.5 - body.cx) / body.rx;
        var by = (y + 0.5 - body.cy) / body.ry;
        if (hx * hx + hy * hy <= 1 || bx * bx + by * by <= 1) {
          mask[y * GRID + x] = 1;
        }
      }
    }
    return mask;
  }

  function paintSilhouette(ctx, mask) {
    var x;
    var y;
    var i;
    for (y = 0; y < GRID; y += 1) {
      for (x = 0; x < GRID; x += 1) {
        i = y * GRID + x;
        if (!mask[i]) {
          continue;
        }
        px(ctx, x, y, PALETTE.cream);
        if (y > GRID - 5) {
          px(ctx, x, y, PALETTE.shade);
        }
      }
    }
    for (y = 0; y < GRID; y += 1) {
      for (x = 0; x < GRID; x += 1) {
        i = y * GRID + x;
        if (mask[i]) {
          continue;
        }
        if ((x > 0 && mask[i - 1]) || (x < GRID - 1 && mask[i + 1]) ||
            (y > 0 && mask[i - GRID]) || (y < GRID - 1 && mask[i + GRID])) {
          px(ctx, x, y, PALETTE.outline);
        }
      }
    }
  }

  function drawBoot(ctx, x, y, w, h, lift) {
    rect(ctx, x - 1, y - 1 - lift, w + 2, h + 2, PALETTE.outline);
    rect(ctx, x, y - lift, w, h, PALETTE.boot);
    rect(ctx, x, y + h - 1 - lift, w, 1, PALETTE.bootDark);
  }

  function drawBoots(ctx, pose, frame) {
    var left = 9;
    var right = 18;
    var y = 27;
    var w = 4;
    var h = 4;

    if (pose.sit) {
      y = 28;
      w = 3;
      h = 3;
      left = 10;
      right = 19;
      if (pose.dangle) {
        y = 29;
        h = 3;
      }
    } else if (pose.dangle) {
      y = 29;
      h = 3;
    }

    var leftLift = frame ? 1 : 0;
    var rightLift = frame ? 0 : 1;
    if (pose.sit || pose.dangle || pose.still) {
      leftLift = 0;
      rightLift = 0;
    }

    drawBoot(ctx, left, y, w, h, leftLift);
    drawBoot(ctx, right, y, w, h, rightLift);
  }

  function drawBill(ctx, pose) {
    if (pose.react) {
      rect(ctx, 12, 11, 8, 6, PALETTE.outline);
      rect(ctx, 13, 12, 6, 3, PALETTE.bill);
      rect(ctx, 14, 15, 4, 2, PALETTE.eye);
      px(ctx, 14, 14, PALETTE.billDark);
      return;
    }
    rect(ctx, 13, 12, 6, 4, PALETTE.outline);
    rect(ctx, 14, 13, 4, 2, PALETTE.bill);
    px(ctx, 15, 13, PALETTE.billDark);
    px(ctx, 17, 13, PALETTE.billDark);
  }

  function drawEyes(ctx, pose, blinking) {
    if (pose.sleep || blinking) {
      rect(ctx, 10, 10, 2, 1, PALETTE.eye);
      rect(ctx, 18, 10, 2, 1, PALETTE.eye);
      return;
    }

    if (pose.react) {
      rect(ctx, 9, 7, 3, 3, PALETTE.eye);
      rect(ctx, 17, 7, 3, 3, PALETTE.eye);
      px(ctx, 9, 7, PALETTE.white);
      px(ctx, 17, 7, PALETTE.white);
      return;
    }

    rect(ctx, 10, 9, 2, 2, PALETTE.eye);
    rect(ctx, 18, 9, 2, 2, PALETTE.eye);
    px(ctx, 10, 9, PALETTE.white);
    px(ctx, 18, 9, PALETTE.white);
  }

  function drawCone(ctx, pose) {
    var baseY = 7 + pose.headY;
    var rows = [
      { dy: -6, half: 1, band: 0 },
      { dy: -5, half: 2, band: 0 },
      { dy: -4, half: 3, band: 1 },
      { dy: -3, half: 4, band: 1 },
      { dy: -2, half: 5, band: 0 },
      { dy: -1, half: 6, band: 0 },
      { dy: 0, half: 7, band: 1 },
      { dy: 1, half: 8, band: 1 }
    ];
    var i;
    var row;
    var y;
    var left;
    var width;

    for (i = 0; i < rows.length; i += 1) {
      row = rows[i];
      y = baseY + row.dy;
      left = 15 - row.half;
      width = row.half * 2 + 1;
      rect(ctx, left - 1, y, width + 2, 1, PALETTE.outline);
    }

    for (i = 0; i < rows.length; i += 1) {
      row = rows[i];
      y = baseY + row.dy;
      left = 15 - row.half;
      width = row.half * 2 + 1;
      rect(ctx, left, y, width, 1, row.band ? PALETTE.white : PALETTE.bill);
    }
  }

  function drawDuck(ctx, pose, frame, blinking) {
    ctx.clearRect(0, 0, GRID, GRID);
    ctx.save();
    if (pose.facing < 0) {
      ctx.setTransform(-1, 0, 0, 1, GRID, 0);
    }

    var mask = buildMask(pose.bodyY, pose.squash, pose.headY);
    paintSilhouette(ctx, mask);
    drawBoots(ctx, pose, frame);
    rect(ctx, 8, 17, 3, 4, PALETTE.shade);
    drawEyes(ctx, pose, blinking);
    drawBill(ctx, pose);
    px(ctx, 7, 13, PALETTE.blush);
    px(ctx, 8, 13, PALETTE.blush);
    px(ctx, 22, 13, PALETTE.blush);
    px(ctx, 21, 13, PALETTE.blush);
    drawCone(ctx, pose);
    ctx.restore();
  }

  function poseFor(state, now) {
    var frame = Math.floor(now / 240) % 2;
    switch (state) {
      case "sleep":
        return { bodyY: 2, squash: 0.6, headY: 2, sleep: true, sit: true, facing: facing };
      case "sit":
        return { bodyY: 1.5, squash: 0.5, headY: 1, sit: true, facing: facing };
      case "react":
        return { bodyY: 0, squash: 0, headY: -0.5, react: true, facing: facing };
      case "drag":
        return { bodyY: 0.5, squash: -0.4, headY: 0, react: true, dangle: true, facing: facing };
      case "arrive":
        return { bodyY: 0, squash: 0, headY: 0, react: true, facing: facing };
      default:
        return { bodyY: 0, squash: 0, headY: 0, facing: facing };
    }
  }

  /* ---------- DOM ---------- */

  var root = document.createElement("div");
  root.className = "duk";
  root.setAttribute("data-duk", "");

  var body = document.createElement("button");
  body.type = "button";
  body.className = "duk__body";
  body.setAttribute("aria-label", "Duk, a small pixel duck. Click to say hi, or drag to move.");

  var bubble = document.createElement("span");
  bubble.className = "duk__bubble";
  bubble.setAttribute("aria-hidden", "true");

  var canvas = document.createElement("canvas");
  canvas.className = "duk__canvas";
  canvas.width = GRID;
  canvas.height = GRID;
  canvas.setAttribute("aria-hidden", "true");

  var zzz = document.createElement("span");
  zzz.className = "duk__zzz";
  zzz.setAttribute("aria-hidden", "true");
  zzz.innerHTML = "<span>z</span><span>z</span><span>z</span>";

  var puff = document.createElement("span");
  puff.className = "duk__puff";
  puff.setAttribute("aria-hidden", "true");
  puff.innerHTML = "<span></span><span></span><span></span><span></span><span></span><span></span>";

  body.appendChild(canvas);
  root.appendChild(bubble);
  root.appendChild(zzz);
  root.appendChild(puff);
  root.appendChild(body);
  document.body.appendChild(root);

  var ctx = canvas.getContext("2d");
  if (!ctx) {
    root.remove();
    return;
  }
  ctx.imageSmoothingEnabled = false;

  /* ---------- state ---------- */

  var state = "arrive";
  var deadline = 0;
  var visibleDeadline = 0;
  var idleDeadline = 0;
  var bubbleUntil = 0;
  var blinkAt = 0;
  var blinkUntil = 0;
  var lastFrame = 0;
  var lastDraw = 0;
  var lastCollisionCheck = 0;
  var size = SIZE;
  var pos = { x: 16, y: 0 };
  var target = { x: 16, y: 0 };
  var facing = 1;
  var dragging = false;
  var dragMoved = false;
  var dragOffset = { x: 0, y: 0 };
  var dragOrigin = { x: 0, y: 0 };
  var hiddenAt = 0;
  var reduced = REDUCED.matches;

  function now() {
    return window.performance && window.performance.now ? window.performance.now() : Date.now();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function between(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function bounds() {
    size = root.offsetWidth || SIZE;
    var header = document.querySelector(".site-header");
    var headerBottom = 0;
    if (header) {
      var headerRect = header.getBoundingClientRect();
      headerBottom = Math.max(0, headerRect.bottom);
    }
    var top = clamp(headerBottom + 10, 14, window.innerHeight - size - 80);
    var bottomInset = 24;
    var dock = document.querySelector("[data-dock]");
    if (dock) {
      var dockRect = dock.getBoundingClientRect();
      if (dockRect.width > 0) {
        bottomInset = Math.max(24, window.innerHeight - dockRect.top + 12);
      }
    }
    return {
      left: 12,
      right: Math.max(12, window.innerWidth - size - 12),
      top: top,
      bottom: Math.max(top, window.innerHeight - size - bottomInset)
    };
  }

  function applyPosition() {
    root.style.transform = "translate3d(" + Math.round(pos.x) + "px," + Math.round(pos.y) + "px,0)";
    positionBubble();
  }

  function positionBubble() {
    if (!bubble.classList.contains("is-visible")) {
      return;
    }
    var width = bubble.offsetWidth || 0;
    var viewLeft = clamp(pos.x + size / 2 - width / 2, 8, window.innerWidth - width - 8);
    bubble.style.left = Math.round(viewLeft - pos.x) + "px";
    bubble.style.setProperty("--duk-tail", Math.round(pos.x + size / 2 - viewLeft - 4) + "px");
    root.classList.toggle("duk--bubble-below", pos.y < 140);
  }

  function showBubble(text, duration) {
    bubble.textContent = text;
    bubble.classList.add("is-visible");
    bubbleUntil = now() + (duration || 2600);
    positionBubble();
  }

  function hideBubble() {
    bubble.classList.remove("is-visible");
    bubbleUntil = 0;
  }

  function enter(next, at, duration) {
    state = next;
    root.setAttribute("data-duk-state", next);
    root.classList.toggle("is-sleeping", next === "sleep");
    root.classList.toggle("is-reacting", next === "react");
    root.classList.toggle("is-arriving", next === "arrive");
    if (next !== "arrive") {
      root.classList.remove("is-arriving");
    }
    deadline = duration === Infinity ? Infinity : at + duration;
    lastDraw = 0;
  }

  var INTERACTIVE = "a, button, input, textarea, select, label, summary, [role='button'], [contenteditable='true']";

  function pointBlocked(x, y) {
    if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) {
      return true;
    }
    var stack = document.elementsFromPoint(x, y);
    for (var i = 0; i < stack.length; i += 1) {
      var el = stack[i];
      if (root.contains(el)) {
        continue;
      }
      if (el === document.documentElement || el === document.body) {
        return false;
      }
      return Boolean(el.closest && el.closest(INTERACTIVE));
    }
    return false;
  }

  function areaBlocked(x, y) {
    var pad = 7;
    var points = [
      [x + pad, y + pad],
      [x + size - pad, y + pad],
      [x + pad, y + size - pad],
      [x + size - pad, y + size - pad],
      [x + size / 2, y + size / 2]
    ];
    for (var i = 0; i < points.length; i += 1) {
      if (pointBlocked(points[i][0], points[i][1])) {
        return true;
      }
    }
    return false;
  }

  function placeRandom() {
    var area = bounds();
    var x = area.left;
    var y = area.bottom;
    for (var i = 0; i < 18; i += 1) {
      x = Math.round(between(area.left, area.right));
      y = Math.round(between(area.top, area.bottom));
      if (!areaBlocked(x, y)) {
        break;
      }
    }
    pos.x = x;
    pos.y = y;
    applyPosition();
  }

  function pickTarget() {
    var area = bounds();
    var fallback = { x: area.left, y: area.bottom };
    for (var i = 0; i < 16; i += 1) {
      var nearEdge = Math.random() < 0.55;
      var x;
      if (nearEdge) {
        x = Math.random() < 0.5
          ? between(area.left, Math.min(area.left + 96, area.right))
          : between(Math.max(area.right - 96, area.left), area.right);
      } else {
        x = between(area.left, area.right);
      }
      var y = clamp(pos.y + between(-62, 62), area.top, area.bottom);
      if (!areaBlocked(x, y)) {
        target.x = x;
        target.y = y;
        return;
      }
      fallback = { x: x, y: y };
    }
    target.x = fallback.x;
    target.y = fallback.y;
  }

  function restSafely(at) {
    if (areaBlocked(pos.x, pos.y)) {
      enter("walk", at, 8000);
      pickTarget();
      return;
    }
    enter("sit", at, between(4200, 6400));
  }

  function resetVisible(at) {
    visibleDeadline = at + VISIBLE_MS;
  }

  function refreshClasses() {
    root.classList.remove("is-vanishing", "is-gone");
    /* force the pop animation to restart on the next frame */
    root.classList.remove("is-arriving");
    void root.offsetWidth;
  }

  function beginArrival(at) {
    refreshClasses();
    root.classList.add("is-arriving");
    enter("arrive", at, 1600);
    showBubble(pick(GREETINGS), 4200);
    resetVisible(at);
    idleDeadline = at + between(14000, 22000);
  }

  function beginVanish(at) {
    if (state === "vanish" || state === "hidden" || state === "drag") {
      return;
    }
    hideBubble();
    root.classList.add("is-vanishing");
    enter("vanish", at, 640);
  }

  function nextState(at) {
    switch (state) {
      case "arrive":
      case "react":
        enter("walk", at, 10000);
        pickTarget();
        break;
      case "walk":
        restSafely(at);
        break;
      case "sit":
        hideBubble();
        enter("sleep", at, between(8000, 11000));
        break;
      case "sleep":
        enter("react", at, 1300);
        showBubble(pick(WAKE_LINES));
        break;
      case "vanish":
        root.classList.remove("is-vanishing");
        root.classList.add("is-gone");
        enter("hidden", at, VANISH_MS);
        break;
      case "hidden":
        placeRandom();
        beginArrival(at);
        break;
      default:
        enter("sit", at, between(3000, 5000));
        break;
    }
  }

  function react(at) {
    resetVisible(at);
    root.classList.remove("is-quaking");
    void root.offsetWidth;
    root.classList.add("is-quaking");
    enter("react", at, 1200);
    showBubble(pick(CLICK_LINES));
  }

  function tick(at) {
    requestAnimationFrame(tick);

    if (document.hidden) {
      return;
    }

    var dt = Math.min(at - lastFrame, 64);
    lastFrame = at;

    if (state !== "hidden" && state !== "vanish" && state !== "drag" &&
        !reduced && at >= visibleDeadline) {
      beginVanish(at);
    }

    if (at >= deadline) {
      nextState(at);
    }

    if (state === "walk") {
      var dx = target.x - pos.x;
      var dy = target.y - pos.y;
      var distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 4) {
        restSafely(at);
      } else {
        var step = WALK_SPEED * (dt / 1000);
        if (step > distance) {
          step = distance;
        }
        pos.x += (dx / distance) * step;
        pos.y += (dy / distance) * step;
        pos.x = Math.round(pos.x);
        pos.y = Math.round(pos.y);
        if (Math.abs(dx) > 0.6) {
          facing = dx > 0 ? 1 : -1;
        }
        applyPosition();
      }
    }

    if (at >= blinkAt) {
      blinkUntil = at + 170;
      blinkAt = at + between(2600, 5200);
    }

    if ((state === "walk" || state === "sit" || state === "sleep") &&
        at - lastCollisionCheck > 350) {
      lastCollisionCheck = at;
      if (areaBlocked(pos.x, pos.y)) {
        if (state !== "walk") {
          hideBubble();
          enter("walk", at, 8000);
        }
        pickTarget();
      }
    }

    if (bubbleUntil && at >= bubbleUntil) {
      hideBubble();
    }

    if (!reduced && state !== "hidden" && state !== "vanish" && at >= idleDeadline) {
      idleDeadline = at + between(15000, 26000);
      if (!bubble.classList.contains("is-visible") && Math.random() < 0.72) {
        showBubble(pick(IDLE_LINES));
      }
    }

    if (at - lastDraw > 115) {
      lastDraw = at;
      drawDuck(ctx, poseFor(state, at), Math.floor(at / 240) % 2, at < blinkUntil);
    }
  }

  /* ---------- interaction ---------- */

  body.addEventListener("pointerdown", function (event) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    var at = now();
    event.preventDefault();
    if (body.setPointerCapture && event.pointerId !== undefined) {
      try {
        body.setPointerCapture(event.pointerId);
      } catch (error) {}
    }
    dragging = true;
    dragMoved = false;
    dragOrigin.x = event.clientX;
    dragOrigin.y = event.clientY;
    dragOffset.x = event.clientX - pos.x;
    dragOffset.y = event.clientY - pos.y;
    root.classList.add("is-dragging");
    hideBubble();
    enter("drag", at, Infinity);
    resetVisible(at);
  });

  body.addEventListener("pointermove", function (event) {
    if (!dragging) {
      return;
    }
    var at = now();
    var area = bounds();
    var nextX = clamp(event.clientX - dragOffset.x, area.left, area.right);
    var nextY = clamp(event.clientY - dragOffset.y, area.top, area.bottom);
    if (Math.abs(event.clientX - dragOrigin.x) > 4 || Math.abs(event.clientY - dragOrigin.y) > 4) {
      dragMoved = true;
    }
    if (nextX !== pos.x) {
      facing = nextX > pos.x ? 1 : -1;
    }
    pos.x = Math.round(nextX);
    pos.y = Math.round(nextY);
    applyPosition();
    lastDraw = 0;
    resetVisible(at);
  });

  function endDrag(event) {
    if (!dragging) {
      return;
    }
    dragging = false;
    root.classList.remove("is-dragging");
    var at = now();
    if (dragMoved) {
      enter("react", at, 1100);
      showBubble(pick(DROP_LINES));
    } else {
      react(at);
    }
    resetVisible(at);
    persistPosition();
    if (body.releasePointerCapture && event && event.pointerId !== undefined) {
      try {
        body.releasePointerCapture(event.pointerId);
      } catch (error) {}
    }
  }

  body.addEventListener("pointerup", endDrag);
  body.addEventListener("pointercancel", endDrag);

  body.addEventListener("click", function (event) {
    /* Pointer taps are handled on pointerup; this covers keyboard activation. */
    if (event.detail === 0) {
      react(now());
    }
  });

  body.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      react(now());
    }
  });

  document.addEventListener("visibilitychange", function () {
    var at = now();
    if (document.hidden) {
      hiddenAt = at;
      root.classList.add("is-paused");
      hideBubble();
      if (!reduced && state !== "hidden" && state !== "vanish") {
        enter("sit", at, Infinity);
      }
    } else {
      var away = hiddenAt ? at - hiddenAt : 0;
      hiddenAt = 0;
      root.classList.remove("is-paused");
      lastFrame = at;
      if (!reduced) {
        if (deadline !== Infinity) {
          deadline += away;
        }
        visibleDeadline += away;
        idleDeadline += away;
        if (state === "sit") {
          deadline = at + between(2500, 5000);
        }
      }
    }
  });

  window.addEventListener("resize", function () {
    var area = bounds();
    pos.x = clamp(pos.x, area.left, area.right);
    pos.y = clamp(pos.y, area.top, area.bottom);
    if (state === "walk") {
      target.x = clamp(target.x, area.left, area.right);
      target.y = clamp(target.y, area.top, area.bottom);
    }
    applyPosition();
  });

  window.addEventListener("pagehide", persistPosition);
  window.addEventListener("beforeunload", persistPosition);

  function persistPosition() {
    try {
      window.sessionStorage.setItem(POS_KEY, JSON.stringify({
        x: pos.x / Math.max(1, window.innerWidth),
        y: pos.y / Math.max(1, window.innerHeight)
      }));
    } catch (error) {}
  }

  function restorePosition() {
    var area = bounds();
    var saved = null;
    try {
      saved = JSON.parse(window.sessionStorage.getItem(POS_KEY) || "null");
    } catch (error) {
      saved = null;
    }
    if (saved && isFinite(saved.x) && isFinite(saved.y)) {
      pos.x = clamp(saved.x * window.innerWidth, area.left, area.right);
      pos.y = clamp(saved.y * window.innerHeight, area.top, area.bottom);
      if (areaBlocked(pos.x, pos.y)) {
        placeRandom();
        return;
      }
    } else {
      pos.x = Math.round(between(area.left, Math.min(area.right, area.left + 140)));
      pos.y = area.bottom - Math.round(between(0, 40));
    }
    applyPosition();
  }

  function handleReducedChange() {
    reduced = REDUCED.matches;
    var at = now();
    if (reduced) {
      hideBubble();
      root.classList.remove("is-vanishing", "is-gone", "is-arriving");
      enter("sit", at, Infinity);
      drawDuck(ctx, poseFor("sit", at), 0, false);
    } else {
      enter("walk", at, 10000);
      pickTarget();
      resetVisible(at);
      idleDeadline = at + between(15000, 26000);
    }
  }

  if (REDUCED.addEventListener) {
    REDUCED.addEventListener("change", handleReducedChange);
  } else if (REDUCED.addListener) {
    REDUCED.addListener(handleReducedChange);
  }

  /* ---------- boot ---------- */

  root.setAttribute("data-duk-state", "arrive");
  restorePosition();

  var start = now();
  lastFrame = start;
  lastDraw = 0;
  if (reduced) {
    root.classList.remove("is-arriving");
    enter("sit", start, Infinity);
    drawDuck(ctx, poseFor("sit", start), 0, false);
  } else {
    beginArrival(start);
  }

  requestAnimationFrame(tick);

  window.Duk = {
    getState: function () {
      return state;
    },
    getPosition: function () {
      return { x: Math.round(pos.x), y: Math.round(pos.y), size: size };
    },
    vanish: function () {
      beginVanish(now());
    },
    appear: function () {
      var at = now();
      if (state === "hidden" || state === "vanish") {
        placeRandom();
        beginArrival(at);
      }
    },
    VANISH_MS: VANISH_MS,
    VISIBLE_MS: VISIBLE_MS
  };
})();
