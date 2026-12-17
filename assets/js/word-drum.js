/* ============================================================
   Fullscreen 3D word-drum intro
   - Starts immediately on page open (an inline head script hides
     the site interface before first paint, so nothing flashes
     before the animation).
   - Plays a LEARN / BUILD / COOK drum with the exact
     animate keyframes (7s ease-in-out infinite alternate) for one
     full forward cycle over the site background (no black screen),
     then fades away and the interface fades back in.
   - No visible controls; Escape or Enter quietly ends it early.
   - Never runs when prefers-reduced-motion is on.
   Removing this file + word-drum.css + the early class hook in
   index.html restores the normal page with no intro animation.
   ============================================================ */
(function () {
  "use strict";

  var DURATION_MS = 7000;
  var FADE_MS = 560;
  var REVEAL_MS = 420;
  var root = document.documentElement;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionQuery.matches || document.querySelector(".word-drum")) {
    root.classList.remove("is-drum-pending");
    return;
  }

  var rows = [];
  for (var i = 1; i <= 16; i += 1) {
    rows.push('<span style="--i:' + i + '"><i>LEARN</i> <i>BUILD</i> <i>COOK</i></span>');
  }

  var stage = document.createElement("div");
  stage.className = "word-drum";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML =
    '<div class="word-drum__scene">' +
      '<div class="word-drum__drum">' + rows.join("") + "</div>" +
    "</div>";

  document.body.appendChild(stage);
  root.classList.add("is-drum-active");

  var started = false;
  var finished = false;
  var timer = 0;
  var revealTimer = 0;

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
    /* Keep the interface hidden while the drum fades out... */
    window.setTimeout(function () {
      if (stage.parentNode) {
        stage.parentNode.removeChild(stage);
      }
      /* ...then let it fade back in. */
      root.classList.remove("is-drum-active", "is-drum-pending");
      root.classList.add("is-drum-reveal");
      revealTimer = window.setTimeout(function () {
        root.classList.remove("is-drum-reveal");
        revealTimer = 0;
      }, REVEAL_MS + 60);
    }, FADE_MS + 40);
  }

  function start() {
    if (started || finished) {
      return;
    }
    started = true;
    root.classList.remove("is-drum-pending");
    root.classList.add("is-drum-active");
    stage.classList.add("is-playing");
    timer = window.setTimeout(finish, DURATION_MS);
  }

  /* Start as soon as the drum is mounted, before any paint delay. */
  window.requestAnimationFrame(start);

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
