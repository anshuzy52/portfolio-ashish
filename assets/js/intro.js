/* ============================================================
   Hamster cooking intro controller
   - Letter-by-letter "WAIT... SITE IS COOKING" headline.
   - Rotating cooking messages, pointer-driven hamster tilt.
   - Circle-wipe exit at 3s or immediately on skip.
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

  var cook = document.getElementById("cook");
  if (cook) {
    var letters = "WAIT... SITE IS COOKING".split("");
    for (var i = 0; i < letters.length; i += 1) {
      var span = document.createElement("span");
      span.textContent = letters[i] === " " ? "\u00A0" : letters[i];
      span.style.setProperty("--i", i);
      cook.appendChild(span);
    }
  }

  var msg = document.getElementById("msg");
  var lines = [
    "preheating the pixels...",
    "seasoning the CSS...",
    "almost done. do not open the oven."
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
  }, 900);

  var ham = intro.querySelector(".ham");
  function look(event) {
    var nx = event.clientX / window.innerWidth - 0.5;
    var ny = event.clientY / window.innerHeight - 0.5;
    if (ham) {
      ham.style.setProperty("--ry", nx * 30 + "deg");
      ham.style.setProperty("--rx", -ny * 30 + "deg");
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
    }, 900);
  }

  window.setTimeout(end, 3000);

  var skip = document.getElementById("skip");
  if (skip) {
    skip.addEventListener("click", end);
  }
})();
