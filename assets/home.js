/* Home page motion: clips play when a build is opened, a preview follows the cursor over closed builds, sections fade up once. */
(function () {
  window.homeReady = true;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header video: a pause button for everyone; paused with no overlay controls for reduced motion
  var hv = document.querySelector(".vhero-media"), hb = document.querySelector(".vpause");
  if (hv && hb) {
    function label() { var paused = hv.paused; hb.textContent = paused ? "Play video" : "Pause video"; hb.setAttribute("aria-pressed", paused ? "true" : "false"); }
    if (reduce) { hv.pause(); hv.controls = false; }
    hv.addEventListener("play", label); hv.addEventListener("pause", label); label();
    hb.addEventListener("click", function () { if (hv.paused) { var p = hv.play(); if (p && p.catch) p.catch(function () {}); } else { hv.pause(); } });
  }

  // 1. Play a build's clip only while its section is open
  document.querySelectorAll("details.acc").forEach(function (d) {
    var v = d.querySelector("video");
    if (!v) return;
    d.addEventListener("toggle", function () {
      if (d.open && !reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else { v.pause(); }
      if (d.open && reduce) v.controls = true;
    });
  });

  // 2. Hover preview beside the cursor, kept on screen and clear of the title (mouse and trackpad only)
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    var peek = document.createElement("div");
    peek.className = "peek"; peek.setAttribute("aria-hidden", "true");
    var img = document.createElement("img"); img.alt = ""; peek.appendChild(img);
    document.body.appendChild(peek);
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, on = false, minX = 0, GAP = 32, PAD = 16;
    function target(mx, my) {
      var w = peek.offsetWidth || 300, h = peek.offsetHeight || 170, vw = window.innerWidth, vh = window.innerHeight;
      var x = Math.max(mx + GAP, minX);
      if (x + w > vw - PAD) x = mx - GAP - w;
      if (x < PAD) x = PAD;
      var y = my - h / 2;
      y = Math.min(Math.max(y, PAD), vh - h - PAD);
      tx = x; ty = y;
    }
    function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      peek.style.transform = "translate(" + cx + "px," + cy + "px)";
      if (on || Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) raf = requestAnimationFrame(loop); else raf = 0;
    }
    document.querySelectorAll("details.acc[data-peek]").forEach(function (d) {
      var s = d.querySelector("summary"), t = d.querySelector(".acc-t");
      new Image().src = d.dataset.peek;
      s.addEventListener("mouseenter", function (e) {
        if (d.open) return;
        img.src = d.dataset.peek;
        var r = t.getBoundingClientRect(); minX = r.right + GAP;
        target(e.clientX, e.clientY); cx = tx; cy = ty;
        on = true; peek.classList.add("on"); if (!raf) raf = requestAnimationFrame(loop);
      });
      s.addEventListener("mousemove", function (e) { minX = t.getBoundingClientRect().right + GAP; target(e.clientX, e.clientY); });
      function hide() { on = false; peek.classList.remove("on"); }
      s.addEventListener("mouseleave", hide);
      s.addEventListener("click", hide);
    });
    window.addEventListener("scroll", function () { if (on) { on = false; peek.classList.remove("on"); } }, { passive: true });
  }

  // 3. Sections fade up once as they come into view
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -4% 0px" });
  items.forEach(function (el) { io.observe(el); });
})();
