document.documentElement.classList.add("js");

var header = document.querySelector(".site-header");
var revealTargets = Array.from(document.querySelectorAll(".reveal"));
var copyButton = document.querySelector("[data-copy-email]");
var copyStatus = document.querySelector("[data-copy-status]");
var dock = document.querySelector("[data-dock]");
var contact = document.getElementById("contact");
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
