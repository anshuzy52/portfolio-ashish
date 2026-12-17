/* ============================================================
   Cat intro controller
   - Pointer-driven cat tilt, rotating status lines, loader.
   - Zoom + fade out at ~2.55s, or immediately on skip.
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

  var msg = document.getElementById("msg");
  var lines = [
    "feeding the cat...",
    "bribing the recruiter...",
    "ok done. he said yes."
  ];
  var index = 0;
  if (msg) {
    msg.textContent = lines[0];
  }
  var timer = window.setInterval(function () {
    index += 1;
    if (index < lines.length) {
      if (msg) {
        msg.textContent = lines[index];
      }
    } else {
      window.clearInterval(timer);
    }
  }, 650);

  var cat = intro.querySelector(".cat");
  var pupils = document.getElementById("pupils");
  function look(event) {
    var nx = event.clientX / window.innerWidth - 0.5;
    var ny = event.clientY / window.innerHeight - 0.5;
    if (cat) {
      cat.style.setProperty("--ry", nx * 30 + "deg");
      cat.style.setProperty("--rx", -ny * 30 + "deg");
    }
    if (pupils) {
      pupils.setAttribute(
        "transform",
        "translate(" + nx * 10 + " " + ny * 10 + ")"
      );
    }
  }
  window.addEventListener("pointermove", look);

  var ended = false;
  function end() {
    if (ended) {
      return;
    }
    ended = true;
    window.clearInterval(timer);
    window.removeEventListener("pointermove", look);
    try {
      sessionStorage.setItem("introSeen", "1");
    } catch (error) {}
    intro.classList.add("done");
    document.body.style.overflow = "";
    window.setTimeout(function () {
      intro.remove();
    }, 450);
  }

  window.setTimeout(function () {
    intro.classList.add("zoom");
  }, 2000);
  window.setTimeout(end, 2550);

  var skip = document.getElementById("skip");
  if (skip) {
    skip.addEventListener("click", end);
  }
})();
