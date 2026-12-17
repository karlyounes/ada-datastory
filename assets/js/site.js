/* Site-wide behaviour: the chapter menu on small screens and the reading progress line. */
(function () {
  "use strict";

  // Chapter menu: on small screens the chapter list folds away behind a button.
  // Without JavaScript the list simply stays open (see .js rules in styles.css).
  var toggle = document.querySelector(".menu-toggle");
  var body = document.getElementById("sidebar-body");
  if (toggle && body) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      body.classList.toggle("is-open", open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("is-open")) {
        toggle.setAttribute("aria-expanded", "false");
        body.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  // Reading progress: a thin line at the top that fills as you scroll the page.
  var bar = document.querySelector(".progress-bar");
  if (bar) {
    var ticking = false;
    var update = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
})();
