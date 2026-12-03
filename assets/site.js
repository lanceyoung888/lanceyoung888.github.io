// Live demos. Each one is plain HTML first and enhanced here; all data is dummy unless a page says otherwise.
(function () {
  "use strict";
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var DAY = 86400000;
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function fromIso(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmtDate(d) { return (d.getMonth() + 1) + "/" + d.getDate() + "/" + d.getFullYear(); }

  // 1. Entry row: type a task, pick a priority, and the sheet files and sorts it.
  function entryDemo(root) {
    var t0 = today();
    var tasks = [
      { name: "Problem set 9", area: "Statistics", due: new Date(t0.getTime() + 2 * DAY), status: "Not Started", pri: "High" },
      { name: "Sponsor form review", area: "Racing", due: new Date(t0.getTime() + 6 * DAY), status: "In Progress", pri: "Medium" },
      { name: "Reading response", area: "Philosophy", due: new Date(t0.getTime() - 1 * DAY), status: "Not Started", pri: "High" }
    ];
    var archive = [];
    var areas = ["Statistics", "Philosophy", "Psychology", "Racing", "Consulting club", "Internships", "Personal"];

    var name = el("input", { id: "ed-name", type: "text", placeholder: "Write case diary entry", autocomplete: "off" });
    var area = el("select", { id: "ed-area" }); areas.forEach(function (a) { area.appendChild(el("option", { text: a })); });
    var due = el("input", { id: "ed-due", type: "date", value: iso(new Date(t0.getTime() + 4 * DAY)) });
    var pri = el("select", { id: "ed-pri" });
    ["Pick one", "High", "Medium", "Low"].forEach(function (p, i) { var o = el("option", { text: p }); if (!i) o.value = ""; pri.appendChild(o); });
    var err = el("p", { class: "small", role: "alert", style: "color:var(--bad);min-height:1.4em;margin-top:8px" });
    function field(lbl, input, forId) { return el("div", null, [el("label", { for: forId, text: lbl }), input]); }
    var form = el("div", { class: "ed-form" }, [
      field("Task", name, "ed-name"), field("Area", area, "ed-area"), field("Due date", due, "ed-due"), field("Priority", pri, "ed-pri")
    ]);
    var sheet = el("div", { class: "sheet", "data-ui": "", style: "margin-top:18px" });
    var arch = el("p", { class: "small", style: "margin-top:14px" });
    root.appendChild(el("div", null, [form, err, sheet, arch]));

    function daysLeft(d) {
      var n = Math.round((d - today()) / DAY);
      return n === 0 ? "TODAY" : n > 0 ? n + " d left" : -n + " d overdue";
    }
    function shade(d) {
      var n = Math.round((d - today()) / DAY);
      if (n < 0) return "#f4cccc"; if (n === 0) return "#fce5cd"; if (n <= 3) return "#fff2cc"; return "";
    }
    function render(newest) {
      tasks.sort(function (a, b) { return a.due - b.due; });
      var tb = el("tbody");
      tasks.forEach(function (t, i) {
        var st = el("select", { "aria-label": "Status for " + t.name, style: "padding:2px 4px;font-size:0.8125rem;background:white;color:inherit;border:1px solid rgb(0 0 0 / 0.2);border-radius:4px;width:auto" }); // taste-skill-ignore: spreadsheet control inside a sheet fragment
        ["Not Started", "In Progress", "Complete"].forEach(function (s) { var o = el("option", { text: s }); if (s === t.status) o.selected = true; st.appendChild(o); });
        var confirmCell = el("span");
        st.addEventListener("change", function () {
          if (st.value !== "Complete") { t.status = st.value; return; }
          confirmCell.textContent = "";
          var yes = el("button", { type: "button", class: "chip d-done", text: "Archive", style: "border:0;cursor:pointer;margin-left:8px" });
          var no = el("button", { type: "button", class: "chip", text: "Cancel", style: "border:1px solid rgb(0 0 0 / 0.25);background:white;cursor:pointer;margin-left:4px" }); // taste-skill-ignore: spreadsheet control
          yes.addEventListener("click", function () { tasks.splice(tasks.indexOf(t), 1); archive.unshift(t.name + " (completed " + fmtDate(today()) + ")"); render(); });
          no.addEventListener("click", function () { st.value = t.status; confirmCell.textContent = ""; });
          confirmCell.appendChild(el("span", { text: " Archive this task?" })); confirmCell.appendChild(yes); confirmCell.appendChild(no);
          yes.focus();
        });
        var tr = el("tr", { class: t === newest ? "new" : "" }, [
          el("td", { text: t.name }), el("td", { text: t.area }), el("td", { text: daysLeft(t.due) }),
          el("td", { text: fmtDate(t.due) }), el("td", null, [st, confirmCell]), el("td", { text: t.pri })
        ]);
        var s = shade(t.due); if (s) tr.style.background = s;
        tb.appendChild(tr);
      });
      var thead = el("thead", null, [el("tr", null, ["Task", "Area", "Days left", "Due date", "Status", "Priority"].map(function (h) { return el("th", { scope: "col", text: h }); }))]);
      sheet.textContent = "";
      sheet.appendChild(el("table", null, [thead, tb]));
      arch.textContent = archive.length ? "Archive: " + archive.join(", ") : "Mark a task Complete to send it to the archive, with one confirmation first.";
    }
    pri.addEventListener("change", function () {
      if (!pri.value) return;
      if (!name.value.trim()) { err.textContent = "Enter a task name first."; pri.value = ""; name.focus(); return; }
      err.textContent = "";
      var t = { name: name.value.trim(), area: area.value, due: due.value ? fromIso(due.value) : today(), status: "Not Started", pri: pri.value };
      tasks.push(t); name.value = ""; pri.value = ""; render(t); name.focus();
    });
    name.addEventListener("input", function () { err.textContent = ""; });
    render();
  }

  function routeDemo(root) {
    function q(id, label, opts) {
      var s = el("select", { id: id }); opts.forEach(function (o) { s.appendChild(el("option", { value: o[0], text: o[1] })); });
      return { node: el("div", null, [el("label", { for: id, text: label }), s]), s: s };
    }
    var who = q("rt-who", "Who sees it?", [["me", "Just me"], ["team", "Leaves my team, or informs a decision"], ["external", "Someone outside, with my name on it"]]);
    var undo = q("rt-undo", "Easy to undo?", [["yes", "Yes"], ["no", "No, or money is involved"]]);
    var hard = q("rt-hard", "Hardest part of the job", [["quick", "A quick edit or short email"], ["single", "A single-file build: a form, a sheet, a standard deck"], ["judgment", "Multi-source research, a financial model, longer code"], ["costly", "A hard multi-step build where a mistake is costly"]]);
    var out = el("div", { class: "result", "aria-live": "polite" });
    root.appendChild(el("div", null, [el("div", { style: "display:grid;gap:14px" }, [who.node, undo.node, hard.node]), out]));
    function go() {
      var depth, reviewer;
      if (who.s.value === "external" || undo.s.value === "no") { depth = "High"; reviewer = "a fresh Fable agent that never saw the work being made"; }
      else if (who.s.value === "team") { depth = "Standard"; reviewer = "a fresh Opus agent that never saw the work being made"; }
      else { depth = "Quick"; reviewer = "the same chat, no separate agent"; }
      var model = { quick: "Haiku", single: "Sonnet", judgment: "Opus", costly: "Fable" }[hard.s.value];
      out.className = "result pass"; out.textContent = "";
      out.appendChild(el("p", { text: "Build on " + model + ". Check depth: " + depth + ", reviewed by " + reviewer + "." }));
      out.appendChild(el("p", { class: "small", style: "margin-top:6px", text: "The review leads with a verdict (ship, revise or do not use) and points to the exact line, cell or slide to fix. It finds where I need to look; it does not certify the work." }));
    }
    [who.s, undo.s, hard.s].forEach(function (s) { s.addEventListener("change", go); }); go();
  }

  // 4. Trip: real price history, and the buy rule as a function.
  var CHECKS = [["Nov 22", 503], ["Nov 23", 503], ["Nov 24", 503], ["Nov 25", 761], ["Nov 26", 545], ["Nov 27", 539], ["Nov 28", 539], ["Nov 29", 538], ["Nov 30", 538], ["Dec 1", 574], ["Dec 2", 552]];
  function tripChart(root) {
    var narrow = null;
    function draw() {
      var n = root.clientWidth < 520;
      if (n === narrow) return;
      narrow = n;
      var old = root.querySelector("svg"); if (old) root.removeChild(old);
      drawTripChart(root, n);
    }
    draw();
    window.addEventListener("resize", draw);
  }
  function drawTripChart(root, narrow) {
    var W = narrow ? 360 : 600, H = 300, L = 48, R = 16, T = 16, B = 36, lo = 400, hi = 800;
    function x(i) { return L + i * (W - L - R) / (CHECKS.length - 1); }
    function y(v) { return T + (hi - v) * (H - T - B) / (hi - lo); }
    var NS = "http://www.w3.org/2000/svg";
    function s(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Daily price per person from November 22 to December 2, with the $450 buy line and $600 stop-loss line" });
    [[450, "Buy at $450 or less", "oklch(0.72 0.13 150)"], [600, "Stop-loss above $600, two checks in a row", "oklch(0.7 0.18 24)"]].forEach(function (r) {
      svg.appendChild(s("line", { x1: L, x2: W - R, y1: y(r[0]), y2: y(r[0]), stroke: r[2], "stroke-dasharray": "5 5", "stroke-width": 1.5 }));
      var tx = s("text", { x: W - R, y: y(r[0]) - 7, "text-anchor": "end", fill: r[2], "font-size": 14 }); tx.textContent = r[1]; svg.appendChild(tx);
    });
    svg.appendChild(s("rect", { x: x(3.5), y: T, width: W - R - x(3.5), height: H - T - B, fill: "oklch(1 0 0 / 0.04)" }));
    var m = s("text", { x: x(3.5) + 8, y: H - B - 10, fill: "oklch(0.84 0.008 250)", "font-size": 14 }); m.textContent = "Five airports, whole market"; svg.appendChild(m);
    var m2 = s("text", { x: L + 8, y: T + 18, fill: "oklch(0.84 0.008 250)", "font-size": 14 }); m2.textContent = "Two fixed flights"; svg.appendChild(m2);
    var d = CHECKS.map(function (c, i) { return (i ? "L" : "M") + x(i) + " " + y(c[1]); }).join(" ");
    svg.appendChild(s("path", { d: d, fill: "none", stroke: "oklch(0.965 0.004 250)", "stroke-width": 2.5 }));
    CHECKS.forEach(function (c, i) {
      svg.appendChild(s("circle", { cx: x(i), cy: y(c[1]), r: i === 3 ? 6 : 3.5, fill: i === 3 ? "oklch(0.68 0.17 25)" : "oklch(0.965 0.004 250)" }));
      if ((i % 2 === 0 || i === 3) && !(narrow && i === 3)) { var t = s("text", { x: x(i), y: H - 12, "text-anchor": "middle", fill: "oklch(0.84 0.008 250)", "font-size": 13 }); t.textContent = c[0]; svg.appendChild(t); }
    });
    var f = s("text", { x: x(3) + 10, y: y(761) + 5, fill: "oklch(0.965 0.004 250)", "font-size": 14 }); f.textContent = "$761: one fare pulled"; svg.appendChild(f);
    [400, 500, 600, 700, 800].forEach(function (v) { var t = s("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", fill: "oklch(0.84 0.008 250)", "font-size": 13 }); t.textContent = "$" + v; svg.appendChild(t); });
    root.appendChild(svg);
  }
  function roiDemo(root) {
    var F = [["rs", "Building size (sq ft)", 200000, 1000], ["rc", "All-in cost ($ per sq ft)", 110, 1], ["rr", "Rent, net ($ per sq ft per year)", 6.23, 0.01], ["rk", "Hard cost (% of all-in cost)", 80, 1], ["rg", "GC general conditions (% of hard cost)", 7.5, 0.5], ["rd", "Construction schedule (days)", 365, 1], ["rh", "Coordinator hours", 118, 1], ["rt", "Billing rate ($ per hour, assumed)", 125, 1]];
    var ins = {};
    var grid = el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:end" });
    F.forEach(function (f) { var i = el("input", { id: f[0], type: "number", value: f[2], step: f[3], min: 0 }); ins[f[0]] = i; grid.appendChild(el("div", null, [el("label", { for: f[0], text: f[1] }), i])); });
    var out = el("div", { class: "result pass", "aria-live": "polite" });
    root.appendChild(el("div", null, [grid, out]));
    function money(v) { return "$" + Math.round(v).toLocaleString("en-US"); }
    function go() {
      var v = {}; for (var k in ins) v[k] = parseFloat(ins[k].value);
      for (var k2 in v) if (!(v[k2] > 0)) { out.className = "result fail"; out.textContent = "Every input needs a number above zero."; return; }
      var cost = v.rs * v.rc, rent = v.rs * v.rr / 365, gc = cost * (v.rk / 100) * (v.rg / 100) / v.rd, perDay = rent + gc, fee = v.rh * v.rt;
      out.className = "result pass"; out.textContent = "";
      out.appendChild(el("p", { text: "One day of delay costs " + money(perDay) + " (" + money(rent) + " lost rent to the owner, " + money(gc) + " extended GC costs). The fee is " + money(fee) + "." }));
      out.appendChild(el("p", { style: "font-size:1.5rem;font-weight:600;margin-top:8px;color:var(--accent-text);text-wrap:balance", text: (fee / perDay).toFixed(1) + " days of avoided delay pay for the fee" }));
      out.appendChild(el("p", { class: "small", style: "margin-top:6px", text: "Owner's rent only: " + (fee / rent).toFixed(1) + " days. Illustrative: the billing rate is an assumption, and GC costs count only if the hookup is on the critical path." }));
    }
    for (var k in ins) ins[k].addEventListener("input", go); go();
  }

  // Sheets wider than their box get a right-edge fade as a scroll hint
  function scrollHints() {
    document.querySelectorAll(".sheet").forEach(function (s) {
      function upd() { var over = s.scrollWidth > s.clientWidth + 2; s.classList.toggle("scrolls", over); s.classList.toggle("at-end", over && s.scrollLeft + s.clientWidth >= s.scrollWidth - 4); }
      if (!s.dataset.hint) { s.dataset.hint = "1"; s.addEventListener("scroll", upd, { passive: true }); }
      upd();
    });
  }
  var map = { "data-entry-demo": entryDemo, "data-route-demo": routeDemo, "data-trip-chart": tripChart, "data-roi-demo": roiDemo };
  Object.keys(map).forEach(function (a) { document.querySelectorAll("[" + a + "]").forEach(function (n) { try { map[a](n); } catch (e) { n.textContent = "This demo couldn't load."; } }); });
  scrollHints(); window.addEventListener("resize", scrollHints);
  // Reduced motion: stop the looping clips and give them controls
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("video[autoplay]").forEach(function (v) { v.pause(); v.removeAttribute("autoplay"); v.controls = true; });
  }
})();
