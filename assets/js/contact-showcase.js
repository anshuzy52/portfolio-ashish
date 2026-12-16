/* ============================================================
   Contact "Say$ Hi" 3D showcase — builds the decorative stage
   inside .contact-links and starts its pop-in once, on view.
   Existing links and the copy-email button stay untouched.
   ============================================================ */
(function () {
  "use strict";

  var links = document.querySelector(".contact-links");
  if (!links || links.querySelector(".contact-showcase")) {
    return;
  }

  var stage = document.createElement("div");
  stage.className = "contact-showcase";
  stage.setAttribute("data-contact-showcase", "");
  stage.innerHTML = [
    '  <div class="contact-showcase__title" role="img" aria-label="Say hi">',
    '    <span class="ss-word ss-word--first" aria-hidden="true">Say<span class="ss-super">$</span></span>',
    '    <span class="ss-word ss-word--second" aria-hidden="true">Hi</span>',
    "  </div>",
    '  <ul class="contact-showcase__tags" aria-hidden="true">',
    "    <li>email</li>",
    "    <li>instagram</li>",
    "    <li>github</li>",
    "  </ul>"
  ].join("\n");

  links.insertBefore(stage, links.firstChild);

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function play() {
    stage.classList.add("is-playing");
  }

  if (motionQuery.matches || !("IntersectionObserver" in window)) {
    play();
  } else {
    var observer = new IntersectionObserver(function (entries, obs) {
      for (var i = 0; i < entries.length; i += 1) {
        if (entries[i].isIntersecting) {
          play();
          obs.disconnect();
          break;
        }
      }
    }, { threshold: 0.3, rootMargin: "0px 0px -6% 0px" });

    observer.observe(stage);

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", function (event) {
        if (event.matches) {
          observer.disconnect();
          play();
        }
      });
    }
  }
})();
