/* Interactive charts for chapters 1 to 4, drawn as plain SVG (no library).
   Each chart reads its numbers from a <script type="application/json"> inside
   its .chart element (made from _data/charts.json). If anything fails, the
   static PNG next to it stays in place. Every chart gets a hover/focus tooltip
   and a "Show the numbers" table under its figure. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var MINUS = "−";
  var C = {
    ink: "#1d2330", text: "#353c48", muted: "#6b7180", grid: "#eeebe4", axis: "#cfcabf",
    surface: "#ffffff", shade: "#f3f1ec", blue: "#2a78d6", orange: "#eb6834",
    grey: "#8f8b82", barGrey: "#b3afa5",
    opposite: "#2a78d6", same: "#eb6834"   // chapter 4 scatter
  };

  // ---------- Small helpers ----------

  function el(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function label(parent, x, y, str, attrs) {
    var t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }

  function html(tag, className, parent, str) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (str !== undefined) node.textContent = str;
    if (parent) parent.appendChild(node);
    return node;
  }

  function scale(d0, d1, r0, r1) {
    var f = function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); };
    f.invert = function (p) { return d0 + (p - r0) / (r1 - r0) * (d1 - d0); };
    return f;
  }

  function signed(v, digits, unit) {
    var s = Math.abs(v).toFixed(digits) + (unit || "");
    if (Number(Math.abs(v).toFixed(digits)) === 0) return s;
    return (v > 0 ? "+" : MINUS) + s;
  }

  function plain(v, digits) {
    return (v < 0 ? MINUS : "") + Math.abs(v).toFixed(digits);
  }

  function range(low, high, digits, unit) {
    return plain(low, digits) + (unit || "") + " to " + plain(high, digits) + (unit || "");
  }

  // Redraw when the chart's width changes (window resize, sidebar collapse).
  function responsive(holder, draw) {
    var last = 0;
    function run() {
      var w = Math.floor(holder.clientWidth);
      if (w > 0 && Math.abs(w - last) > 2) { last = w; draw(w); }
    }
    run();
    if (window.ResizeObserver) new ResizeObserver(run).observe(holder);
    else window.addEventListener("resize", run);
  }

  // ---------- Tooltip: one per chart, filled with textContent only ----------

  function Tooltip(container) {
    var box = html("div", "chart-tooltip", container);
    box.setAttribute("role", "status");
    box.hidden = true;

    function place(clientX, clientY) {
      var frame = container.getBoundingClientRect();
      var x = clientX - frame.left, y = clientY - frame.top;
      var bw = box.offsetWidth, bh = box.offsetHeight, cw = container.clientWidth;
      var left = x + 16;
      if (left + bw > cw) left = x - 16 - bw;
      if (left < 0) left = Math.max(0, Math.min(cw - bw, x - bw / 2));
      var top = Math.max(0, Math.min(container.clientHeight - bh, y - bh / 2));
      box.style.left = left + "px";
      box.style.top = top + "px";
    }

    return {
      show: function (clientX, clientY, title, sub, rows) {
        box.textContent = "";
        html("div", "tip-title", box, title);
        if (sub) html("div", "tip-sub", box, sub);
        rows.forEach(function (r) {
          var row = html("div", "tip-row", box);
          if (r.color) {
            var key = html("span", "tip-key", row);
            key.style.borderTopColor = r.color;
            if (r.dashed) key.style.borderTopStyle = "dashed";
          }
          var body = html("span", "tip-body", row);
          html("strong", "tip-value", body, r.value);
          html("span", "tip-label", body, " " + r.label);
          if (r.note) html("span", "tip-note", body, r.note);
        });
        box.hidden = false;
        place(clientX, clientY);
      },
      hide: function () { box.hidden = true; }
    };
  }

  // Center of an element on screen, to place the tooltip on keyboard focus.
  function centerOf(node) {
    var r = node.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  // ---------- Legend (buttons when the series can be switched on and off) ----------

  function legend(parent, items, onToggle) {
    var wrap = html("div", "chart-legend", parent);
    items.forEach(function (item) {
      var node = html(onToggle ? "button" : "span", "legend-item", wrap);
      if (onToggle) {
        node.type = "button";
        node.setAttribute("aria-pressed", "true");
        node.title = "Show or hide this line";
        node.addEventListener("click", function () {
          var on = node.getAttribute("aria-pressed") !== "true";
          node.setAttribute("aria-pressed", String(on));
          onToggle(item.key, on);
        });
      }
      var key = html("span", "legend-key legend-key-" + (item.shape || "line"), node);
      if (item.shape === "rect" || item.shape === "dot") key.style.background = item.color;
      else {
        key.style.borderTopColor = item.color;
        if (item.dashed) key.style.borderTopStyle = "dashed";
      }
      html("span", "legend-label", node, item.label);
    });
    return wrap;
  }

  // ---------- Table view, under the figure ----------

  function tableView(figure, summary, head, rows) {
    var details = html("details", "chart-table");
    html("summary", null, details, summary);
    var scroller = html("div", "chart-table-scroll", details);
    var table = html("table", null, scroller);
    var tr = html("tr", null, html("thead", null, table));
    head.forEach(function (h, i) {
      var th = html("th", i ? "num" : null, tr, h);
      th.scope = "col";
    });
    var tbody = html("tbody", null, table);
    rows.forEach(function (cells) {
      var row = html("tr", null, tbody);
      cells.forEach(function (c, i) { html("td", i ? "num" : null, row, c); });
    });
    figure.appendChild(details);
  }

  // Grid lines and tick labels for a value axis drawn vertically.
  function yGrid(svg, y, ticks, x0, x1, format) {
    ticks.forEach(function (v) {
      el("line", { x1: x0, x2: x1, y1: y(v), y2: y(v), stroke: C.grid, "stroke-width": 1 }, svg);
      label(svg, x0 - 8, y(v) + 4, format(v), { class: "chart-tick", "text-anchor": "end" });
    });
  }

  // ---------- Chapter 3: attention and the market, day by day ----------

  function attentionDays(node, series, figure) {
    var visible = {};
    series.forEach(function (s) { visible[s.key] = true; });

    legend(node, series.map(function (s) {
      return { key: s.key, label: s.label + " (N = " + s.n + ")", color: s.color, dashed: s.dashed };
    }), function (key, on) { visible[key] = on; redraw(); });

    var holder = html("div", "chart-plot", node);
    var tip = Tooltip(node);
    var days = series[0].points.map(function (p) { return p.day; });
    var width = 0;

    function dayName(d) {
      var name = d === 0 ? "Day 0, the announcement" : "Day " + signed(d, 0);
      return Math.abs(d) <= 1 ? name + " (announcement window)" : name;
    }

    function redraw() { if (width) draw(width); }

    function draw(W) {
      width = W;
      holder.textContent = "";
      var H = Math.round(Math.min(420, Math.max(290, W * 0.52)));
      var m = { l: 40, r: 14, t: 30, b: 48 };
      var x = scale(-10, 10, m.l, W - m.r);
      var y = scale(35, 75, H - m.b, m.t);
      var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "chart-svg", tabindex: 0,
        role: "img", "aria-label": "Line chart of four series from 10 trading days before to 10 after the announcement. " +
        "Use the left and right arrow keys to read each day." }, holder);

      // Announcement window and its label.
      el("rect", { x: x(-1), y: m.t, width: x(1) - x(-1), height: H - m.b - m.t, fill: C.shade }, svg);
      label(svg, (x(-1) + x(1)) / 2, m.t + 14, "Announcement", { class: "chart-note", "text-anchor": "middle" });

      yGrid(svg, y, W < 480 ? [40, 50, 60, 70] : [35, 40, 45, 50, 55, 60, 65, 70, 75], m.l, W - m.r,
        function (v) { return String(v); });
      label(svg, m.l - 32, m.t - 12, "Percentile vs. ordinary days", { class: "chart-axis-title" });

      var step = W < 480 ? 5 : 2;
      days.filter(function (d) { return d % step === 0; }).forEach(function (d) {
        label(svg, x(d), H - m.b + 18, d === 0 ? "0" : signed(d, 0), { class: "chart-tick", "text-anchor": "middle" });
      });
      el("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: C.axis, "stroke-width": 1 }, svg);
      label(svg, (m.l + W - m.r) / 2, H - 8, "Trading days relative to the announcement",
        { class: "chart-axis-title", "text-anchor": "middle" });

      // Reference line: a normal day.
      el("line", { x1: m.l, x2: W - m.r, y1: y(50), y2: y(50), stroke: C.muted, "stroke-width": 1.5,
        "stroke-dasharray": "6 4" }, svg);
      label(svg, W - m.r, y(50) - 6, "A normal day = 50", { class: "chart-note", "text-anchor": "end" });

      // 95% bands, then the lines on top.
      var shown = series.filter(function (s) { return visible[s.key]; });
      shown.forEach(function (s) {
        var top = s.points.map(function (p) { return x(p.day) + "," + y(p.high); });
        var bottom = s.points.slice().reverse().map(function (p) { return x(p.day) + "," + y(p.low); });
        el("path", { d: "M" + top.join("L") + "L" + bottom.join("L") + "Z", fill: s.color, "fill-opacity": 0.09 }, svg);
      });
      shown.forEach(function (s) {
        el("path", { d: "M" + s.points.map(function (p) { return x(p.day) + "," + y(p.mean); }).join("L"),
          fill: "none", stroke: s.color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round",
          "stroke-dasharray": s.dashed ? "6 4" : null }, svg);
      });

      // Hover layer: a crosshair that snaps to the nearest day.
      var cross = el("line", { y1: m.t, y2: H - m.b, stroke: C.ink, "stroke-width": 1, visibility: "hidden" }, svg);
      var dots = el("g", {}, svg);
      var current = null;

      function show(day, clientX, clientY) {
        current = day;
        cross.setAttribute("x1", x(day));
        cross.setAttribute("x2", x(day));
        cross.setAttribute("visibility", "visible");
        dots.textContent = "";
        var rows = shown.map(function (s) {
          var p = s.points[days.indexOf(day)];
          el("circle", { cx: x(day), cy: y(p.mean), r: 4.5, fill: s.color, stroke: C.surface, "stroke-width": 2 }, dots);
          return { color: s.color, dashed: s.dashed, value: p.mean.toFixed(1), label: s.label,
                   note: "95% interval " + p.low.toFixed(1) + " to " + p.high.toFixed(1) };
        });
        if (!rows.length) rows = [{ value: "", label: "Every line is switched off." }];
        if (clientX === undefined) {
          var box = svg.getBoundingClientRect();
          clientX = box.left + x(day);
          clientY = box.top + y(50);
        }
        tip.show(clientX, clientY, dayName(day), "50 = a normal day for that series", rows);
      }

      function hide() {
        current = null;
        cross.setAttribute("visibility", "hidden");
        dots.textContent = "";
        tip.hide();
      }

      function nearest(clientX) {
        var px = clientX - svg.getBoundingClientRect().left;
        return Math.max(-10, Math.min(10, Math.round(x.invert(px))));
      }

      var overlay = el("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: "transparent" }, svg);
      overlay.addEventListener("pointermove", function (e) { show(nearest(e.clientX), e.clientX, e.clientY); });
      overlay.addEventListener("pointerdown", function (e) { show(nearest(e.clientX), e.clientX, e.clientY); });
      overlay.addEventListener("pointerleave", hide);
      svg.addEventListener("focus", function () { show(current === null ? 0 : current); });
      svg.addEventListener("blur", hide);
      svg.addEventListener("keydown", function (e) {
        var d = current === null ? 0 : current;
        if (e.key === "ArrowRight") d = Math.min(10, d + 1);
        else if (e.key === "ArrowLeft") d = Math.max(-10, d - 1);
        else if (e.key === "Escape") { hide(); return; }
        else return;
        e.preventDefault();
        show(d);
      });
    }

    responsive(holder, draw);

    tableView(figure, "Show the numbers",
      ["Trading day"].concat(series.map(function (s) { return s.label + " (N = " + s.n + ")"; })),
      days.map(function (d, i) {
        return [d === 0 ? "0" : signed(d, 0)].concat(series.map(function (s) {
          var p = s.points[i];
          return p.mean.toFixed(1) + " (" + p.low.toFixed(1) + " to " + p.high.toFixed(1) + ")";
        }));
      }));
  }

  // ---------- Chapter 2, left: the size of the move by company size ----------

  var GROUP_NAMES = ["Smallest", "Small", "Middle", "Large", "Largest"];

  function sizeGroups(node, groups, figure) {
    var series = [
      { key: "announcement", label: "Around the announcement", color: C.orange },
      { key: "ordinary", label: "Ordinary days", color: C.grey }
    ];
    var visible = { announcement: true, ordinary: true };
    legend(node, series, function (key, on) { visible[key] = on; redraw(); });
    var holder = html("div", "chart-plot", node);
    var tip = Tooltip(node);
    var width = 0;

    function redraw() { if (width) draw(width); }

    function draw(W) {
      width = W;
      holder.textContent = "";
      var H = Math.round(Math.min(360, Math.max(270, W * 0.8)));
      var m = { l: 40, r: 10, t: 30, b: 50 };
      var band = (W - m.l - m.r) / groups.length;
      var cx = function (i) { return m.l + (i + 0.5) * band; };
      var y = scale(0, 5.5, H - m.b, m.t);
      var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "chart-svg", role: "img",
        "aria-label": "Average size of the three-day move for five company-size groups, around the announcement " +
        "and on ordinary days." }, holder);

      var highlight = el("rect", { y: m.t, width: band, height: H - m.t - m.b, fill: C.shade, visibility: "hidden" }, svg);
      yGrid(svg, y, [0, 1, 2, 3, 4, 5], m.l, W - m.r, function (v) { return v + "%"; });
      label(svg, m.l - 32, m.t - 12, "Average size of the 3-day move", { class: "chart-axis-title" });
      el("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: C.axis, "stroke-width": 1 }, svg);
      groups.forEach(function (g, i) {
        label(svg, cx(i), H - m.b + 18, "$" + g.median_bn + "bn", { class: "chart-tick", "text-anchor": "middle" });
      });
      label(svg, (m.l + W - m.r) / 2, H - 8, "Company value (group median), small to large",
        { class: "chart-axis-title", "text-anchor": "middle" });

      // Two series side by side in each group, with their 95% intervals.
      series.forEach(function (s, k) {
        if (!visible[s.key]) return;
        var off = (k === 0 ? -1 : 1) * Math.min(7, band * 0.08);
        el("path", { d: "M" + groups.map(function (g, i) { return (cx(i) + off) + "," + y(g[s.key].mean); }).join("L"),
          fill: "none", stroke: s.color, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
        groups.forEach(function (g, i) {
          var v = g[s.key], px = cx(i) + off;
          el("line", { x1: px, x2: px, y1: y(v.low), y2: y(v.high), stroke: s.color, "stroke-width": 1.5 }, svg);
          el("line", { x1: px - 4, x2: px + 4, y1: y(v.low), y2: y(v.low), stroke: s.color, "stroke-width": 1.5 }, svg);
          el("line", { x1: px - 4, x2: px + 4, y1: y(v.high), y2: y(v.high), stroke: s.color, "stroke-width": 1.5 }, svg);
          el("circle", { cx: px, cy: y(v.mean), r: 4.5, fill: s.color, stroke: C.surface, "stroke-width": 2 }, svg);
        });
      });

      // Hit areas: the whole column of each group.
      groups.forEach(function (g, i) {
        var hit = el("rect", { x: m.l + i * band, y: m.t, width: band, height: H - m.t - m.b, fill: "transparent",
          tabindex: 0, class: "chart-hit", "aria-label": GROUP_NAMES[i] + " companies, median $" + g.median_bn + "bn" }, svg);
        function show(clientX, clientY) {
          highlight.setAttribute("x", m.l + i * band);
          highlight.setAttribute("visibility", "visible");
          if (clientX === undefined) { var c = centerOf(hit); clientX = c[0]; clientY = c[1]; }
          tip.show(clientX, clientY, GROUP_NAMES[i] + " companies (group " + g.group + " of 5)",
            "Median value $" + g.median_bn + "bn · " + g.n + " announcements, " + g.companies + " companies",
            series.filter(function (s) { return visible[s.key]; }).map(function (s) {
              var v = g[s.key];
              return { color: s.color, value: v.mean.toFixed(1) + "%", label: s.label,
                       note: "95% interval " + range(v.low, v.high, 1, "%") };
            }));
        }
        function hide() { highlight.setAttribute("visibility", "hidden"); tip.hide(); }
        hit.addEventListener("pointermove", function (e) { show(e.clientX, e.clientY); });
        hit.addEventListener("pointerdown", function (e) { show(e.clientX, e.clientY); });
        hit.addEventListener("pointerleave", hide);
        hit.addEventListener("focus", function () { show(); });
        hit.addEventListener("blur", hide);
      });
    }

    responsive(holder, draw);

    tableView(figure, "Show the numbers: size groups",
      ["Company size", "Median value", "Announcements", "Around the announcement", "Ordinary days"],
      groups.map(function (g, i) {
        return [GROUP_NAMES[i], "$" + g.median_bn + "bn", g.n + " (" + g.companies + " companies)",
          g.announcement.mean.toFixed(1) + "% (" + range(g.announcement.low, g.announcement.high, 1, "%") + ")",
          g.ordinary.mean.toFixed(1) + "% (" + range(g.ordinary.low, g.ordinary.high, 1, "%") + ")"];
      }));
  }

  // ---------- Chapter 2, right: the size effect before and after adjustment ----------

  function sizeSlopes(node, models, figure) {
    var colorOf = function (m) { return m.kind === "main" ? C.orange : m.kind === "benchmark" ? C.grey : C.ink; };
    legend(node, [
      { label: "Our main result", color: C.orange, shape: "dot" },
      { label: "Other versions", color: C.ink, shape: "dot" },
      { label: "Ordinary days", color: C.grey, shape: "dot" }
    ]);
    var holder = html("div", "chart-plot", node);
    var tip = Tooltip(node);

    function draw(W) {
      holder.textContent = "";
      var rowH = 46, gap = 18;
      var m = { l: 8, r: 14, t: 30, b: 50 };
      var H = m.t + models.length * rowH + gap + m.b;
      var x = scale(-2.25, 1.0, m.l, W - m.r);
      var rowTop = function (i) { return m.t + i * rowH + (models[i].kind === "signed" ? gap : 0); };
      var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "chart-svg", role: "img",
        "aria-label": "The size effect under six different comparisons, each with its 95% interval." }, holder);

      [-2, -1, 0, 1].forEach(function (v) {
        el("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: C.grid, "stroke-width": 1 }, svg);
        label(svg, x(v), H - m.b + 18, v === 0 ? "0" : signed(v, 0), { class: "chart-tick", "text-anchor": "middle" });
      });
      el("line", { x1: x(0), x2: x(0), y1: m.t - 6, y2: H - m.b, stroke: C.muted, "stroke-width": 1.5,
        "stroke-dasharray": "6 4" }, svg);
      label(svg, x(0), m.t - 12, "No effect", { class: "chart-note", "text-anchor": "middle" });
      el("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: C.axis, "stroke-width": 1 }, svg);
      label(svg, (m.l + W - m.r) / 2, H - 8,
        W < 380 ? "Points per tenfold bigger company" : "Change in the move (points) per tenfold bigger company",
        { class: "chart-axis-title", "text-anchor": "middle" });

      var sepY = rowTop(models.length - 1) - gap / 2 - 4;
      el("line", { x1: m.l, x2: W - m.r, y1: sepY, y2: sepY, stroke: C.axis, "stroke-width": 1 }, svg);

      models.forEach(function (md, i) {
        var top = rowTop(i), cy = top + 30, color = colorOf(md);
        var row = el("g", { class: "chart-row" }, svg);
        var hl = el("rect", { x: 0, y: top, width: W, height: rowH, fill: C.shade, visibility: "hidden" }, row);
        label(row, m.l, top + 14, md.label, { class: md.kind === "main" ? "chart-row-label is-main" : "chart-row-label" });
        label(row, W - m.r, top + 14, signed(md.slope, 2), { class: "chart-row-value", "text-anchor": "end" });
        el("line", { x1: x(md.low), x2: x(md.high), y1: cy, y2: cy, stroke: color, "stroke-width": 2,
          "stroke-linecap": "round" }, row);
        el("circle", { cx: x(md.slope), cy: cy, r: 5, fill: color, stroke: C.surface, "stroke-width": 2 }, row);

        var hit = el("rect", { x: 0, y: top, width: W, height: rowH, fill: "transparent", tabindex: 0, class: "chart-hit",
          "aria-label": md.label + ": " + signed(md.slope, 2) }, row);
        function show(clientX, clientY) {
          hl.setAttribute("visibility", "visible");
          if (clientX === undefined) { var c = centerOf(hit); clientX = c[0]; clientY = c[1]; }
          tip.show(clientX, clientY, md.label, md.note, [
            { color: color, value: signed(md.slope, 2) + " points", label: "per tenfold bigger company",
              note: "95% interval " + range(md.low, md.high, 2) + (md.low < 0 && md.high > 0 ? ", includes zero" : ", excludes zero") },
            { value: String(md.n), label: "announcements, " + md.companies + " companies" }
          ]);
        }
        function hide() { hl.setAttribute("visibility", "hidden"); tip.hide(); }
        hit.addEventListener("pointermove", function (e) { show(e.clientX, e.clientY); });
        hit.addEventListener("pointerdown", function (e) { show(e.clientX, e.clientY); });
        hit.addEventListener("pointerleave", hide);
        hit.addEventListener("focus", function () { show(); });
        hit.addEventListener("blur", hide);
      });
    }

    responsive(holder, draw);

    tableView(figure, "Show the numbers: size effect",
      ["Comparison", "Change per tenfold bigger company", "95% interval", "p-value"],
      models.map(function (md) {
        return [md.label, signed(md.slope, 2), range(md.low, md.high, 2), md.p < 0.001 ? "< 0.001" : md.p.toFixed(3)];
      }));
  }

  // ---------- Chapter 1: the biggest rises and falls ----------

  // A horizontal bar from the baseline x0 to x1, rounded (4px) only at the data end.
  function barPath(x0, x1, yTop, h) {
    var r = Math.min(4, Math.abs(x1 - x0), h / 2), dir = x1 >= x0 ? 1 : -1, xe = x1 - dir * r;
    return "M" + x0 + "," + yTop + "H" + xe +
      "Q" + x1 + "," + yTop + " " + x1 + "," + (yTop + r) +
      "V" + (yTop + h - r) +
      "Q" + x1 + "," + (yTop + h) + " " + xe + "," + (yTop + h) +
      "H" + x0 + "Z";
  }

  function biggestMovers(node, movers, figure) {
    legend(node, [
      { label: "In the stock's own top 10% of 3-day moves", color: C.blue, shape: "rect" },
      { label: "A move this stock makes fairly often anyway", color: C.barGrey, shape: "rect" }
    ]);
    var holder = html("div", "chart-plot", node);
    var tip = Tooltip(node);

    // On very narrow screens a long name is shortened ("American Eagle Outf… × Sydney Sweeney");
    // the full name stays in the tooltip and the table.
    function fit(node, max, mv) {
      if (node.getComputedTextLength() <= max) return;
      var brand = mv.brand, tail = " × " + mv.celebrity + " (" + mv.year + ")";
      while (brand.length > 4 && node.getComputedTextLength() > max) {
        brand = brand.slice(0, -1);
        node.textContent = brand.replace(/\s+$/, "") + "…" + tail;
      }
    }

    function views(v) { return v === null || v === undefined ? "no data" : "×" + v.toFixed(2); }
    function value(v) { return v === null || v === undefined ? "no data" : "$" + v.toFixed(1) + "bn"; }

    function draw(W) {
      holder.textContent = "";
      var stacked = W < 620;
      var labelW = stacked ? 0 : Math.min(300, Math.round(W * 0.4));
      var rowH = stacked ? 46 : 32, barH = 18;
      var m = { l: labelW + 8, r: 16, t: 8, b: 44 };
      var H = m.t + movers.length * rowH + m.b;
      // Room past ±20% for the value printed at the end of the longest bars.
      var x = scale(-26, 26, m.l, W - m.r);
      var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "chart-svg", role: "img",
        "aria-label": "Bar chart of the six biggest rises and six biggest falls around an announcement." }, holder);

      [-20, -10, 10, 20].forEach(function (v) {
        el("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: C.grid, "stroke-width": 1 }, svg);
      });
      [-20, -10, 0, 10, 20].forEach(function (v) {
        label(svg, x(v), H - m.b + 18, (v === 0 ? "0" : signed(v, 0)) + "%", { class: "chart-tick", "text-anchor": "middle" });
      });
      label(svg, (m.l + W - m.r) / 2, H - 6, "Abnormal return over the three days",
        { class: "chart-axis-title", "text-anchor": "middle" });
      // The zero line: one line in the wide layout; on narrow screens only beside each bar,
      // so it never runs through the names printed above the bars.
      if (!stacked) el("line", { x1: x(0), x2: x(0), y1: m.t, y2: H - m.b, stroke: C.ink, "stroke-width": 1 }, svg);

      movers.forEach(function (mv, i) {
        var top = m.t + i * rowH;
        var barTop = stacked ? top + 20 : top + (rowH - barH) / 2;
        var name = mv.brand + " × " + mv.celebrity + " (" + mv.year + ")";
        var row = el("g", {}, svg);
        var hl = el("rect", { x: 0, y: top, width: W, height: rowH, fill: C.shade, visibility: "hidden" }, row);
        // On narrow screens the name sits above its bar, across the grid: a surface halo keeps it legible.
        if (stacked) fit(label(row, 0, top + 14, name, { class: "chart-row-label has-halo" }), W - 2, mv);
        else label(row, labelW, barTop + barH / 2 + 4, name, { class: "chart-row-label", "text-anchor": "end" });
        el("path", { d: barPath(x(0), x(mv.move), barTop, barH), fill: mv.unusual ? C.blue : C.barGrey }, row);
        if (stacked) el("line", { x1: x(0), x2: x(0), y1: barTop - 3, y2: barTop + barH + 3, stroke: C.ink, "stroke-width": 1 }, row);
        var end = x(mv.move) + (mv.move > 0 ? 6 : -6);
        label(row, end, barTop + barH / 2 + 4, signed(mv.move, 1, "%"),
          { class: "chart-bar-value", "text-anchor": mv.move > 0 ? "start" : "end" });

        var hit = el("rect", { x: 0, y: top, width: W, height: rowH, fill: "transparent", tabindex: 0, class: "chart-hit",
          "aria-label": name + ": " + signed(mv.move, 1, "%") }, row);
        function show(clientX, clientY) {
          hl.setAttribute("visibility", "visible");
          if (clientX === undefined) { var c = centerOf(hit); clientX = c[0]; clientY = c[1]; }
          var sub = [mv.date, mv.type, mv.ticker].filter(Boolean).join(" · ");
          if (mv.celebrities !== mv.celebrity) sub += " · with " + mv.celebrities;
          tip.show(clientX, clientY, mv.brand + " × " + mv.celebrity, sub, [
            { color: mv.unusual ? C.blue : C.barGrey, value: signed(mv.move, 1, "%"),
              label: (mv.move > 0 ? "beat the market" : "trailed the market") + " over the three days" },
            { value: String(mv.rank), label: "out of 100: how unusual for this stock",
              note: mv.unusual ? "In its own top 10% of 3-day moves" : "A move this stock makes fairly often" },
            { value: String(mv.volume_rank), label: "out of 100: trading volume" },
            { value: views(mv.celebrity_views), label: "celebrity's Wikipedia views vs. usual" },
            { value: views(mv.brand_views), label: "brand's Wikipedia views vs. usual" },
            { value: value(mv.market_cap_bn), label: "company value" }
          ]);
        }
        function hide() { hl.setAttribute("visibility", "hidden"); tip.hide(); }
        hit.addEventListener("pointermove", function (e) { show(e.clientX, e.clientY); });
        hit.addEventListener("pointerdown", function (e) { show(e.clientX, e.clientY); });
        hit.addEventListener("pointerleave", hide);
        hit.addEventListener("focus", function () { show(); });
        hit.addEventListener("blur", hide);
      });
    }

    responsive(holder, draw);

    tableView(figure, "Show the numbers",
      ["Partnership", "Date", "3-day move", "How unusual", "Volume", "Celebrity views", "Brand views", "Company value"],
      movers.map(function (mv) {
        return [mv.brand + " × " + mv.celebrities, mv.date, signed(mv.move, 1, "%"), String(mv.rank),
          String(mv.volume_rank), views(mv.celebrity_views), views(mv.brand_views), value(mv.market_cap_bn)];
      }));
  }

  // ---------- Chapter 4: the first move against the following four weeks ----------

  function persistence(node, points, figure) {
    var count = function (same) { return points.filter(function (p) { return p.same === same; }).length; };
    var series = [
      { key: "opposite", same: false, label: "Went the other way (" + count(false) + ")", color: C.opposite, shape: "dot" },
      { key: "same", same: true, label: "Kept going (" + count(true) + ")", color: C.same, shape: "dot" }
    ];
    var visible = { opposite: true, same: true };
    var seriesOf = function (p) { return series[p.same ? 1 : 0]; };
    var ordered = points.slice().sort(function (a, b) { return a.announcement - b.announcement; });
    legend(node, series, function (key, on) { visible[key] = on; redraw(); });
    var holder = html("div", "chart-plot", node);
    var tip = Tooltip(node);
    var width = 0;

    function redraw() { tip.hide(); if (width) draw(width); }

    function draw(W) {
      width = W;
      holder.textContent = "";
      var H = Math.round(Math.min(520, Math.max(340, W * 0.66)));
      var m = { l: 46, r: 12, t: 30, b: 50 };
      var x = scale(-20, 15, m.l, W - m.r);
      var y = scale(-25, 25, H - m.b, m.t);
      var shown = ordered.filter(function (p) { return visible[seriesOf(p).key]; });
      var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "chart-svg", tabindex: 0,
        role: "img", "aria-label": "Scatter plot of the announcement return against the follow-up return for " +
        points.length + " announcements. Dots are spread over all four quadrants. " +
        "Use the left and right arrow keys to read each dot." }, holder);

      yGrid(svg, y, [-20, -10, 0, 10, 20], m.l, W - m.r, function (v) { return (v === 0 ? "0" : signed(v, 0)) + "%"; });
      [-20, -15, -10, -5, 0, 5, 10, 15].forEach(function (v) {
        el("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: C.grid, "stroke-width": 1 }, svg);
        if (W < 480 && v % 10 !== 0) return;
        label(svg, x(v), H - m.b + 18, (v === 0 ? "0" : signed(v, 0)) + "%",
          { class: "chart-tick", "text-anchor": v === 15 ? "end" : "middle" });
      });
      el("line", { x1: m.l, x2: W - m.r, y1: y(0), y2: y(0), stroke: C.muted, "stroke-width": 1 }, svg);
      el("line", { x1: x(0), x2: x(0), y1: m.t, y2: H - m.b, stroke: C.muted, "stroke-width": 1 }, svg);
      label(svg, 0, m.t - 12, "Abnormal return over the next four weeks", { class: "chart-axis-title" });
      label(svg, (m.l + W - m.r) / 2, H - 8, "Abnormal return over the three days around the news",
        { class: "chart-axis-title", "text-anchor": "middle" });

      shown.forEach(function (p) {
        el("circle", { cx: x(p.announcement), cy: y(p.followup), r: 5.5, fill: seriesOf(p).color,
          stroke: C.surface, "stroke-width": 1.5 }, svg);
      });
      var ring = el("circle", { r: 8, stroke: C.ink, "stroke-width": 2, visibility: "hidden" }, svg);
      var current = -1;

      function show(i, clientX, clientY) {
        var p = shown[i], color = seriesOf(p).color;
        current = i;
        ring.setAttribute("cx", x(p.announcement));
        ring.setAttribute("cy", y(p.followup));
        ring.setAttribute("fill", color);
        ring.setAttribute("visibility", "visible");
        if (clientX === undefined) {
          var box = svg.getBoundingClientRect();
          clientX = box.left + x(p.announcement);
          clientY = box.top + y(p.followup);
        }
        tip.show(clientX, clientY, p.name, p.ticker + " · " + (p.same ? "kept going" : "went the other way"), [
          { color: color, value: signed(p.announcement, 1, "%"), label: "around the announcement" },
          { color: color, value: signed(p.followup, 1, "%"), label: "over the next four weeks" }
        ]);
      }

      function hide() { current = -1; ring.setAttribute("visibility", "hidden"); tip.hide(); }

      // The closest dot within reach of the pointer, so nobody has to aim precisely.
      function point(e) {
        var box = svg.getBoundingClientRect(), best = -1, reach = 24;
        shown.forEach(function (p, i) {
          var d = Math.hypot(e.clientX - box.left - x(p.announcement), e.clientY - box.top - y(p.followup));
          if (d < reach) { reach = d; best = i; }
        });
        if (best < 0) hide(); else show(best);
      }

      var overlay = el("rect", { x: 0, y: 0, width: W, height: H, fill: "transparent" }, svg);
      overlay.addEventListener("pointermove", point);
      overlay.addEventListener("pointerdown", point);
      overlay.addEventListener("pointerleave", hide);
      svg.addEventListener("blur", hide);
      svg.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { hide(); return; }
        if (!shown.length || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
        e.preventDefault();
        if (e.key === "ArrowRight") show(Math.min(shown.length - 1, current + 1));
        else show(current < 0 ? shown.length - 1 : Math.max(0, current - 1));
      });
    }

    responsive(holder, draw);

    tableView(figure, "Show the numbers",
      ["Partnership", "Ticker", "Around the announcement", "Next four weeks"],
      ordered.map(function (p) {
        return [p.name, p.ticker, signed(p.announcement, 1, "%"), signed(p.followup, 1, "%")];
      }));
  }

  // ---------- Start ----------

  var RENDERERS = {
    "attention-days": attentionDays,
    "size-groups": sizeGroups,
    "size-slopes": sizeSlopes,
    "biggest-movers": biggestMovers,
    "persistence": persistence
  };

  Array.prototype.forEach.call(document.querySelectorAll(".chart[data-chart]"), function (node) {
    var render = RENDERERS[node.getAttribute("data-chart")];
    var source = node.querySelector('script[type="application/json"]');
    var figure = node.closest("figure");
    if (!render || !source || !figure) return;
    try {
      var data = JSON.parse(source.textContent);
      node.textContent = "";
      node.hidden = false;
      if (node.getAttribute("data-hint")) html("p", "chart-hint", node, node.getAttribute("data-hint"));
      render(node, data, figure);
      node.setAttribute("data-ready", "true");
      // Swap out the static image once every chart of this figure is drawn.
      var pending = figure.querySelectorAll(".chart[data-chart]:not([data-ready])").length;
      if (!pending) Array.prototype.forEach.call(figure.querySelectorAll(".chart-fallback"), function (img) { img.hidden = true; });
    } catch (err) {
      node.hidden = true;
      if (window.console) console.error("Chart " + node.getAttribute("data-chart") + " failed:", err);
    }
  });
})();
