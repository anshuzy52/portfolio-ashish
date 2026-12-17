/* ============================================================
   Contact animated links showcase
   - Moves the existing Email / Instagram / GitHub links and the
     copy-email row into one dark stage, so the accounts are the
     animation (no separate written-out cards underneath).
   - Starts the pop-in once, when the stage scrolls into view.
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

  var list = document.createElement("div");
  list.className = "contact-showcase__links";
  stage.appendChild(list);

  var labels = {
    email: "Email Ashish at aashishsahutwi@gmail.com",
    instagram: "Instagram: @httpaashuu",
    github: "GitHub: anshuzy52"
  };

  var anchors = Array.prototype.slice.call(links.querySelectorAll(".contact-link"));
  anchors.forEach(function (anchor, index) {
    var icon = anchor.querySelector(".contact-link__icon");
    var label = anchor.querySelector(".contact-link__label");
    var value = anchor.querySelector(".contact-link__value");
    var oldWrapper = label ? label.parentNode : null;

    anchor.classList.add("contact-showcase__link");
    anchor.style.setProperty("--ss-delay", (index * 0.3).toFixed(2) + "s");

    var contactKey = anchor.getAttribute("data-contact");
    if (contactKey && labels[contactKey]) {
      anchor.setAttribute("aria-label", labels[contactKey]);
    }

    var body = document.createElement("span");
    body.className = "contact-showcase__body";

    if (label) {
      label.classList.add("ss-word");
      if (index === 0) {
        label.textContent = "Email";
        var sup = document.createElement("span");
        sup.className = "ss-super";
        sup.setAttribute("aria-hidden", "true");
        sup.textContent = "$";
        label.appendChild(sup);
      }
      body.appendChild(label);
    }

    if (value) {
      value.classList.add("contact-showcase__value");
      body.appendChild(value);
    }

    if (oldWrapper && oldWrapper.parentNode === anchor && oldWrapper !== icon) {
      oldWrapper.parentNode.removeChild(oldWrapper);
    }

    anchor.insertBefore(body, icon || null);
    list.appendChild(anchor);
  });

  var copyRow = links.querySelector(".copy-row");
  if (copyRow) {
    stage.appendChild(copyRow);
  }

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
    }, { threshold: 0.25, rootMargin: "0px 0px -6% 0px" });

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
