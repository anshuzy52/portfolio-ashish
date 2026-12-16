/* Change 2: show the three existing sticky-note points one at a time. */
(function () {
  "use strict";

  var list = document.querySelector(".hero__note .note__list");
  if (!list) {
    return;
  }

  var items = Array.prototype.filter.call(list.children, function (child) {
    return child.tagName === "LI";
  });

  if (items.length < 2) {
    return;
  }

  var INTERVAL = 3000;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var activeIndex = 0;
  var timer = null;
  var started = false;

  function showItem(index) {
    activeIndex = (index + items.length) % items.length;
    items.forEach(function (item, itemIndex) {
      var isActive = itemIndex === activeIndex;
      item.classList.toggle("is-active", isActive);
      if (isActive) {
        item.removeAttribute("aria-hidden");
      } else {
        item.setAttribute("aria-hidden", "true");
      }
    });
  }

  function stopTimer() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!started || motionQuery.matches || document.hidden) {
      return;
    }
    timer = window.setInterval(function () {
      showItem(activeIndex + 1);
    }, INTERVAL);
  }

  function start() {
    if (started) {
      return;
    }
    started = true;
    showItem(0);
    list.classList.add("note-rotator");
    list.setAttribute("aria-live", "off");
    startTimer();
  }

  function stop() {
    started = false;
    stopTimer();
    list.classList.remove("note-rotator");
    list.removeAttribute("aria-live");
    items.forEach(function (item) {
      item.classList.remove("is-active");
      item.removeAttribute("aria-hidden");
    });
  }

  function syncMotionPreference() {
    if (motionQuery.matches) {
      stop();
    } else {
      start();
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopTimer();
    } else {
      startTimer();
    }
  });

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", syncMotionPreference);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(syncMotionPreference);
  }

  if (!motionQuery.matches) {
    start();
  }
})();
