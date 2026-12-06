document.documentElement.classList.add("js");

var header = document.querySelector(".site-header");
var revealTargets = Array.from(document.querySelectorAll(".reveal"));
var copyButton = document.querySelector("[data-copy-email]");
var copyStatus = document.querySelector("[data-copy-status]");
var dock = document.querySelector("[data-dock]");
var contact = document.getElementById("contact");
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var themeToggle = document.querySelector("[data-theme-toggle]");
var themeLabel = document.querySelector("[data-theme-label]");
var THEME_KEY = "ashish-portfolio-theme";
var THEMES = [
  { id: "bright", label: "Bright" },
  { id: "dark", label: "Dark" },
  { id: "purple", label: "Purple" },
  { id: "pink", label: "Pink" },
  { id: "yellow", label: "Yellow" }
];
var currentTheme = "bright";

function readStoredTheme() {
  try {
    return window.localStorage.getItem(THEME_KEY);
  } catch (error) {
    return null;
  }
}

function findTheme(id) {
  for (var i = 0; i < THEMES.length; i += 1) {
    if (THEMES[i].id === id) {
      return THEMES[i];
    }
  }
  return null;
}

function applyTheme(id, persist) {
  var theme = findTheme(id) || THEMES[0];
  currentTheme = theme.id;
  document.documentElement.setAttribute("data-theme", theme.id);
  if (themeLabel) {
    themeLabel.textContent = theme.label;
  }
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", "Switch color theme. Current theme: " + theme.label);
  }
  if (persist) {
    try {
      window.localStorage.setItem(THEME_KEY, theme.id);
    } catch (error) {
      return;
    }
  }
}

applyTheme(readStoredTheme() || "bright", false);

if (themeToggle) {
  themeToggle.addEventListener("click", function () {
    var index = 0;
    for (var i = 0; i < THEMES.length; i += 1) {
      if (THEMES[i].id === currentTheme) {
        index = i;
        break;
      }
    }
    applyTheme(THEMES[(index + 1) % THEMES.length].id, true);
  });
}

if (header) {
  var updateHeader = function () {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
}

if ("IntersectionObserver" in window && !reducedMotion) {
  var revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  revealTargets.forEach(function (target) {
    revealObserver.observe(target);
  });
} else {
  revealTargets.forEach(function (target) {
    target.classList.add("is-visible");
  });
}

function setCopyResult(state, buttonText, statusText) {
  copyButton.dataset.copyState = state;
  copyButton.textContent = buttonText;
  if (copyStatus) {
    copyStatus.textContent = statusText;
  }
}

async function copyEmail() {
  if (!copyButton) {
    return;
  }

  var email = copyButton.dataset.email || "aashishsahutwi@gmail.com";

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      var input = document.createElement("textarea");
      input.value = email;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      var copied = document.execCommand("copy");
      input.remove();
      if (!copied) {
        throw new Error("Clipboard unavailable");
      }
    }
    setCopyResult("success", "Email copied ✓", "Copied " + email + " to your clipboard.");
  } catch (error) {
    setCopyResult("error", "Copy didn’t work", "Select the email address above and copy it manually.");
  }
}

if (copyButton) {
  copyButton.addEventListener("click", copyEmail);
}

function setDockHidden(hidden) {
  if (dock) {
    dock.classList.toggle("is-hidden", hidden);
  }
}

if (dock && contact && "IntersectionObserver" in window) {
  var dockObserver = new IntersectionObserver(function (entries) {
    setDockHidden(entries[0].isIntersecting);
  }, { threshold: 0.2 });

  dockObserver.observe(contact);
} else if (dock && contact) {
  var updateDock = function () {
    var rect = contact.getBoundingClientRect();
    setDockHidden(rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25);
  };
  window.addEventListener("scroll", updateDock, { passive: true });
  window.addEventListener("resize", updateDock);
  updateDock();
}

var reviewForm = document.querySelector("[data-review-form]");

if (reviewForm) {
  var ratingInputs = Array.from(reviewForm.querySelectorAll('input[name="rating"]'));
  var ratingValue = reviewForm.querySelector("[data-rating-value]");
  var reviewStatus = reviewForm.querySelector("[data-review-status]");
  var reviewMessage = reviewForm.querySelector('textarea[name="message"]');
  var reviewSubmit = reviewForm.querySelector('button[type="submit"]');
  var reviewSubmitLabel = reviewSubmit ? reviewSubmit.textContent : "Send feedback";

  var updateRating = function () {
    var selected = reviewForm.querySelector('input[name="rating"]:checked');
    if (ratingValue) {
      ratingValue.textContent = selected
        ? "You rated this " + selected.value + " out of 5"
        : "Tap a star to rate";
    }
  };

  var setReviewStatus = function (state, message) {
    if (!reviewStatus) {
      return;
    }
    if (state) {
      reviewStatus.dataset.state = state;
    } else {
      reviewStatus.removeAttribute("data-state");
    }
    reviewStatus.textContent = message;
  };

  var resetReview = function () {
    reviewForm.reset();
    updateRating();
  };

  var setReviewLoading = function (loading) {
    if (!reviewSubmit) {
      return;
    }
    reviewSubmit.disabled = loading;
    reviewSubmit.textContent = loading ? "Sending…" : reviewSubmitLabel;
  };

  ratingInputs.forEach(function (input) {
    input.addEventListener("change", updateRating);
  });

  reviewForm.addEventListener("input", function () {
    if (reviewStatus && reviewStatus.dataset.state === "error") {
      setReviewStatus("", "");
    }
  });

  reviewForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var selected = reviewForm.querySelector('input[name="rating"]:checked');
    if (!selected) {
      setReviewStatus("error", "Pick a star rating first.");
      var firstStar = reviewForm.querySelector("#rating-5");
      if (firstStar) {
        firstStar.focus();
      }
      return;
    }

    if (reviewMessage && reviewMessage.value.trim().length < 3) {
      setReviewStatus("error", "Add a short note so I know what to improve.");
      reviewMessage.focus();
      return;
    }

    setReviewStatus("", "");
    setReviewLoading(true);

    var action = reviewForm.getAttribute("action") || "";

    if (action.indexOf("YOUR_FORM_ID") !== -1) {
      window.setTimeout(function () {
        resetReview();
        setReviewLoading(false);
        setReviewStatus("", "Demo form ready — replace YOUR_FORM_ID in the form action to start receiving feedback.");
      }, 500);
      return;
    }

    window.fetch(action, {
      method: "POST",
      body: new window.FormData(reviewForm),
      headers: { Accept: "application/json" }
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("Request failed");
      }
      resetReview();
      setReviewStatus("success", "Thanks for the feedback — it genuinely helps.");
    }).catch(function () {
      setReviewStatus("error", "Couldn’t send just now. Please try again or email me directly.");
    }).finally(function () {
      setReviewLoading(false);
    });
  });
}
