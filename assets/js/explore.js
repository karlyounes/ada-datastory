/* "Look up a partnership": search, filter and sort the announcement table.
   The table is already complete in the HTML; this script only shows and hides
   rows and changes their order. */
(function () {
  var root = document.getElementById("explorer");
  if (!root) return;

  var controls = root.querySelector(".explorer-controls");
  var search = root.querySelector("#explorer-search");
  var filterButtons = root.querySelectorAll("[data-filter]");
  var headers = root.querySelectorAll("th[data-sort]");
  var tbody = root.querySelector("tbody");
  var count = root.querySelector(".explorer-count");
  var empty = root.querySelector(".explorer-empty");
  var rows = Array.prototype.slice.call(tbody.rows);
  var total = rows.length;

  // "Beyonce" should find "Beyoncé": compare without accents or case.
  function normalize(text) {
    return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  function value(row, key) {
    return row.getAttribute("data-" + key) || "";
  }

  function number(row, key) {
    var v = value(row, key);
    return v === "" ? null : parseFloat(v);
  }

  rows.forEach(function (row) {
    row._search = normalize(value(row, "search"));
  });

  var FILTERS = {
    all: function () { return true; },
    up: function (row) { return number(row, "move") > 0; },
    down: function (row) { return number(row, "move") < 0; },
    unusual: function (row) { return number(row, "rank") >= 90; },
    buzz: function (row) { var b = number(row, "buzz"); return b !== null && b >= 2; }
  };

  var state = { query: "", filter: "all", sort: "date", direction: "descending" };

  function update() {
    var words = normalize(state.query).split(/\s+/).filter(Boolean);
    var keep = FILTERS[state.filter];
    var shown = 0;

    rows.forEach(function (row) {
      var visible = keep(row) && words.every(function (w) { return row._search.indexOf(w) !== -1; });
      row.hidden = !visible;
      if (visible) shown += 1;
    });

    count.textContent = shown === total
      ? total + " announcements"
      : "Showing " + shown + " of " + total + " announcements";
    empty.hidden = shown > 0;
  }

  function sortRows() {
    var header = root.querySelector('th[data-sort="' + state.sort + '"]');
    var isNumber = header.getAttribute("data-type") === "number";
    var sign = state.direction === "ascending" ? 1 : -1;

    rows.sort(function (a, b) {
      if (isNumber) {
        var x = number(a, state.sort), y = number(b, state.sort);
        if (x === null && y === null) return 0;
        if (x === null) return 1;   // missing values always go last
        if (y === null) return -1;
        return sign * (x - y);
      }
      return sign * value(a, state.sort).localeCompare(value(b, state.sort));
    });
    rows.forEach(function (row) { tbody.appendChild(row); });

    headers.forEach(function (th) {
      if (th === header) th.setAttribute("aria-sort", state.direction);
      else th.removeAttribute("aria-sort");
    });
  }

  // Sorting: click a column header. Dates and numbers start with the largest,
  // names start with A; a second click flips the order.
  headers.forEach(function (th) {
    var key = th.getAttribute("data-sort");
    var button = document.createElement("button");
    button.type = "button";
    button.className = "sort-button";
    while (th.firstChild) button.appendChild(th.firstChild);
    th.appendChild(button);

    button.addEventListener("click", function () {
      if (state.sort === key) {
        state.direction = state.direction === "ascending" ? "descending" : "ascending";
      } else {
        state.sort = key;
        state.direction = th.getAttribute("data-type") === "number" || key === "date" ? "descending" : "ascending";
      }
      sortRows();
    });
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      state.filter = button.getAttribute("data-filter");
      filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      update();
    });
  });

  search.addEventListener("input", function () {
    state.query = search.value;
    update();
  });

  // Press "/" anywhere on the page to jump to the search box.
  document.addEventListener("keydown", function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      search.focus();
    }
  });

  // Links like explore?q=Beyonce open the page with a search already typed in.
  var initial = new URLSearchParams(window.location.search).get("q");
  if (initial) {
    search.value = initial;
    state.query = initial;
  }

  controls.hidden = false;
  update();
})();
