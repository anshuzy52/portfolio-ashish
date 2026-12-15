(function () {
  var STORAGE_PREFIX = "ashish-rating-";

  function readRating(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function saveRating(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function slugify(value) {
    return String(value || "project")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project";
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-rating]"), function (root) {
    var project = root.getAttribute("data-rating-project") || "Project";
    var key = STORAGE_PREFIX + slugify(project);
    var stars = root.querySelector("[data-rating-stars]");
    var status = root.querySelector("[data-rating-status]");
    var inputs = Array.prototype.slice.call(root.querySelectorAll("input[name='rating']"));

    function paint(value) {
      if (stars) {
        stars.setAttribute("data-rated", value || "0");
      }
    }

    function setStatus(text, state) {
      if (!status) {
        return;
      }
      if (state) {
        status.setAttribute("data-state", state);
      } else {
        status.removeAttribute("data-state");
      }
      status.textContent = text;
    }

    function restore() {
      var saved = readRating(key);
      if (!saved || !/^[1-5]$/.test(saved)) {
        paint("0");
        return;
      }
      inputs.forEach(function (input) {
        input.checked = input.value === saved;
      });
      paint(saved);
      setStatus("Saved on this device: " + saved + " out of 5.", "success");
    }

    inputs.forEach(function (input) {
      input.addEventListener("change", function () {
        paint(input.value);
        if (saveRating(key, input.value)) {
          setStatus("Saved on this device: " + input.value + " out of 5. It is also added to your email draft.", "success");
        } else {
          setStatus("Noted for this visit: " + input.value + " out of 5. Your browser blocked local saving.", "warning");
        }
      });
    });

    restore();
  });
})();
