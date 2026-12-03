/* Home page motion: clips play when a build is opened, a preview follows the cursor over closed builds, sections fade up once. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // 2. Hover preview that follows the cursor (mouse and trackpad only)
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    var peek = document.createElement("div");
    peek.className = "peek"; peek.setAttribute("aria-hidden", "true");
    var img = document.createElement("img"); img.alt = ""; peek.appendChild(img);
    document.body.appendChild(peek);
    var x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      peek.style.transform = "translate(" + (cx + 28) + "px," + (cy - 90) + "px)";
      if (on || Math.abs(x - cx) > 0.5) raf = requestAnimationFrame(loop); else raf = 0;
    }
    document.querySelectorAll("details.acc[data-peek]").forEach(function (d) {
      var s = d.querySelector("summary");
      new Image().src = d.dataset.peek;
      s.addEventListener("mouseenter", function (e) {
        if (d.open) return;
        img.src = d.dataset.peek; x = cx = e.clientX; y = cy = e.clientY;
        on = true; peek.classList.add("on"); if (!raf) raf = requestAnimationFrame(loop);
      });
      s.addEventListener("mousemove", function (e) { x = e.clientX; y = e.clientY; });
      function hide() { on = false; peek.classList.remove("on"); }
      s.addEventListener("mouseleave", hide);
      s.addEventListener("click", hide);
    });
  }

  // 3. Sections fade up once as they come into view
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  items.forEach(function (el) { io.observe(el); });
})();
