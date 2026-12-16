/* ============================================================
   Startup 3D word-drum intro
   Runs before sandworm.js (defer order). When it plays it sets
   window.__ashishDrumHold so the sandworm waits for the lift,
   then dispatches "ashish:drum-done" as the curtain rises.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "ashish-word-drum-seen";
  var DURATION_MS = 2400;
  var LIFT_MS = 640;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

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
      /* Storage may be blocked; the intro still works once per load. */
    }
  }

  if (motionQuery.matches || readSeen() || !document.body) {
    return;
  }

  markSeen();
  window.__ashishDrumHold = true;

  var rows = [];
  for (var i = 1; i <= 16; i += 1) {
    rows.push('<span style="--i:' + i + '"><i>LEARN</i> BUILD <i>SHARE</i></span>');
  }

  var overlay = document.createElement("div");
  overlay.className = "word-drum";
  overlay.setAttribute("data-word-drum", "");
  overlay.innerHTML =
    '<div class="word-drum__ring" aria-hidden="true">' +
      '<div class="word-drum__drum">' + rows.join("") + "</div>" +
    "</div>" +
    '<button type="button" class="word-drum__skip" data-word-drum-skip>Skip intro</button>';

  document.body.appendChild(overlay);
  document.documentElement.classList.add("is-word-drum-open");

  var released = false;
  var finished = false;
  var liftTimer = 0;
  var removeTimer = 0;
  var safetyTimer = 0;

  function release() {
    if (released) {
      return;
    }
    released = true;
    window.__ashishDrumHold = false;
    if (safetyTimer) {
      window.clearTimeout(safetyTimer);
      safetyTimer = 0;
    }
    try {
      window.dispatchEvent(new CustomEvent("ashish:drum-done"));
    } catch (error) {
      var event = document.createEvent("Event");
      event.initEvent("ashish:drum-done", false, true);
      window.dispatchEvent(event);
    }
  }

  function finish() {
    if (finished) {
      return;
    }
    finished = true;
    if (liftTimer) {
      window.clearTimeout(liftTimer);
      liftTimer = 0;
    }
    /* Start the sandworm intro as the curtain begins lifting. */
    release();
    overlay.classList.add("is-lifting");
    removeTimer = window.setTimeout(function () {
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
      document.documentElement.classList.remove("is-word-drum-open");
    }, LIFT_MS + 60);
  }

  var skip = overlay.querySelector("[data-word-drum-skip]");
  if (skip) {
    skip.addEventListener("click", finish);
  }

  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) {
      finish();
    }
  });

  window.addEventListener("keydown", function (event) {
    if (!finished && (event.key === "Escape" || event.key === "Enter")) {
      finish();
    }
  });

  /* Never hold the sandworm longer than the drum itself. */
  safetyTimer = window.setTimeout(release, DURATION_MS + 500);
  liftTimer = window.setTimeout(finish, DURATION_MS);
})();
