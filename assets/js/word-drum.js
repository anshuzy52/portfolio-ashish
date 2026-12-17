/* ============================================================
   Fullscreen 3D word-drum intro
   - Covers the window for a moment on page open: the 16-row
     LEARN / BUILD / SHARE drum starts tiny, spins and grows to
     fill the whole screen, then fades away to reveal the site.
   - Plays once the page has finished loading, so it is never
     missed behind a slow load. No visible controls; Escape or
     Enter quietly ends it early.
   - Never runs when prefers-reduced-motion is on.
   Removing this file + word-drum.css (and its tags) restores the
   normal page with no intro animation.
   ============================================================ */
(function () {
  "use strict";

  var DURATION_MS = 2500;
  var FADE_MS = 560;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionQuery.matches || document.querySelector(".word-drum")) {
    return;
  }

  var rows = [];
  for (var i = 1; i <= 16; i += 1) {
    rows.push('<span style="--i:' + i + '"><i>LEARN</i> BUILD <i>SHARE</i></span>');
  }

  var stage = document.createElement("div");
  stage.className = "word-drum";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML =
    '<div class="word-drum__scene">' +
      '<div class="word-drum__drum">' + rows.join("") + "</div>" +
    "</div>";

  document.body.appendChild(stage);
  document.documentElement.classList.add("is-drum-active");

  var started = false;
  var finished = false;
  var timer = 0;

  function finish() {
    if (finished) {
      return;
    }
    finished = true;
    if (timer) {
      window.clearTimeout(timer);
      timer = 0;
    }
    stage.classList.add("is-lifting");
    document.documentElement.classList.remove("is-drum-active");
    window.setTimeout(function () {
      if (stage.parentNode) {
        stage.parentNode.removeChild(stage);
      }
    }, FADE_MS + 60);
  }

  function start() {
    if (started || finished) {
      return;
    }
    started = true;
    stage.classList.add("is-playing");
    timer = window.setTimeout(finish, DURATION_MS);
  }

  function waitForLoad() {
    if (document.readyState === "complete") {
      window.requestAnimationFrame(start);
    } else {
      window.addEventListener("load", function () {
        window.requestAnimationFrame(start);
      }, { once: true });
    }
  }

  waitForLoad();

  window.addEventListener("keydown", function (event) {
    if (!finished && (event.key === "Escape" || event.key === "Enter")) {
      finish();
    }
  });

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) {
        finish();
      }
    });
  }
})();
