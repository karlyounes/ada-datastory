/* Site-wide behaviour: the chapter menu on small screens, the reading progress line,
   and the full-screen view of charts in fold-out boxes. */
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

  // Charts inside fold-out boxes: click to see them full screen. Escape, the close
  // button, or a click anywhere closes the view again.
  var images = document.querySelectorAll("article > details > figure > img");
  if (images.length && window.HTMLDialogElement) {
    var zoom = document.createElement("dialog");
    zoom.className = "zoom";
    zoom.setAttribute("aria-label", "Enlarged chart");
    var close = document.createElement("button");
    close.type = "button";
    close.className = "zoom-close";
    close.textContent = "Close ×";
    var large = document.createElement("img");
    zoom.appendChild(close);
    zoom.appendChild(large);
    document.body.appendChild(zoom);
    zoom.addEventListener("click", function () { zoom.close(); });

    Array.prototype.forEach.call(images, function (img) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "zoom-button";
      img.parentNode.insertBefore(button, img);
      button.appendChild(img);
      var hint = document.createElement("span");
      hint.textContent = "Click to enlarge";
      button.appendChild(hint);
      button.addEventListener("click", function () {
        large.src = img.src;
        large.alt = img.alt;
        zoom.showModal();
      });
    });
  }
})();
