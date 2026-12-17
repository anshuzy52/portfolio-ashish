/* ============================================================
   Fullscreen cube / ring intro controller
   - Builds the "ASHISH SAHU" letter spans.
   - Skips when prefers-reduced-motion is on or the intro was
     already shown this session.
   - Ends after 5.8s (or on SKIP), slides the panels away, then
     removes the overlay and restores scrolling.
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
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (seen || reduce) {
    intro.remove();
    return;
  }

  var name = intro.querySelector(".name");
  if (name) {
    var letters = "ASHISH SAHU".split("");
    for (var i = 0; i < letters.length; i += 1) {
      var span = document.createElement("span");
      span.textContent = letters[i] === " " ? "\u00A0" : letters[i];
      span.style.setProperty("--i", i);
      if (i > 6) {
        span.classList.add("red");
      }
      name.appendChild(span);
    }
  }

  document.body.style.overflow = "hidden";
  var ended = false;

  function end() {
    if (ended) {
      return;
    }
    ended = true;
    try {
      sessionStorage.setItem("introSeen", "1");
    } catch (error) {}
    intro.classList.add("done");
    document.body.style.overflow = "";
    window.setTimeout(function () {
      intro.remove();
    }, 1300);
  }

  window.setTimeout(end, 5800);

  var skip = document.getElementById("skip");
  if (skip) {
    skip.addEventListener("click", end);
  }
})();
