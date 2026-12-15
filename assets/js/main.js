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

Array.prototype.forEach.call(document.querySelectorAll("[data-feedback-form]"), function (form) {
  var status = form.querySelector("[data-feedback-status]");
  var message = form.querySelector("textarea[name=message]");
  var project = form.getAttribute("data-project") || "Portfolio";

  function setFeedbackStatus(state, text) {
    if (!status) {
      return;
    }
    if (state) {
      status.dataset.state = state;
    } else {
      status.removeAttribute("data-state");
    }
    status.textContent = text;
  }

  form.addEventListener("input", function () {
    if (status && status.dataset.state === "error") {
      setFeedbackStatus("", "");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!message || message.value.trim().length < 4) {
      setFeedbackStatus("error", "Add a short message so I know what to look at.");
      if (message) {
        message.focus();
      }
      return;
    }

    var data = new FormData(form);
    var kind = data.get("kind") === "bug" ? "Bug report" : "Review";
    var name = String(data.get("name") || "").trim();
    var context = String(data.get("context") || "").trim();
    var rating = String(data.get("rating") || "").trim();
    var ratingLine = /^[1-5]$/.test(rating) ? "Rating: " + rating + " out of 5" : "";
    var body = [
      kind + " for " + project,
      "",
      message.value.trim(),
      "",
      ratingLine,
      name ? "From: " + name : "",
      context ? "Context: " + context : "",
      "Page: " + window.location.href
    ].filter(Boolean).join("\n");
    var subject = kind === "Bug report"
      ? "[Bug] " + project
      : (ratingLine ? "Review (" + rating + "/5): " : "Review: ") + project;
    var href = "mailto:aashishsahutwi@gmail.com" +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    setFeedbackStatus("", "Opening your email app with this " + kind.toLowerCase() + "…");
    window.location.href = href;
  });
});

(function initVercelAnalytics() {
  var host = window.location.hostname;
  if (window.location.protocol === "file:" || host === "127.0.0.1" || host === "localhost") {
    return;
  }
  if (!window.va) {
    window.va = function () {
      (window.vaq = window.vaq || []).push(arguments);
    };
  }
  var script = document.createElement("script");
  script.defer = true;
  script.src = "/_vercel/insights/script.js";
  (document.head || document.body).appendChild(script);
})();
