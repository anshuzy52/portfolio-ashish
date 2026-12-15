/* ============================================================
   Duk — chibi indie-game duck companion
   Self-contained: builds its own DOM, 32x32 pixel-art sprite
   sheet, mood overlays, sassy triggers, and daily facts loader.
   Optional API: window.Duk
   ============================================================ */
(function () {
  "use strict";

  if (window.__dukMounted || !document.body) {
    return;
  }
  window.__dukMounted = true;

  var GRID = 32;
  var SIZE = 48;
  var VANISH_MS = 30000;
  var VISIBLE_MS = 30000;
  var WALK_SPEED = 24;
  var LONG_IDLE_MS = 25000;
  var HOVER_RADIUS = 86;
  var HOVER_COOLDOWN_MS = 7500;
  var EXIT_COOLDOWN_MS = 16000;
  var POS_KEY = "duk-pos";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

  var PALETTE = {
    O: "#241F18", /* dark ink outline */
    W: "#FFF9EE", /* warm cream-white plumage */
    H: "#FFFFFF", /* bright highlight */
    S: "#E6D5B8", /* soft feather shadow */
    D: "#CBB799", /* deeper wing crease */
    B: "#FF9336", /* bright orange bill & feet */
    b: "#D96218", /* shaded orange bill & feet */
    T: "#67B7F7", /* tiny tear / sweat drop */
    R: "#FF6B35", /* cone / accent orange */
    r: "#C94A1E", /* cone / accent shade */
    G: "#3F6A4B", /* cap / explorer green */
    g: "#2A4A33", /* cap shade */
    M: "#3A2322"  /* open bill mouth interior */
  };

  /* ---------- user-authored sassy lines ---------- */

  var GREETINGS = [
    "Oh, a visitor. I didn't clean. Neither did you.",
    "Welcome. Try not to break anything. Or me.",
    "Finally. I've been here alone with my thoughts. Terrible company.",
    "Look who found the page. Congrats."
  ];

  var IDLE_LINES = [
    "Oh good, another day of being adorable for free.",
    "Thinking deeply. Mostly about bread. Don't judge.",
    "I'm not bored. I'm conserving energy. Quack.",
    "Waddling in place. Yes, it's a lifestyle."
  ];

  var SASS_LINES = [
    "I'm not short, I'm duck-sized.",
    "Yes, I can fly. No, I won't. Stop asking.",
    "My pond, my rules. Rule one: bread.",
    "I'm not grumpy. I'm just correct."
  ];

  var HOVER_LINES = [
    "Your cursor is hovering. Bold move.",
    "Personal space is a thing. Look it up.",
    "If that's not bread, I'm not interested.",
    "Keep poking. See what happens. *flaps menacingly*"
  ];

  var CLICK_LINES = [
    "Wow. Assault. Love that for me.",
    "Do I look like a button? Don't answer that.",
    "Click again. I dare you.",
    "Okay, that was kind of nice. Don't tell anyone."
  ];

  var SECTION_LINES = {
    about: "This is the human who made me. Yes, I'm the better-looking one.",
    projects: "Impressive, right? I supervised. Very hard work.",
    skills: "Fancy skills. I can only do 'quack' and 'judge'.",
    contact: "Go on, say hi. They actually reply. Unlike me."
  };

  var LONG_IDLE_LINES = [
    "Oh, you're still here? I assumed you died.",
    "Take your time. It's not like I have a career.",
    "Scrolling is free, you know. Just saying.",
    "Zzz... oh, you're back. Thrilling."
  ];

  var EMOTION_LINES = {
    happy: "Today's fine. Don't ruin it.",
    sad: "Someone took my bread. I'm totally over it. (I'm not.)",
    excited: "QUACK! Something happened! Act impressed.",
    confused: "Sorry, what? Say it slower for the duck.",
    proud: "I did nothing and it turned out great. Iconic.",
    sleepy: "Wake me when there's snacks."
  };

  var LEAVE_LINES = [
    "Leaving already? Shocking. I'm totally fine.",
    "Bye. I'll just stay here. In the pond. Alone.",
    "Come back soon. Or don't. Quack."
  ];

  var FALLBACK_FACTS = [
    "Fact: Octopuses have three hearts. Still less dramatic than CSS centering.",
    "Fact: Honey never spoils. Unlike your unread browser tabs.",
    "Fact: The first computer bug was an actual moth taped into a 1947 logbook.",
    "Web fact: HTTP 418 literally means 'I'm a teapot'. Peak engineering.",
    "Duck fact: Ducks sleep with one eye open so half their brain stays on guard.",
    "Science fact: A day on Venus is longer than a year on Venus. Mood.",
    "Dev tip: If clearing cache fixed it, it wasn't magic — it was stale state."
  ];

  /* ---------- 32x32 hand-crafted chibi duck sprite frames ---------- */

  var SPRITE_STAND = [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "...........OO...................",
    "..........OWWO..................",
    ".........OOWWWWOO...............",
    "........OWWWWWWWWO..............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWOBBBBBBO........",
    "........OWWWWWWWOBbbbbBO........",
    "........OWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWO...............",
    "......OWWWWWWWWWWO..............",
    ".....OOWWWWWWWWWWWOO............",
    "...OOWWWWWWWWWWWWWWWO...........",
    "..OWWWWWWWSSSSSWWWWWWO..........",
    "..OWWWWWWSDWWWDSWWWWWO..........",
    "...OOWWWSDWWWWWDWWWWWO..........",
    "....OWWWSDWWWWWDWWWWWO..........",
    "....OWWWWSSSSSSWWWWWSO..........",
    ".....OWWWWWWWWWWWWWWSO..........",
    ".....OWWWSSSSSSSSSSSO...........",
    "......OOOOOOOOOOOOOO............",
    "........OBO....OBO..............",
    ".......OBbBO..OBbBO.............",
    ".......OOOOO..OOOOO.............",
    "................................",
    "................................"
  ];

  var SPRITE_WALK_A = [
    "................................",
    "................................",
    "................................",
    "................................",
    "...........OO...................",
    "..........OWWO..................",
    ".........OOWWWWOO...............",
    "........OWWWWWWWWO..............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWOBBBBBBO........",
    "........OWWWWWWWOBbbbbBO........",
    "........OWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWO...............",
    "......OWWWWWWWWWWO..............",
    ".....OOWWWWWWWWWWWOO............",
    "...OOWWWWWWWWWWWWWWWO...........",
    "..OWWWWWWWSSSSSWWWWWWO..........",
    "..OWWWWWWSDWWWDSWWWWWO..........",
    "...OOWWWSDWWWWWDWWWWWO..........",
    "....OWWWSDWWWWWDWWWWWO..........",
    "....OWWWWSSSSSSWWWWWSO..........",
    ".....OWWWWWWWWWWWWWWSO..........",
    ".....OWWWSSSSSSSSSSSO...........",
    "......OOOOOOOOOOOOOO............",
    ".......OBO......OBO.............",
    "......OBbBO.....OBbBO...........",
    "......OOOOO.....OOOOO...........",
    "................................",
    "................................",
    "................................"
  ];

  var SPRITE_WALK_B = [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "...........OO...................",
    "..........OWWO..................",
    ".........OOWWWWOO...............",
    "........OWWWWWWWWO..............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWOBBBBBBO........",
    "........OWWWWWWWOBbbbbBO........",
    "........OWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWO...............",
    "......OWWWWWWWWWWO..............",
    ".....OOWWWWWWWWWWWOO............",
    "...OOWWWWWWWWWWWWWWWO...........",
    "..OWWWWWWWSSSSSWWWWWWO..........",
    "..OWWWWWWSDWWWDSWWWWWO..........",
    "...OOWWWSDWWWWWDWWWWWO..........",
    "....OWWWSDWWWWWDWWWWWO..........",
    "....OWWWWSSSSSSWWWWWSO..........",
    ".....OWWWWWWWWWWWWWWSO..........",
    ".....OWWWSSSSSSSSSSSO...........",
    "......OOOOOOOOOOOOOO............",
    ".........OBO..OBO...............",
    "........OBbBOOBbBO..............",
    "........OOOOOOOOOO..............",
    "................................",
    "................................"
  ];

  var SPRITE_SIT = [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "...........OO...................",
    "..........OWWO..................",
    ".........OOWWWWOO...............",
    "........OWWWWWWWWO..............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWOBBBBBBO........",
    "........OWWWWWWWOBbbbbBO........",
    "........OWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWO...............",
    "......OWWWWWWWWWWO..............",
    "....OOWWWWWWWWWWWWOO............",
    "..OOWWWWWWWWWWWWWWWWO...........",
    ".OWWWWWWWWSSSSSWWWWWWO..........",
    ".OWWWWWWWSDWWWDSWWWWWO..........",
    "..OOWWWWSDWWWWWDWWWWWO..........",
    "...OWWWWWSSSSSSWWWWWSO..........",
    "....OWWWWWWWWWWWWWWWSO..........",
    "....OWWWWSSSSSSSSSSSO...........",
    ".....OOOOOBbBOOOBbBOO...........",
    ".........OOOOO.OOOOO............",
    "................................",
    "................................",
    "................................"
  ];

  var SPRITE_FLAP = [
    "................................",
    "................................",
    "................................",
    "................................",
    "...........OO...................",
    "..........OWWO..................",
    ".........OOWWWWOO...............",
    "........OWWWWWWWWO..............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWWO.............",
    ".......OWWWWWWWWWOOOOOO.........",
    ".......OWWWWWWWWOBBBBBBO........",
    "........OWWWWWWWOMMMMMBO........",
    "........OWWWWWWWWOBbbbBO........",
    ".......OWWWWWWWWWOOOOOO.........",
    "....OOOWWWWWWWWWO...............",
    "...OWWWWWWWWWWWWWO..............",
    "..OWWSWWWWWWWWWWWWOO............",
    "..OOWSWWWWWWWWWWWWWWO...........",
    "...OOWWWWWSSSSSWWWWWWO..........",
    "....OOWWWSDWWWDSWWWWWO..........",
    ".....OWWWSDWWWWWDWWWWWO.........",
    ".....OWWWWSSSSSSWWWWWSO.........",
    "......OWWWWWWWWWWWWWWSO.........",
    "......OWWWSSSSSSSSSSSO..........",
    ".......OOOOOOOOOOOOOO...........",
    ".........OBO....OBO.............",
    "........OBbBO..OBbBO............",
    "........OOOOO..OOOOO............",
    "................................",
    "................................",
    "................................"
  ];

  /* Splooted flat pancake sleep pose inspired by the reference pins */
  var SPRITE_SPLOOT = [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    ".................OOOOO..........",
    "................OWWWWWO.........",
    "...............OWWWWWWWO........",
    "........OOOOOOOWWWWWWWWWO.......",
    "......OOWWWWWWWWWWWWWWWWOOOOO...",
    "....OOWWWWWWWWSSSSSWWWWWOBBBBO..",
    "...OWWWWWWWWWSDWWWDSWWWWOBbbBO..",
    "..OWWWWWWWWWWSDWWWDSWWWWOOOOOO..",
    "..OWWWWWWWWWWWSSSSSWWWWWWWWO....",
    "...OWWWWWWWWWWWWWWWWWWWWWWWO....",
    "..OBbOOWWWWWSSSSSSSSSSSSSSSO....",
    ".OBbBO.OOOOOOOOOOOOOOOOOOOO.....",
    ".OOOO...........................",
    "................................",
    "................................",
    "................................"
  ];

  /* Mood props (rendered over head when proud / excited) */
  var PROP_CAP = [
    ".........OOOOOO.................",
    "........OGGGGGGO................",
    "....OOOOOGGGGGGO................",
    "...OggggOGGGGGGO................",
    "....OOOOOGGGGGGO................"
  ];

  var PROP_CONE = [
    "...........OO...................",
    "..........ORRO..................",
    ".........OWWWWO.................",
    "........ORRRRRRO................",
    ".......OWWWWWWWWO...............",
    "......OrrrrrrrrrrO.............."
  ];

  /* ---------- tiny canvas helpers ---------- */

  function px(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, 1, 1);
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  function drawRows(ctx, rows, ox, oy) {
    for (var y = 0; y < rows.length; y += 1) {
      var row = rows[y];
      for (var x = 0; x < row.length; x += 1) {
        var ch = row.charAt(x);
        if (ch !== "." && PALETTE[ch]) {
          px(ctx, ox + x, oy + y, PALETTE[ch]);
        }
      }
    }
  }

  function drawEyes(ctx, headX, headY, mood, blinking) {
    var lx = headX + 4;
    var rx = headX + 8;
    var ey = headY + 4;

    if (mood === "sleep" || mood === "sleepy" || blinking) {
      rect(ctx, lx, ey + 1, 2, 1, PALETTE.O);
      rect(ctx, rx, ey + 1, 2, 1, PALETTE.O);
      return;
    }

    if (mood === "happy") {
      px(ctx, lx, ey + 1, PALETTE.O);
      px(ctx, lx + 1, ey, PALETTE.O);
      px(ctx, rx, ey, PALETTE.O);
      px(ctx, rx + 1, ey + 1, PALETTE.O);
      return;
    }

    if (mood === "angry") {
      /* menacing slanted brows + sharp glare */
      px(ctx, lx, ey - 1, PALETTE.O);
      px(ctx, lx + 1, ey, PALETTE.O);
      px(ctx, rx + 1, ey - 1, PALETTE.O);
      px(ctx, rx, ey, PALETTE.O);
      rect(ctx, lx, ey + 1, 2, 1, PALETTE.O);
      rect(ctx, rx, ey + 1, 2, 1, PALETTE.O);
      return;
    }

    if (mood === "sad") {
      px(ctx, lx, ey, PALETTE.O);
      px(ctx, lx + 1, ey - 1, PALETTE.O);
      px(ctx, rx, ey - 1, PALETTE.O);
      px(ctx, rx + 1, ey, PALETTE.O);
      rect(ctx, lx, ey + 1, 2, 1, PALETTE.O);
      rect(ctx, rx, ey + 1, 2, 1, PALETTE.O);
      px(ctx, lx, ey + 2, PALETTE.T);
      return;
    }

    if (mood === "confused") {
      px(ctx, lx, ey - 1, PALETTE.O);
      px(ctx, lx + 1, ey - 1, PALETTE.O);
      rect(ctx, lx, ey, 2, 2, PALETTE.O);
      px(ctx, lx, ey, PALETTE.H);
      rect(ctx, rx, ey + 1, 2, 1, PALETTE.O);
      return;
    }

    if (mood === "proud") {
      /* cool half-lidded smug stare */
      rect(ctx, lx, ey, 2, 1, PALETTE.S);
      rect(ctx, lx, ey + 1, 2, 1, PALETTE.O);
      rect(ctx, rx, ey, 2, 1, PALETTE.S);
      rect(ctx, rx, ey + 1, 2, 1, PALETTE.O);
      return;
    }

    if (mood === "excited") {
      rect(ctx, lx, ey, 2, 2, PALETTE.O);
      px(ctx, lx, ey, PALETTE.H);
      rect(ctx, rx, ey, 2, 2, PALETTE.O);
      px(ctx, rx, ey, PALETTE.H);
      return;
    }

    /* neutral default indie duck eyes */
    rect(ctx, lx, ey, 2, 2, PALETTE.O);
    px(ctx, lx, ey, PALETTE.H);
    rect(ctx, rx, ey, 2, 2, PALETTE.O);
    px(ctx, rx, ey, PALETTE.H);
  }

  function drawDuck(ctx, opts) {
    ctx.clearRect(0, 0, GRID, GRID);
    ctx.save();
    if (opts.facing < 0) {
      ctx.setTransform(-1, 0, 0, 1, GRID, 0);
    }

    var sprite = SPRITE_STAND;
    var headX = 7;
    var headY = 6;

    if (opts.state === "sleep") {
      sprite = SPRITE_SPLOOT;
      headX = 14;
      headY = 16;
    } else if (opts.state === "sit") {
      sprite = SPRITE_SIT;
      headY = 8;
    } else if (opts.state === "react" || opts.state === "drag" || opts.mood === "excited") {
      sprite = SPRITE_FLAP;
      headY = 5;
    } else if (opts.state === "walk") {
      sprite = opts.frame ? SPRITE_WALK_A : SPRITE_WALK_B;
      headY = opts.frame ? 5 : 6;
    }

    drawRows(ctx, sprite, 0, 0);

    if (opts.state === "sleep") {
      rect(ctx, headX + 3, headY + 3, 2, 1, PALETTE.O);
      rect(ctx, headX + 7, headY + 3, 2, 1, PALETTE.O);
    } else {
      drawEyes(ctx, headX, headY, opts.mood, opts.blinking);
      if (opts.mood === "proud") {
        drawRows(ctx, PROP_CAP, 0, headY - 4);
      } else if (opts.mood === "excited") {
        drawRows(ctx, PROP_CONE, 0, headY - 5);
      }
    }

    ctx.restore();
  }

  /* ---------- DOM ---------- */

  var root = document.createElement("div");
  root.className = "duk";
  root.setAttribute("data-duk", "");
  root.setAttribute("data-duk-mood", "neutral");

  var shadow = document.createElement("span");
  shadow.className = "duk__shadow";
  shadow.setAttribute("aria-hidden", "true");

  var body = document.createElement("button");
  body.type = "button";
  body.className = "duk__body";
  body.setAttribute("aria-label", "Duk, a small duck companion. Click to talk, or drag to move.");

  var bubble = document.createElement("span");
  bubble.className = "duk__bubble";
  bubble.setAttribute("aria-hidden", "true");

  var emote = document.createElement("span");
  emote.className = "duk__emote";
  emote.setAttribute("aria-hidden", "true");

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
  root.appendChild(shadow);
  root.appendChild(bubble);
  root.appendChild(emote);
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
  var mood = "neutral";
  var moodUntil = 0;
  var deadline = 0;
  var visibleDeadline = 0;
  var idleDeadline = 0;
  var bubbleUntil = 0;
  var blinkAt = 0;
  var blinkUntil = 0;
  var lastFrame = 0;
  var lastDraw = 0;
  var lastCollisionCheck = 0;
  var lastUserInputAt = 0;
  var lastLongIdleAt = -Infinity;
  var lastHoverAt = -Infinity;
  var lastExitAt = -Infinity;
  var wasNearCursor = false;
  var bootAt = 0;
  var clickStreak = 0;
  var lastClickAt = -Infinity;
  var seenSections = {};
  var sectionCooldowns = {};
  var dynamicFacts = [];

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
      headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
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
    bubble.style.setProperty("--duk-tail", clamp(Math.round(pos.x + size / 2 - viewLeft - 4), 10, Math.max(10, width - 18)) + "px");
    root.classList.toggle("duk--bubble-below", pos.y < 145);
  }

  function setEmote(nextMood) {
    var glyph = "";
    if (nextMood === "confused") {
      glyph = "?";
    } else if (nextMood === "excited") {
      glyph = "!";
    } else if (nextMood === "angry") {
      glyph = "!!";
    } else if (nextMood === "happy") {
      glyph = "♥";
    }
    if (glyph) {
      emote.textContent = glyph;
      emote.classList.add("is-visible");
    } else {
      emote.textContent = "";
      emote.classList.remove("is-visible");
    }
  }

  function setMood(nextMood, duration) {
    mood = nextMood || "neutral";
    root.setAttribute("data-duk-mood", mood);
    setEmote(mood);
    moodUntil = duration === Infinity ? Infinity : (mood === "neutral" ? 0 : now() + (duration || 3600));
    lastDraw = 0;
  }

  function showBubble(text, duration, nextMood) {
    if (nextMood) {
      setMood(nextMood, duration || 3400);
    }
    bubble.textContent = text;
    bubble.classList.add("is-visible");
    bubbleUntil = now() + (duration || 3400);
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
  var CONTENT_BLOCKS = "h1, h2, h3, h4, p, li, dt, dd, .hero__note, .learning-panel, .featured-teaser, .projects-teaser__aside, .about-card, .project-summary-card, .wip-card";

  function pointHits(x, y, selector) {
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
      return Boolean(el.closest && el.closest(selector));
    }
    return false;
  }

  function areaMatches(x, y, selector) {
    var pad = 6;
    var points = [
      [x + pad, y + pad],
      [x + size - pad, y + pad],
      [x + pad, y + size - pad],
      [x + size - pad, y + size - pad],
      [x + size / 2, y + size / 2]
    ];
    for (var i = 0; i < points.length; i += 1) {
      if (pointHits(points[i][0], points[i][1], selector)) {
        return true;
      }
    }
    return false;
  }

  function areaBlocked(x, y) {
    return areaMatches(x, y, INTERACTIVE);
  }

  function areaCrowded(x, y) {
    return areaMatches(x, y, INTERACTIVE + ", " + CONTENT_BLOCKS);
  }

  function placeRandom() {
    var area = bounds();
    var fallback = { x: area.left, y: area.bottom };
    for (var i = 0; i < 24; i += 1) {
      var x = Math.round(between(area.left, area.right));
      var y = Math.round(between(area.top, area.bottom));
      if (!areaCrowded(x, y)) {
        pos.x = x;
        pos.y = y;
        applyPosition();
        return;
      }
      if (!areaBlocked(x, y)) {
        fallback = { x: x, y: y };
      }
    }
    pos.x = fallback.x;
    pos.y = fallback.y;
    applyPosition();
  }

  function pickTarget() {
    var area = bounds();
    var fallback = { x: area.left, y: area.bottom };
    for (var i = 0; i < 20; i += 1) {
      var nearEdge = Math.random() < 0.65;
      var x;
      if (nearEdge) {
        x = Math.random() < 0.5
          ? between(area.left, Math.min(area.left + 96, area.right))
          : between(Math.max(area.right - 96, area.left), area.right);
      } else {
        x = between(area.left, area.right);
      }
      var y = clamp(pos.y + between(-62, 62), area.top, area.bottom);
      if (!areaCrowded(x, y)) {
        target.x = x;
        target.y = y;
        return;
      }
      if (!areaBlocked(x, y)) {
        fallback = { x: x, y: y };
      }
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
    root.classList.remove("is-arriving");
    void root.offsetWidth;
  }

  function beginArrival(at) {
    refreshClasses();
    root.classList.add("is-arriving");
    enter("arrive", at, 1800);
    setMood("neutral", 0);
    showBubble(pick(GREETINGS), 4400);
    resetVisible(at);
    idleDeadline = at + between(11000, 17000);
  }

  function beginVanish(at) {
    if (state === "vanish" || state === "hidden" || state === "drag") {
      return;
    }
    hideBubble();
    setMood("neutral", 0);
    root.classList.add("is-vanishing");
    enter("vanish", at, 620);
  }

  function pickFactLine() {
    var pool = dynamicFacts.length ? dynamicFacts : FALLBACK_FACTS;
    return pick(pool);
  }

  function showAmbientThought(at) {
    var roll = Math.random();
    if (roll < 0.28) {
      showBubble(pickFactLine(), 4600, "fact");
      return;
    }
    if (roll < 0.56) {
      var emotionKeys = ["happy", "sad", "excited", "confused", "proud", "sleepy"];
      var em = pick(emotionKeys);
      showBubble(EMOTION_LINES[em], 3800, em);
      return;
    }
    if (roll < 0.78) {
      showBubble(pick(IDLE_LINES), 3600, "neutral");
      return;
    }
    showBubble(pick(SASS_LINES), 3600, "proud");
    void at;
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
        if (bubble.classList.contains("is-visible") || (mood !== "neutral" && moodUntil !== Infinity && at < moodUntil)) {
          enter("sit", at, 1800);
          break;
        }
        hideBubble();
        setMood("sleepy", Infinity);
        enter("sleep", at, between(7500, 10500));
        break;
      case "sleep":
        enter("react", at, 1500);
        showBubble("Zzz... oh, you're back. Thrilling.", 3400, "confused");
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
    lastUserInputAt = at;
    if (at - lastClickAt < 2200) {
      clickStreak += 1;
    } else {
      clickStreak = 1;
    }
    lastClickAt = at;

    root.classList.remove("is-quaking");
    void root.offsetWidth;
    root.classList.add("is-quaking");
    enter("react", at, 1300);

    if (clickStreak >= 4) {
      clickStreak = 0;
      showBubble(EMOTION_LINES.confused, 3600, "confused");
    } else if (clickStreak === 3) {
      showBubble(EMOTION_LINES.excited, 3600, "excited");
    } else {
      var line = pick(CLICK_LINES);
      var clickMood = line.indexOf("kind of nice") !== -1 ? "happy" : "excited";
      showBubble(line, 3400, clickMood);
    }
  }

  function triggerHoverReaction(at) {
    if (reduced || state === "hidden" || state === "vanish" || state === "drag") {
      return;
    }
    if (at - lastHoverAt < HOVER_COOLDOWN_MS) {
      return;
    }
    lastHoverAt = at;
    resetVisible(at);
    root.classList.remove("is-glaring");
    void root.offsetWidth;
    root.classList.add("is-glaring");
    if (state === "sleep") {
      enter("sit", at, 4200);
    }
    showBubble(pick(HOVER_LINES), 3400, "angry");
  }

  function triggerSection(sectionKey) {
    var line = SECTION_LINES[sectionKey];
    if (!line || reduced || state === "hidden" || state === "vanish" || state === "drag") {
      return;
    }
    var at = now();
    var last = sectionCooldowns[sectionKey];
    if (last !== undefined && at - last < 24000) {
      return;
    }
    sectionCooldowns[sectionKey] = at;
    resetVisible(at);
    var sectionMood = sectionKey === "projects" ? "proud" : (sectionKey === "about" ? "happy" : "neutral");
    showBubble(line, 4000, sectionMood);
  }

  function loadFactsFeed() {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
      return;
    }
    if (!window.fetch) {
      return;
    }
    window.fetch("assets/data/duk-facts.json")
      .then(function (resp) {
        return resp.ok ? resp.json() : null;
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.items)) {
          return;
        }
        var texts = [];
        for (var i = 0; i < data.items.length; i += 1) {
          var item = data.items[i];
          if (item && typeof item.text === "string" && item.text.trim()) {
            texts.push(item.text.trim());
          }
        }
        if (texts.length) {
          dynamicFacts = texts;
        }
      })
      .catch(function () {});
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
      blinkAt = at + between(2500, 5000);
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

    if (mood !== "neutral" && moodUntil !== Infinity && at >= moodUntil) {
      setMood("neutral", 0);
    }

    if (!reduced && state !== "hidden" && state !== "vanish" && state !== "drag") {
      if (at - lastUserInputAt >= LONG_IDLE_MS && at - lastLongIdleAt >= 26000 && !bubble.classList.contains("is-visible")) {
        lastLongIdleAt = at;
        var idlePick = pick(LONG_IDLE_LINES);
        var idleMood = idlePick.indexOf("Zzz") === 0 ? "sleepy" : "sad";
        showBubble(idlePick, 4200, idleMood);
      } else if (at >= idleDeadline) {
        idleDeadline = at + between(12000, 19000);
        if (!bubble.classList.contains("is-visible") && Math.random() < 0.78) {
          showAmbientThought(at);
        }
      }
    }

    if (at - lastDraw > 115) {
      lastDraw = at;
      drawDuck(ctx, {
        state: state,
        mood: mood,
        facing: facing,
        frame: Math.floor(at / 240) % 2,
        blinking: at < blinkUntil
      });
    }
  }

  /* ---------- interaction ---------- */

  function markInput() {
    lastUserInputAt = now();
  }

  document.addEventListener("mousemove", function (event) {
    var at = now();
    lastUserInputAt = at;
    if (reduced || dragging || state === "hidden" || state === "vanish") {
      return;
    }
    var cx = pos.x + size / 2;
    var cy = pos.y + size / 2;
    var dist = Math.hypot(event.clientX - cx, event.clientY - cy);
    if (dist <= HOVER_RADIUS) {
      if (!wasNearCursor) {
        wasNearCursor = true;
        triggerHoverReaction(at);
      }
    } else if (dist > HOVER_RADIUS + 26) {
      wasNearCursor = false;
    }
  }, { passive: true });

  document.addEventListener("mouseout", function (event) {
    if (reduced || state === "hidden" || state === "vanish" || state === "drag") {
      return;
    }
    if (!event.relatedTarget && event.clientY <= 8) {
      var at = now();
      if (at - lastExitAt >= EXIT_COOLDOWN_MS) {
        lastExitAt = at;
        resetVisible(at);
        showBubble(pick(LEAVE_LINES), 3600, "sad");
      }
    }
  });

  window.addEventListener("scroll", markInput, { passive: true });
  window.addEventListener("keydown", markInput, { passive: true });
  window.addEventListener("touchstart", markInput, { passive: true });

  body.addEventListener("pointerenter", function () {
    triggerHoverReaction(now());
  });

  body.addEventListener("pointerdown", function (event) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    var at = now();
    lastUserInputAt = at;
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
    setMood("excited", Infinity);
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
      enter("react", at, 1200);
      showBubble(EMOTION_LINES.sad, 3600, "sad");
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

  var themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      if (reduced || state === "hidden" || state === "vanish") {
        return;
      }
      var at = now();
      resetVisible(at);
      showBubble(EMOTION_LINES.proud, 3400, "proud");
    });
  }

  function setupSectionObserver() {
    if (!window.IntersectionObserver) {
      return;
    }
    var targets = [
      { el: document.getElementById("learning"), key: "skills" },
      { el: document.getElementById("projects"), key: "projects" },
      { el: document.getElementById("about"), key: "about" },
      { el: document.getElementById("contact"), key: "contact" }
    ];
    var map = [];
    for (var i = 0; i < targets.length; i += 1) {
      if (targets[i].el) {
        map.push(targets[i]);
      }
    }
    if (!map.length) {
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      var at = now();
      if (at - bootAt < 2200) {
        return;
      }
      for (var j = 0; j < entries.length; j += 1) {
        var entry = entries[j];
        if (!entry.isIntersecting) {
          continue;
        }
        for (var k = 0; k < map.length; k += 1) {
          if (map[k].el === entry.target) {
            var key = map[k].key;
            if (!seenSections[key] || window.scrollY > 30) {
              seenSections[key] = true;
              triggerSection(key);
            }
          }
        }
      }
    }, { threshold: 0.42 });

    for (var m = 0; m < map.length; m += 1) {
      observer.observe(map[m].el);
    }
  }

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
      lastUserInputAt = at;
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
        if (away > 12000 && state !== "hidden" && state !== "vanish") {
          showBubble("Zzz... oh, you're back. Thrilling.", 3600, "sleepy");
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
      setMood("neutral", 0);
      root.classList.remove("is-vanishing", "is-gone", "is-arriving");
      enter("sit", at, Infinity);
      drawDuck(ctx, { state: "sit", mood: "neutral", facing: facing, frame: 0, blinking: false });
    } else {
      enter("walk", at, 10000);
      pickTarget();
      resetVisible(at);
      idleDeadline = at + between(11000, 17000);
    }
  }

  if (REDUCED.addEventListener) {
    REDUCED.addEventListener("change", handleReducedChange);
  } else if (REDUCED.addListener) {
    REDUCED.addListener(handleReducedChange);
  }

  /* ---------- boot ---------- */

  var start = now();
  bootAt = start;
  lastFrame = start;
  lastUserInputAt = start;
  blinkAt = start + between(1600, 3400);
  restorePosition();
  loadFactsFeed();
  setupSectionObserver();

  if (reduced) {
    enter("sit", start, Infinity);
    drawDuck(ctx, { state: "sit", mood: "neutral", facing: facing, frame: 0, blinking: false });
  } else {
    beginArrival(start);
  }

  requestAnimationFrame(tick);

  window.Duk = {
    VANISH_MS: VANISH_MS,
    VISIBLE_MS: VISIBLE_MS,
    getState: function () {
      return state;
    },
    getMood: function () {
      return mood;
    },
    setMood: function (nextMood, withLine) {
      var at = now();
      resetVisible(at);
      if (state === "sleep") {
        enter("sit", at, 4500);
      }
      setMood(nextMood, 4000);
      if (withLine && EMOTION_LINES[nextMood]) {
        showBubble(EMOTION_LINES[nextMood], 3600, nextMood);
      }
    },
    getPosition: function () {
      return { x: Math.round(pos.x), y: Math.round(pos.y), size: size };
    },
    say: function (text, nextMood) {
      resetVisible(now());
      showBubble(String(text || ""), 3600, nextMood || "neutral");
    },
    tellFact: function () {
      var at = now();
      resetVisible(at);
      if (state === "sleep") {
        enter("sit", at, 5000);
      }
      showBubble(pickFactLine(), 4600, "fact");
    },
    triggerSection: function (key) {
      triggerSection(key);
    },
    vanish: function () {
      beginVanish(now());
    },
    appear: function () {
      placeRandom();
      beginArrival(now());
    }
  };
})();
