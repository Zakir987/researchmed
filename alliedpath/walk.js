/* AlliedPath entry walk: Classroom -> Interview Panel -> OT doors -> Inside the OT -> website.
   One click (or Enter) per step. Shown once per visit; add ?intro=1 to the address to see it again. */
(function () {
  "use strict";
  var q = location.search, force = /[?&]intro=1/.test(q), seen = false;
  try { seen = sessionStorage.getItem("ap-walk") === "1"; } catch (e) {}
  if (!force && (seen || location.hash || /[?&](want|role)=/.test(q))) return;
  try { sessionStorage.setItem("ap-walk", "1"); } catch (e) {}

  var DIR = "../media/alliedpath/walk/";
  // zx/zy: the point in the photo we walk towards on the next click
  var STEPS = [
    { img: "classroom", step: "Classroom", title: "It starts in the classroom", line: "Learn it well and ask every doubt.", next: "Go to the interview", zx: 62, zy: 33, alt: "Students in scrubs attending an anaesthesia and OT technology class" },
    { img: "interview", step: "Interview", title: "Face the interview panel", line: "Answer with confidence.", next: "Walk to the theatre", zx: 66, zy: 42, alt: "A candidate speaking to a three member interview panel" },
    { img: "ot-door", step: "OT doors", title: "At the theatre doors", line: "Scrub up. You are ready.", next: "Open the doors", zx: 50, zy: 48, alt: "Closed operation theatre doors beside the scrub sinks" },
    { img: "ot-inside", step: "Inside the OT", title: "Into the operation theatre", line: "This is where your skill counts.", next: "Enter AlliedPath", zx: 50, zy: 55, alt: "A theatre team preparing the operating table and anaesthesia workstation" }
  ];

  var ov = document.createElement("div");
  ov.className = "wk"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Walk into AlliedPath");
  ov.innerHTML = STEPS.map(function (s) {
    var src = DIR + s.img + ".webp";
    return '<div class="wk-scene" style="--zx:' + s.zx + '%;--zy:' + s.zy + '%"><img class="wk-back" src="' + src + '" alt=""><div class="wk-frame"><img src="' + src + '" alt="' + s.alt + '" width="1344" height="756"></div></div>';
  }).join("") +
    '<div class="wk-shade" aria-hidden="true"></div>' +
    '<div class="wk-top"><span class="wk-brand">AlliedPath</span><button type="button" class="wk-skip">Skip</button></div>' +
    '<div class="wk-panel"><ol>' + STEPS.map(function (s) { return "<li><span>" + s.step + "</span></li>"; }).join("") + '</ol>' +
    '<div class="wk-text" aria-live="polite"><h2></h2><p></p></div><button type="button" class="wk-next"></button><small>Illustrative images</small></div>';
  document.body.appendChild(ov);
  document.documentElement.classList.add("wk-lock");

  var scenes = ov.querySelectorAll(".wk-scene"), dots = ov.querySelectorAll("li"), text = ov.querySelector(".wk-text"), btn = ov.querySelector(".wk-next");
  var i = -1, done = false, busy = 0, waiting = [];
  function inert(on) { Array.prototype.forEach.call(document.body.children, function (el) { if (el !== ov) el.inert = on; }); }
  function end() {
    if (done) return; done = true;
    inert(false); document.documentElement.classList.remove("wk-lock");
    waiting.forEach(function (f) { f(); });
    ov.classList.add("open");
    document.removeEventListener("keydown", key);
    setTimeout(function () { ov.remove(); }, 1000);
  }
  function next() {
    var now = Date.now(); if (done || now - busy < 650) return; busy = now;
    if (i + 1 >= STEPS.length) return end();
    i++;
    Array.prototype.forEach.call(scenes, function (el, n) { el.classList.toggle("on", n === i); el.classList.toggle("past", n < i); });
    Array.prototype.forEach.call(dots, function (el, n) { el.className = n < i ? "done" : n === i ? "now" : ""; });
    text.firstChild.textContent = STEPS[i].title; text.lastChild.textContent = STEPS[i].line;
    text.classList.remove("in"); void text.offsetWidth; text.classList.add("in");
    btn.textContent = STEPS[i].next + " \u2192";
  }
  function key(e) {
    if (e.key === "Escape") end();
    else if (e.key === "ArrowRight") next();
  }
  ov.addEventListener("click", function (e) { if (e.target.closest(".wk-skip")) end(); else next(); });
  document.addEventListener("keydown", key);

  window.apIntro = { then: function (f) { if (done) f(); else waiting.push(f); } };
  document.addEventListener("DOMContentLoaded", function () { if (!done) { inert(true); btn.focus({ preventScroll: true }); } });
  next();
})();
