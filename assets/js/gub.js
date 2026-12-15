(function () {
  "use strict";

  if (document.querySelector("[data-gub]")) {
    return;
  }

  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reducedMotion = reducedMotionQuery.matches;
  var BEST_KEY = "ashish-gub-ember-best";

  var gubMarkup =
    '<div class="gub" data-gub data-mood="curious" role="button" tabindex="0" aria-grabbed="false" aria-label="Gub, a small frog-cat-glider. Drag to pick him up and place him down. Press Enter or Space to play Ember Chase.">' +
      '<span class="gub__shadow" aria-hidden="true"></span>' +
      '<div class="gub__figure" aria-hidden="true">' +
        '<svg class="gub__art" viewBox="0 0 220 220" focusable="false">' +
          '<g class="gub__tail">' +
            '<path d="M148 154c30 2 50 18 47 38-2 16-17 24-35 18 17 1 27-7 25-17-2-12-19-19-39-19Z" fill="var(--gub-body-dark)" stroke="var(--gub-ink)" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M155 166c15 0 27 5 32 14" fill="none" stroke="var(--gub-belly)" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
          '</g>' +
          '<g class="gub__flaps">' +
            '<path d="M79 119C59 108 31 114 20 139c-8 18 0 35 19 40 15 4 30-3 40-17Z" fill="var(--gub-flap)" stroke="var(--gub-body-dark)" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M141 119c20-11 48-5 59 20 8 18 0 35-19 40-15 4-30-3-40-17Z" fill="var(--gub-flap)" stroke="var(--gub-body-dark)" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M35 140c12 0 24 5 34 16M185 140c-12 0-24 5-34 16M26 157c11-1 22 3 32 12M194 157c-11-1-22 3-32 12" fill="none" stroke="var(--gub-belly)" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
          '</g>' +
          '<g class="gub__legs">' +
            '<ellipse cx="85" cy="181" rx="18" ry="12" fill="var(--gub-body-dark)" stroke="var(--gub-ink)" stroke-width="3"/>' +
            '<ellipse cx="135" cy="181" rx="18" ry="12" fill="var(--gub-body-dark)" stroke="var(--gub-ink)" stroke-width="3"/>' +
            '<path d="M74 187c-4 2-5 6-3 9M85 190c-3 3-3 6 0 8M97 188c-1 3 1 6 4 8M124 188c-3 2-4 5-2 8M135 190c-2 3-1 6 2 8M147 187c-2 3-1 6 2 9" fill="none" stroke="var(--gub-belly)" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>' +
          '</g>' +
          '<g class="gub__body">' +
            '<path d="M72 119c0-30 17-49 38-49s38 19 38 49c0 34-14 55-38 55s-38-21-38-55Z" fill="var(--gub-body)" stroke="var(--gub-body-dark)" stroke-width="4" stroke-linejoin="round"/>' +
            '<ellipse cx="110" cy="139" rx="23" ry="27" fill="var(--gub-belly)" opacity=".92"/>' +
            '<path d="M81 129c-13 8-19 20-18 35 6-2 12-6 17-12M139 129c13 8 19 20 18 35-6-2-12-6-17-12" fill="none" stroke="var(--gub-body-dark)" stroke-width="12" stroke-linecap="round"/>' +
            '<circle cx="61" cy="160" r="7" fill="var(--gub-body)" stroke="var(--gub-body-dark)" stroke-width="3"/>' +
            '<circle cx="159" cy="160" r="7" fill="var(--gub-body)" stroke="var(--gub-body-dark)" stroke-width="3"/>' +
            '<path d="M96 128c9-4 19-4 28 0" fill="none" stroke="var(--gub-body-dark)" stroke-width="3" stroke-linecap="round" opacity=".35"/>' +
          '</g>' +
          '<g class="gub__head">' +
            '<g class="gub__ears">' +
              '<path class="gub__ear gub__ear--left" d="M68 70c-10-22-5-38 11-45 14-6 27 4 30 24l2 24Z" fill="var(--gub-body)" stroke="var(--gub-body-dark)" stroke-width="4" stroke-linejoin="round"/>' +
              '<path class="gub__ear gub__ear--right" d="M152 70c10-22 5-38-11-45-14-6-27 4-30 24l-2 24Z" fill="var(--gub-body)" stroke="var(--gub-body-dark)" stroke-width="4" stroke-linejoin="round"/>' +
              '<path d="M76 65c-5-14-2-24 8-29 8-4 16 2 18 14l1 15Z" fill="var(--gub-flap)" opacity=".8"/>' +
              '<path d="M144 65c5-14 2-24-8-29-8-4-16 2-18 14l-1 15Z" fill="var(--gub-flap)" opacity=".8"/>' +
            '</g>' +
            '<g class="gub__horns">' +
              '<path d="M93 45c-8-11-9-21-3-29 2 8 7 14 14 18" fill="none" stroke="var(--gub-accent)" stroke-width="5" stroke-linecap="round"/>' +
              '<path d="M127 45c8-11 9-21 3-29-2 8-7 14-14 18" fill="none" stroke="var(--gub-accent)" stroke-width="5" stroke-linecap="round"/>' +
            '</g>' +
            '<path d="M59 88c0-28 19-47 51-47s51 19 51 47c0 32-21 54-51 54S59 120 59 88Z" fill="var(--gub-body)" stroke="var(--gub-body-dark)" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M76 99c-4 8-3 16 3 22 6 7 16 8 23 2-8-2-13-7-15-14Z" fill="var(--gub-flap)" opacity=".62"/>' +
            '<path d="M144 99c4 8 3 16-3 22-6 7-16 8-23 2 8-2 13-7 15-14Z" fill="var(--gub-flap)" opacity=".62"/>' +
            '<g class="gub__eyes gub__eyes--open">' +
              '<ellipse cx="86" cy="80" rx="14" ry="15" fill="var(--gub-belly)" stroke="var(--gub-body-dark)" stroke-width="3"/>' +
              '<ellipse cx="134" cy="80" rx="14" ry="15" fill="var(--gub-belly)" stroke="var(--gub-body-dark)" stroke-width="3"/>' +
              '<g class="gub__pupil">' +
                '<circle cx="87" cy="82" r="7" fill="var(--gub-ink)"/>' +
                '<circle cx="135" cy="82" r="7" fill="var(--gub-ink)"/>' +
                '<circle cx="84.5" cy="79" r="2.2" fill="var(--gub-belly)"/>' +
                '<circle cx="132.5" cy="79" r="2.2" fill="var(--gub-belly)"/>' +
              '</g>' +
            '</g>' +
            '<g class="gub__eyes gub__eyes--happy">' +
              '<path d="M74 82c7-9 17-9 24 0M122 82c7-9 17-9 24 0" fill="none" stroke="var(--gub-ink)" stroke-width="4" stroke-linecap="round"/>' +
            '</g>' +
            '<g class="gub__eyes gub__eyes--wide">' +
              '<ellipse cx="86" cy="80" rx="17" ry="18" fill="var(--gub-belly)" stroke="var(--gub-body-dark)" stroke-width="3"/>' +
              '<ellipse cx="134" cy="80" rx="17" ry="18" fill="var(--gub-belly)" stroke="var(--gub-body-dark)" stroke-width="3"/>' +
              '<g class="gub__pupil">' +
                '<circle cx="88" cy="82" r="5" fill="var(--gub-ink)"/>' +
                '<circle cx="132" cy="82" r="5" fill="var(--gub-ink)"/>' +
              '</g>' +
            '</g>' +
            '<g class="gub__eyes gub__eyes--squish">' +
              '<path d="M75 86c6-7 14-9 23-5M122 81c9-4 17-2 23 5" fill="none" stroke="var(--gub-ink)" stroke-width="4" stroke-linecap="round"/>' +
            '</g>' +
            '<path d="M106 96c2 3 6 3 8 0" fill="none" stroke="var(--gub-ink)" stroke-width="3" stroke-linecap="round"/>' +
            '<g class="gub__mouth gub__mouth--smile">' +
              '<path d="M100 103c7 7 14 7 21 0" fill="none" stroke="var(--gub-ink)" stroke-width="3.4" stroke-linecap="round"/>' +
            '</g>' +
            '<g class="gub__mouth gub__mouth--open">' +
              '<path d="M99 102c2 10 20 10 22 0-8 4-14 4-22 0Z" fill="var(--gub-ink)"/>' +
              '<path d="M105 107c4-2 8-2 12 0-2 4-10 4-12 0Z" fill="var(--gub-flap)"/>' +
            '</g>' +
            '<g class="gub__mouth gub__mouth--o">' +
              '<ellipse cx="110" cy="106" rx="6" ry="7.5" fill="var(--gub-ink)"/>' +
              '<ellipse cx="110" cy="109" rx="3" ry="2.4" fill="var(--gub-flap)"/>' +
            '</g>' +
            '<g class="gub__mouth gub__mouth--flat">' +
              '<path d="M101 106c6-3 12-3 18 0" fill="none" stroke="var(--gub-ink)" stroke-width="3.4" stroke-linecap="round"/>' +
            '</g>' +
            '<path d="M48 88c-9-2-16 1-21 8M49 95c-9 1-14 5-17 12M172 88c9-2 16 1 21 8M171 95c9 1 14 5 17 12" fill="none" stroke="var(--gub-ink)" stroke-width="2.2" stroke-linecap="round" opacity=".4"/>' +
            '<path d="M104 63c3-4 9-4 12 0-1 5-3 8-6 8s-5-3-6-8Z" fill="var(--gub-accent)" opacity=".75"/>' +
          '</g>' +
        '</svg>' +
      '</div>' +
      '<span class="gub__hit" aria-hidden="true"></span>' +
    '</div>';

  var controlsMarkup =
    '<button type="button" class="gub-game-toggle" data-gub-game-toggle aria-expanded="false" aria-controls="gub-game" title="Play Ember Chase with Gub">' +
      '<span class="gub-game-toggle__icon" aria-hidden="true">✦</span>' +
      '<span class="gub-game-toggle__label">Play with Gub</span>' +
    '</button>' +
    '<div class="gub-game" id="gub-game" data-gub-game hidden>' +
      '<div class="gub-game__top">' +
        '<div>' +
          '<p class="gub-game__title">Ember chase</p>' +
          '<p class="gub-game__score"><strong data-gub-score>0</strong> caught · best <span data-gub-best>0</span></p>' +
        '</div>' +
        '<button type="button" class="gub-game__close" data-gub-game-close aria-label="Close Gub&#39;s game">×</button>' +
      '</div>' +
      '<p class="gub-game__status" data-gub-game-status role="status" aria-live="polite"></p>' +
    '</div>' +
    '<p class="sr-only" data-gub-live aria-live="polite"></p>';

  document.body.insertAdjacentHTML("beforeend", gubMarkup + controlsMarkup);

  var gub = document.querySelector("[data-gub]");
  var gameToggle = document.querySelector("[data-gub-game-toggle]");
  var gamePanel = document.querySelector("[data-gub-game]");
  var gameClose = document.querySelector("[data-gub-game-close]");
  var gameStatus = document.querySelector("[data-gub-game-status]");
  var scoreValue = document.querySelector("[data-gub-score]");
  var bestValue = document.querySelector("[data-gub-best]");
  var liveRegion = document.querySelector("[data-gub-live]");

  if (!gub || !gameToggle || !gamePanel) {
    return;
  }

  var state = { x: 16, y: 92, size: 88 };
  var dragging = false;
  var dragPointerId = null;
  var dragOffsetX = 0;
  var dragOffsetY = 0;
  var roamTimer = 0;
  var hideTimer = 0;
  var moodTimer = 0;
  var lookFrame = 0;
  var gameOpen = false;
  var score = 0;
  var best = 0;
  var embers = [];
  var pointerSeen = false;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function getHeaderOffset() {
    var header = document.querySelector(".site-header");
    return header ? Math.min(header.getBoundingClientRect().height + 10, 110) : 12;
  }

  function maxX() {
    return Math.max(8, window.innerWidth - state.size - 8);
  }

  function maxY() {
    var bottomGuard = window.innerWidth <= 640 ? 26 : 10;
    return Math.max(getHeaderOffset(), window.innerHeight - state.size - bottomGuard);
  }

  function setPosition(x, y) {
    state.x = clamp(x, 6, maxX());
    state.y = clamp(y, 6, maxY());
    gub.style.setProperty("--gub-x", Math.round(state.x) + "px");
    gub.style.setProperty("--gub-y", Math.round(state.y) + "px");
  }

  function setMood(mood) {
    gub.dataset.mood = mood;
  }

  function faceToward(deltaX) {
    if (Math.abs(deltaX) < 2) {
      return;
    }
    gub.style.setProperty("--gub-face", deltaX < 0 ? "-1" : "1");
  }

  function updateSize() {
    state.size = gub.getBoundingClientRect().width || 88;
    setPosition(state.x, state.y);
  }

  function announce(message) {
    if (liveRegion) {
      liveRegion.textContent = message;
    }
  }

  function readBest() {
    try {
      var stored = Number(window.localStorage.getItem(BEST_KEY));
      return Number.isFinite(stored) && stored > 0 ? stored : 0;
    } catch (error) {
      return 0;
    }
  }

  function saveBest(value) {
    try {
      window.localStorage.setItem(BEST_KEY, String(value));
    } catch (error) {
      /* Storage can be unavailable in private or embedded contexts. */
    }
  }

  function updateScore() {
    if (scoreValue) {
      scoreValue.textContent = String(score);
    }
    if (bestValue) {
      bestValue.textContent = String(best);
    }
  }

  function clearRoamTimers() {
    window.clearTimeout(roamTimer);
    window.clearTimeout(hideTimer);
    window.clearTimeout(moodTimer);
    roamTimer = 0;
    hideTimer = 0;
    moodTimer = 0;
  }

  function isGubFocused() {
    return document.activeElement === gub;
  }

  function setGubAvailable(available) {
    gub.classList.toggle("is-away", !available);
    if (available) {
      gub.removeAttribute("aria-hidden");
      gub.setAttribute("tabindex", "0");
    } else {
      gub.setAttribute("aria-hidden", "true");
      gub.setAttribute("tabindex", "-1");
    }
  }

  function chromePenalty(x, y) {
    var chrome = [document.querySelector("[data-dock]"), gameToggle, gamePanel];
    var penalty = 0;
    var pad = 12;

    chrome.forEach(function (element) {
      if (!element || element.hidden) {
        return;
      }
      var rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      if (
        x + state.size > rect.left - pad &&
        x < rect.right + pad &&
        y + state.size > rect.top - pad &&
        y < rect.bottom + pad
      ) {
        penalty += 120;
      }
    });

    return penalty;
  }

  function positionPenalty(x, y, ignoreGub) {
    var size = state.size;
    var points = [
      [x + size / 2, y + size / 2],
      [x + 9, y + 9],
      [x + size - 9, y + 9],
      [x + 9, y + size - 9],
      [x + size - 9, y + size - 9]
    ];
    var penalty = chromePenalty(x, y);
    var nestedText = 0;

    points.forEach(function (point) {
      var element = document.elementFromPoint(
        clamp(point[0], 0, window.innerWidth - 1),
        clamp(point[1], 0, window.innerHeight - 1)
      );
      if (!element) {
        penalty += 4;
        return;
      }
      if (element.closest("[data-gub], .gub-ember, .gub-game, .gub-game-toggle, .site-header, [data-dock]")) {
        if (!ignoreGub) {
          penalty += 80;
        }
        return;
      }
      if (element.closest("a, button, input, textarea, select, label")) {
        penalty += 55;
        return;
      }
      if (element.closest(".hero__note, .learning-panel, .project-card, .project-summary-card, .feedback-panel, .about-card, .contact-link")) {
        penalty += 38;
        return;
      }
      if (element.closest("h1, h2, h3, p, li, dt, dd, .hero__eyebrow, .section__kicker")) {
        nestedText += 1;
      }
    });

    return penalty + nestedText * 14;
  }

  function pickEdgePosition() {
    var minTop = getHeaderOffset();
    var minX = 9;
    var positions = [];
    var steps = window.innerWidth <= 640 ? 6 : 8;
    var index;

    for (index = 1; index <= steps; index += 1) {
      var ratio = index / (steps + 1);
      positions.push({ x: randomBetween(minX, maxX()), y: minTop });
      positions.push({ x: randomBetween(minX, maxX()), y: maxY() });
      positions.push({ x: minX, y: randomBetween(minTop, maxY()) });
      positions.push({ x: maxX(), y: randomBetween(minTop, maxY()) });
      if (index === Math.round(steps / 2)) {
        positions.push({
          x: minX + (maxX() - minX) * ratio,
          y: minTop + (maxY() - minTop) * ratio
        });
      }
    }

    var best = positions[0];
    var bestScore = Infinity;

    positions.forEach(function (candidate) {
      var candidateScore = positionPenalty(candidate.x, candidate.y);
      if (Math.abs(candidate.x - state.x) < 54 && Math.abs(candidate.y - state.y) < 54) {
        candidateScore += 9;
      }
      if (candidateScore < bestScore) {
        bestScore = candidateScore;
        best = candidate;
      }
    });

    return {
      x: clamp(best.x, minX, maxX()),
      y: clamp(best.y, minTop, maxY())
    };
  }

  function settleIntoPerch() {
    moodTimer = window.setTimeout(function () {
      if (!dragging && !gameOpen && !gub.classList.contains("is-away")) {
        setMood("relaxed");
      }
    }, 1200);
  }

  function scheduleRoam(delay) {
    window.clearTimeout(roamTimer);
    if (reducedMotion || document.hidden || dragging || gameOpen || isGubFocused()) {
      return;
    }
    roamTimer = window.setTimeout(function () {
      if (document.hidden || dragging || gameOpen || isGubFocused()) {
        scheduleRoam(3000);
        return;
      }
      var startX = state.x;
      var target = pickEdgePosition();
      faceToward(target.x - startX);
      setMood(Math.random() > 0.45 ? "curious" : "happy");
      setPosition(target.x, target.y);
      settleIntoPerch();
      scheduleRoam(randomBetween(4300, 7200));
    }, delay || randomBetween(3200, 5600));
  }

  function scheduleHide(delay) {
    window.clearTimeout(hideTimer);
    if (reducedMotion || document.hidden) {
      return;
    }
    hideTimer = window.setTimeout(function () {
      if (document.hidden) {
        scheduleHide(10000);
        return;
      }
      if (dragging || gameOpen || isGubFocused()) {
        scheduleHide(12000);
        return;
      }
      clearRoamTimers();
      setGubAvailable(false);
      announce("Gub is hiding for thirty seconds. He will turn up somewhere new.");
      hideTimer = window.setTimeout(function () {
        if (!document.hidden) {
          reappear();
        }
      }, 30000);
    }, delay || randomBetween(24000, 39000));
  }

  function reappear() {
    setGubAvailable(true);
    var target = pickEdgePosition();
    setPosition(target.x, target.y);
    setMood("happy");
    moodTimer = window.setTimeout(function () {
      if (!dragging && !gameOpen) {
        setMood("curious");
      }
    }, 1400);
    scheduleRoam(4200);
    scheduleHide();
  }

  function onPointerMove(event) {
    if (!pointerSeen && event.pointerType !== "mouse") {
      return;
    }

    if (dragging) {
      setPosition(
        event.clientX - dragOffsetX,
        event.clientY - dragOffsetY
      );
      return;
    }

    if (reducedMotion || lookFrame) {
      return;
    }

    var clientX = event.clientX;
    var clientY = event.clientY;
    lookFrame = window.requestAnimationFrame(function () {
      lookFrame = 0;
      var rect = gub.getBoundingClientRect();
      var centerX = rect.left + rect.width / 2;
      var centerY = rect.top + rect.height / 2;
      var dx = clamp((clientX - centerX) / 150, -1, 1);
      var dy = clamp((clientY - centerY) / 150, -1, 1);

      gub.style.setProperty("--look-x", (dx * 3.2).toFixed(1) + "px");
      gub.style.setProperty("--look-y", (dy * 2.4).toFixed(1) + "px");
    });
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();
    pointerSeen = true;
    dragging = true;
    dragPointerId = event.pointerId;
    clearRoamTimers();
    setGubAvailable(true);

    var rect = gub.getBoundingClientRect();
    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;

    gub.classList.remove("is-away", "is-squished");
    gub.classList.add("is-dragging");
    gub.setAttribute("aria-grabbed", "true");
    setMood("surprised");
    setPosition(rect.left, rect.top);

    try {
      gub.setPointerCapture(event.pointerId);
    } catch (error) {
      /* Pointer capture is a progressive enhancement. */
    }
  }

  function finishDrag(event) {
    if (!dragging) {
      return;
    }

    dragging = false;
    if (event && dragPointerId !== null) {
      try {
        if (gub.hasPointerCapture(dragPointerId)) {
          gub.releasePointerCapture(dragPointerId);
        }
      } catch (error) {
        /* Ignore capture cleanup failures. */
      }
    }
    dragPointerId = null;
    gub.classList.remove("is-dragging");
    gub.setAttribute("aria-grabbed", "false");
    setPosition(state.x, state.y);
    setMood("squished");
    gub.classList.remove("is-squished");
    void gub.offsetWidth;
    gub.classList.add("is-squished");

    window.setTimeout(function () {
      if (gameOpen && catchNearestEmber()) {
        return;
      }
      setMood(gameOpen ? "happy" : "curious");
    }, 260);

    moodTimer = window.setTimeout(function () {
      gub.classList.remove("is-squished");
      if (!gameOpen) {
        setMood("curious");
      }
      scheduleRoam(900);
      scheduleHide();
    }, 820);
  }

  function onPointerUp(event) {
    event.preventDefault();
    finishDrag(event);
  }

  function onPointerCancel(event) {
    finishDrag(event);
  }

  gub.addEventListener("pointerdown", onPointerDown);
  gub.addEventListener("pointerup", onPointerUp, { passive: false });
  gub.addEventListener("pointercancel", onPointerCancel, { passive: false });
  document.addEventListener("pointermove", onPointerMove, { passive: true });

  gub.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      setGame(!gameOpen);
    } else if (event.key === "Escape" && gameOpen) {
      event.preventDefault();
      setGame(false);
    }
  });

  gub.addEventListener("focus", function () {
    window.clearTimeout(roamTimer);
    window.clearTimeout(hideTimer);
  });

  gub.addEventListener("blur", function () {
    if (!gameOpen) {
      scheduleRoam(1800);
      scheduleHide();
    }
  });

  function removeEmbers() {
    embers.forEach(function (ember) {
      ember.remove();
    });
    embers = [];
  }

  function isSafeEmberSpot(x, y) {
    var header = getHeaderOffset();
    if (x < 30 || x > window.innerWidth - 30) {
      return false;
    }
    if (y < header + 34 || y > window.innerHeight - 96) {
      return false;
    }
    if (x < 330 && y > window.innerHeight - 280) {
      return false;
    }
    var gubCenterX = state.x + state.size / 2;
    var gubCenterY = state.y + state.size / 2;
    if (Math.hypot(x - gubCenterX, y - gubCenterY) < 100) {
      return false;
    }
    for (var i = 0; i < embers.length; i += 1) {
      var rect = embers[i].getBoundingClientRect();
      if (Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2)) < 96) {
        return false;
      }
    }
    return true;
  }

  function spawnEmber() {
    if (!gameOpen) {
      return;
    }

    var x = 0;
    var y = 0;
    var placed = false;

    for (var attempt = 0; attempt < 24; attempt += 1) {
      x = randomBetween(34, window.innerWidth - 34);
      y = randomBetween(getHeaderOffset() + 48, window.innerHeight - 100);
      if (isSafeEmberSpot(x, y)) {
        placed = true;
        break;
      }
    }

    if (!placed) {
      x = randomBetween(50, Math.max(50, window.innerWidth - 50));
      y = Math.max(getHeaderOffset() + 60, window.innerHeight * 0.45);
    }

    var ember = document.createElement("button");
    ember.type = "button";
    ember.className = "gub-ember";
    ember.setAttribute("aria-label", "Catch glowing ember");
    ember.style.left = Math.round(x) + "px";
    ember.style.top = Math.round(y) + "px";
    ember.addEventListener("click", function () {
      catchEmber(ember);
    });
    document.body.appendChild(ember);
    embers.push(ember);
  }

  function ensureEmbers() {
    while (embers.length < 3) {
      spawnEmber();
    }
  }

  function catchEmber(ember) {
    if (!gameOpen || !ember || !ember.parentNode) {
      return;
    }

    ember.remove();
    embers = embers.filter(function (item) {
      return item !== ember;
    });
    score += 1;

    if (score > best) {
      best = score;
      saveBest(best);
    }

    updateScore();
    setMood("happy");
    gub.classList.remove("is-squished", "is-celebrating");
    void gub.offsetWidth;
    gub.classList.add("is-celebrating");
    window.setTimeout(function () {
      gub.classList.remove("is-celebrating");
      if (!dragging) {
        setMood("curious");
      }
    }, 620);

    if (gameStatus) {
      gameStatus.textContent = "Caught one — nice!";
    }
    announce("Ember caught. Score " + score + ". Best " + best + ".");
    spawnEmber();
  }

  function catchNearestEmber() {
    if (!gameOpen) {
      return false;
    }

    var centerX = state.x + state.size / 2;
    var centerY = state.y + state.size / 2;
    var nearest = null;
    var nearestDistance = Infinity;

    embers.forEach(function (ember) {
      var rect = ember.getBoundingClientRect();
      var distance = Math.hypot(
        centerX - (rect.left + rect.width / 2),
        centerY - (rect.top + rect.height / 2)
      );
      if (distance < nearestDistance) {
        nearest = ember;
        nearestDistance = distance;
      }
    });

    if (nearest && nearestDistance < Math.max(62, state.size * 0.78)) {
      catchEmber(nearest);
      return true;
    }
    return false;
  }

  function setGame(open) {
    gameOpen = Boolean(open);
    gameToggle.setAttribute("aria-expanded", gameOpen ? "true" : "false");
    gamePanel.hidden = !gameOpen;

    if (gameOpen) {
      clearRoamTimers();
      setGubAvailable(true);
      setPosition(state.x, state.y);
      setMood("happy");
      updateScore();
      ensureEmbers();
      if (gameStatus) {
        gameStatus.textContent = "Drag Gub onto an ember, or tap one.";
      }
      announce("Ember Chase started. Drag Gub onto an ember, or tap an ember.");
    } else {
      removeEmbers();
      if (gameStatus) {
        gameStatus.textContent = "";
      }
      setMood("curious");
      scheduleRoam(2200);
      scheduleHide();
    }
  }

  gameToggle.addEventListener("click", function () {
    setGame(!gameOpen);
  });

  if (gameClose) {
    gameClose.addEventListener("click", function () {
      setGame(false);
      gameToggle.focus();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && gameOpen) {
      setGame(false);
      gameToggle.focus();
    }
  });

  window.addEventListener("resize", function () {
    updateSize();
    if (gameOpen) {
      removeEmbers();
      ensureEmbers();
    }
    if (!dragging) {
      setPosition(state.x, state.y);
    }
  }, { passive: true });

  var contentNudgeTimer = 0;

  function nudgeAwayFromContent() {
    if (document.hidden || dragging || gameOpen || gub.classList.contains("is-away")) {
      return;
    }
    var currentScore = positionPenalty(state.x, state.y, true);
    if (currentScore < 42) {
      return;
    }
    var target = pickEdgePosition();
    if (positionPenalty(target.x, target.y) + 12 < currentScore) {
      faceToward(target.x - state.x);
      setMood("curious");
      setPosition(target.x, target.y);
      settleIntoPerch();
      scheduleRoam(randomBetween(3000, 4800));
    }
  }

  window.addEventListener("scroll", function () {
    window.clearTimeout(contentNudgeTimer);
    contentNudgeTimer = window.setTimeout(nudgeAwayFromContent, 240);
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    document.body.classList.toggle("is-page-hidden", document.hidden);
    if (document.hidden) {
      clearRoamTimers();
      return;
    }

    if (gub.classList.contains("is-away")) {
      window.setTimeout(function () {
        if (!document.hidden) {
          reappear();
        }
      }, 1600);
    } else {
      scheduleRoam(1800);
      scheduleHide();
    }
  });

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", function (event) {
      reducedMotion = event.matches;
      if (reducedMotion) {
        clearRoamTimers();
        setGubAvailable(true);
      } else {
        scheduleRoam(1800);
        scheduleHide();
      }
    });
  }

  best = readBest();
  updateScore();
  updateSize();

  var initialTarget = pickEdgePosition();
  state.x = clamp(initialTarget.x, 6, maxX());
  state.y = clamp(initialTarget.y, 6, maxY());
  gub.style.setProperty("--gub-x", Math.round(state.x) + "px");
  gub.style.setProperty("--gub-y", Math.round(state.y) + "px");

  window.setTimeout(function () {
    scheduleRoam(3200);
    scheduleHide();
  }, 1800);
})();
