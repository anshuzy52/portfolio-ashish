/* ============================================================
   In-page 3D word-drum intro for the hero
   Creates the drum inside #hero, briefly holds the hero copy,
   then lifts the drum and reveals the information.
   ============================================================ */
(function () {
  "use strict";

  var DURATION_MS = 2400;
  var LIFT_MS = 560;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hero = document.getElementById("hero");

  if (!hero || hero.querySelector(".hero-drum") || motionQuery.matches) {
    return;
  }

  var rows = [];
  for (var i = 1; i <= 16; i += 1) {
    rows.push('<span style="--i:' + i + '"><i>LEARN</i> BUILD <i>SHARE</i></span>');
  }

  var stage = document.createElement("div");
  stage.className = "hero-drum";
  stage.setAttribute("data-word-drum", "");
  stage.innerHTML =
    '<div class="hero-drum__stage">' +
      '<div class="hero-drum__ring" aria-hidden="true">' +
        '<div class="hero-drum__drum">' + rows.join("") + "</div>" +
      "</div>" +
      '<button type="button" class="hero-drum__skip" data-word-drum-skip>Skip intro</button>' +
    "</div>";

  hero.appendChild(stage);
  hero.classList.add("is-drum-intro");

  /* Keep the temporarily hidden hero content out of the tab order. */
  var holdTargets = [hero.querySelector(".hero__copy"), hero.querySelector(".hero__note")];
  holdTargets.forEach(function (el) {
    if (el) {
      el.inert = true;
    }
  });

  var finished = false;
  var liftTimer = 0;
  var removeTimer = 0;

  function finish() {
    if (finished) {
      return;
    }
    finished = true;
    if (liftTimer) {
      window.clearTimeout(liftTimer);
      liftTimer = 0;
    }
    stage.classList.add("is-lifting");
    hero.classList.add("is-intro-revealed");
    holdTargets.forEach(function (el) {
      if (el) {
        el.inert = false;
      }
    });
    removeTimer = window.setTimeout(function () {
      if (stage.parentNode) {
        stage.parentNode.removeChild(stage);
      }
      hero.classList.remove("is-drum-intro", "is-intro-revealed");
      removeTimer = 0;
    }, LIFT_MS + 80);
  }

  var skip = stage.querySelector("[data-word-drum-skip]");
  if (skip) {
    skip.addEventListener("click", finish);
  }

  window.addEventListener("keydown", function (event) {
    if (!finished && (event.key === "Escape" || event.key === "Enter")) {
      finish();
    }
  });

  liftTimer = window.setTimeout(finish, DURATION_MS);

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) {
        finish();
      }
    });
  }
})();
