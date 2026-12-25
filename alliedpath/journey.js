/* AlliedPath entry journey: Classroom -> Interview Panel -> Operation Theatre -> website.
   Plays once per visit, before the page. Add ?intro=1 to the address to watch it again. */
(function () {
  "use strict";
  var q = location.search, force = /[?&]intro=1/.test(q), seen = false;
  try { seen = sessionStorage.getItem("ap-journey") === "1"; } catch (e) {}
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!force && (seen || reduce || location.hash || /[?&](want|role)=/.test(q))) return;
  try { sessionStorage.setItem("ap-journey", "1"); } catch (e) {}

  var SKIN = "#C98F65", INK = "#14282C";
  // a standing or seated figure; (0,0) is the point between the feet
  function person(o) {
    var s = o.skin || SKIN, hair = o.hair || "#231915", top = o.top, leg = o.leg || "#2B3A55", h = "";
    if (!o.seated) h += '<path d="M-17 -74h15l-2 72h-13zM2 -74h15v72h-13z" fill="' + leg + '"/><path d="M-20 -6h18v8h-20zM2 -6h18l2 8h-20z" fill="' + INK + '"/>';
    if (o.female) h += '<path d="M-27 -176q0 -30 27 -30t27 30v40q-27 14 -54 0z" fill="' + hair + '"/>';
    h += '<path d="M-28 -72v-52q0 -24 28 -24t28 24v52z" fill="' + top + '"/>';
    h += '<path d="M-28 -130q-12 18 -8 50l9 0 4 -38zM28 -130q12 18 8 50l-9 0 -4 -38z" fill="' + top + '"/><circle cx="-31" cy="-77" r="6" fill="' + s + '"/><circle cx="31" cy="-77" r="6" fill="' + s + '"/>';
    if (o.lapel) h += '<path d="M-10 -147l10 26 10 -26z" fill="#fff"/><path d="M-2 -138h4l3 22 -5 7 -5 -7z" fill="#E8A33D"/>';
    if (o.vneck) h += '<path d="M-10 -147l10 16 10 -16z" fill="' + s + '"/>';
    h += '<rect x="-6" y="-156" width="12" height="12" fill="' + s + '"/><circle cx="0" cy="-174" r="23" fill="' + s + '"/>';
    h += '<path d="M-23 -176q-1 -25 23 -25t23 25q-10 -4 -14 -12q-12 12 -32 12z" fill="' + hair + '"/>';
    h += '<g class="jv-eyes" fill="' + INK + '"><circle cx="-8" cy="-174" r="2.6"/><circle cx="8" cy="-174" r="2.6"/></g>';
    if (o.glasses) h += '<g fill="none" stroke="' + INK + '" stroke-width="1.6"><circle cx="-8" cy="-174" r="6"/><circle cx="8" cy="-174" r="6"/><path d="M-2 -174h4"/></g>';
    if (o.mask) h += '<path d="M-17 -168q17 -8 34 0v10q-17 14 -34 0z" fill="#BFE4EC"/><path d="M-17 -166l-6 -8M17 -166l6 -8" stroke="#BFE4EC" stroke-width="1.6"/>';
    else h += '<path d="M-7 -163q7 ' + (o.calm ? 3 : 7) + ' 14 0" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>';
    if (o.cap) h += '<path d="M-25 -181q0 -27 25 -27t25 27q-25 -9 -50 0z" fill="' + o.cap + '"/>';
    return h;
  }
  function at(x, y, body, cls, scale) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')"><g class="' + (cls || "jv-idle") + '">' + body + '</g></g>';
  }
  function room(wall, floor) {
    return '<rect x="-1500" y="-1500" width="3600" height="1950" fill="' + wall + '"/><rect x="-1500" y="450" width="3600" height="1600" fill="' + floor + '"/><rect x="-1500" y="446" width="3600" height="6" fill="rgba(0,0,0,.18)"/>';
  }
  function sign(x, y, w, text, fill, ink) {
    return '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="32" rx="8" fill="' + fill + '"/><text x="' + x + '" y="' + (y + 21) + '" text-anchor="middle" font-size="14" font-weight="700" letter-spacing="1.5" fill="' + ink + '">' + text + '</text>';
  }

  // ---------- 1. classroom ----------
  var s1 = room("#F3E7CF", "#B98A5E") +
    '<rect x="110" y="120" width="300" height="180" rx="8" fill="#1F4D43" stroke="#8A5A33" stroke-width="10"/>' +
    '<g font-weight="700" fill="#F4F9F6"><text x="132" y="160" font-size="22">Airway &amp; Anaesthesia</text><text x="132" y="190" font-size="14" fill="#BFE0D2">A · B · C — assess first</text></g>' +
    '<path class="jv-draw" pathLength="1" d="M132 250h60l9 -14 9 14h18l8 12 11 -54 11 64 9 -22h30l12 -14 12 14h45" fill="none" stroke="#E8A33D" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<rect x="470" y="170" width="92" height="280" fill="#8A5A33"/><rect x="480" y="180" width="72" height="270" fill="#A9754A"/><circle cx="492" cy="320" r="5" fill="#E8C27A"/>' +
    at(80, 450, person({ top: "#5B4B8A", female: true, glasses: true }) + '<path d="M28 -128l48 -34" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>') +
    at(190, 450, person({ top: "#2E86AB", hair: "#3A2418", female: true, seated: true }), "jv-idle jv-d2", .9) +
    at(285, 450, person({ top: "#7A9E5C", skin: "#A8714C", seated: true }), "jv-idle jv-d3", .9) +
    '<g fill="#6E4527"><rect x="145" y="372" width="90" height="14" rx="4"/><rect x="155" y="386" width="8" height="64"/><rect x="217" y="386" width="8" height="64"/><rect x="240" y="372" width="90" height="14" rx="4"/><rect x="250" y="386" width="8" height="64"/><rect x="312" y="386" width="8" height="64"/></g>' +
    at(380, 462, person({ top: "#FFFFFF" }) + '<rect x="20" y="-98" width="26" height="32" rx="3" fill="#E8A33D"/>', "jv-walk1");

  // ---------- 2. interview panel ----------
  var s2 = room("#DCE6EF", "#7C8CA0") +
    sign(350, 112, 210, "INTERVIEW PANEL", "#1D4045", "#fff") +
    '<circle cx="110" cy="150" r="34" fill="#fff" stroke="#1D4045" stroke-width="5"/><path d="M110 150v-20M110 150l15 8" stroke="#1D4045" stroke-width="4" stroke-linecap="round"/>' +
    at(280, 430, person({ top: "#2F3E56", lapel: true, glasses: true, seated: true }), "jv-idle") +
    at(380, 430, person({ top: "#6B2D45", female: true, seated: true }), "jv-idle jv-d2") +
    at(480, 430, person({ top: "#3C4A3E", lapel: true, skin: "#B57F58", hair: "#777", seated: true, calm: true }), "jv-idle jv-d3") +
    '<rect x="225" y="352" width="320" height="20" rx="5" fill="#5A3B25"/><rect x="238" y="372" width="294" height="80" fill="#74503A"/>' +
    '<g fill="#fff"><rect x="262" y="344" width="34" height="8"/><rect x="362" y="344" width="34" height="8"/><rect x="462" y="344" width="34" height="8"/></g>' +
    '<g class="jv-pop" style="--t:.5s"><rect x="200" y="178" width="160" height="42" rx="21" fill="#fff"/><path d="M290 218l-4 20 16 -21z" fill="#fff"/><text x="280" y="204" text-anchor="middle" font-size="14" fill="#14282C">Tell us about you.</text></g>' +
    at(120, 458, person({ top: "#1D4045", lapel: true }) + '<rect x="24" y="-92" width="24" height="30" rx="2" fill="#B5462F"/>', "jv-walk2") +
    '<g transform="translate(125 228) rotate(-10)"><g class="jv-pop" style="--t:2s"><rect x="-82" y="-25" width="164" height="50" rx="8" fill="#fff" stroke="#1E9E6A" stroke-width="5"/><text y="9" text-anchor="middle" font-size="24" font-weight="800" fill="#1E9E6A">SELECTED ✓</text></g></g>';

  // ---------- 3. operation theatre ----------
  var s3 = room("#BFE0DC", "#5E8F8C") +
    sign(150, 130, 220, "OPERATION THEATRE", "#B5462F", "#fff") +
    '<g class="jv-lamp"><path d="M265 180l-80 220h230l-80 -220z" fill="#FFF6C8" opacity=".38"/></g>' +
    '<path d="M300 -600v748" stroke="#6B7C80" stroke-width="10"/><ellipse cx="300" cy="164" rx="72" ry="22" fill="#E9EEF0" stroke="#6B7C80" stroke-width="5"/><g fill="#FFF3B0" class="jv-lamp"><circle cx="268" cy="168" r="9"/><circle cx="300" cy="171" r="9"/><circle cx="332" cy="168" r="9"/></g>' +
    '<rect x="452" y="176" width="110" height="78" rx="8" fill="#14282C"/><path class="jv-ecg" pathLength="1" d="M462 205h20l5 -6 5 6h6l4 8 6 -30 6 36 5 -14h16l7 -7 7 7h13" fill="none" stroke="#3BE38A" stroke-width="2.5"/><text x="462" y="244" font-size="13" font-weight="700" fill="#62D6FF">SpO₂ 99</text><text x="518" y="244" font-size="13" font-weight="700" fill="#3BE38A">HR 72</text>' +
    '<g><rect x="470" y="290" width="86" height="150" rx="8" fill="#E4EAEC" stroke="#6B7C80" stroke-width="3"/><rect x="482" y="304" width="62" height="30" rx="4" fill="#14282C"/><circle cx="494" cy="352" r="8" fill="#3F7FD1"/><circle cx="514" cy="352" r="8" fill="#2E9E5B"/><circle cx="534" cy="352" r="8" fill="#D9B23A"/><rect x="484" y="372" width="22" height="34" rx="4" fill="#7B5EA7"/><rect x="514" y="372" width="22" height="34" rx="4" fill="#C9534B"/><circle cx="482" cy="448" r="9" fill="#14282C"/><circle cx="544" cy="448" r="9" fill="#14282C"/></g>' +
    at(285, 420, person({ top: "#2E7D6B", cap: "#2E7D6B", mask: true, vneck: true })) +
    '<path d="M190 362q20 -22 52 -18q40 -26 98 -4q48 -4 64 24v12H190z" fill="#4C9BB0"/><circle cx="410" cy="354" r="16" fill="#B57F58"/><path d="M394 350q4 -20 22 -16t12 20q-16 -10 -34 -4z" fill="#8FC7D4"/><path d="M416 358q40 30 60 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="180" y="374" width="250" height="16" rx="5" fill="#33484D"/><rect x="290" y="390" width="26" height="56" fill="#6B7C80"/><rect x="255" y="440" width="96" height="12" rx="5" fill="#33484D"/>' +
    at(110, 460, person({ top: "#2A6FA8", leg: "#2A6FA8", cap: "#2A6FA8", mask: true, vneck: true }) + '<rect x="-20" y="-124" width="18" height="11" rx="2" fill="#fff"/>', "jv-walk3");

  var SCENES = [
    { svg: s1, step: "Classroom", title: "In the classroom", line: "Learn it well. Ask every doubt." },
    { svg: s2, step: "Interview Panel", title: "Before the interview panel", line: "Answer with confidence." },
    { svg: s3, step: "Operation Theatre", title: "Into the operation theatre", line: "This is where your skill counts." }
  ];
  var DUR = 3600;

  var ov = document.createElement("div");
  ov.className = "jv"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "AlliedPath journey intro");
  ov.style.setProperty("--dur", DUR + "ms");
  ov.innerHTML = SCENES.map(function (s) {
    return '<div class="jv-scene"><svg viewBox="30 70 550 410" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + s.title + '">' + s.svg + '</svg></div>';
  }).join("") +
    '<ol class="jv-steps">' + SCENES.map(function (s) { return "<li><i></i><span>" + s.step + "</span></li>"; }).join("") + "</ol>" +
    '<div class="jv-cap" aria-live="polite"><b></b><span></span></div>' +
    '<button type="button" class="jv-skip">Skip to website ›</button>';
  document.body.appendChild(ov);
  document.documentElement.classList.add("jv-lock");

  var scenes = ov.querySelectorAll(".jv-scene"), steps = ov.querySelectorAll(".jv-steps li"), cap = ov.querySelector(".jv-cap");
  var i = -1, timer, done = false, waiting = [];
  function inert(on) {
    Array.prototype.forEach.call(document.body.children, function (el) { if (el !== ov) el.inert = on; });
  }
  function end() {
    if (done) return; done = true; clearTimeout(timer);
    inert(false); document.documentElement.classList.remove("jv-lock");
    waiting.forEach(function (f) { f(); });
    ov.classList.add("open");
    document.removeEventListener("keydown", key);
    setTimeout(function () { ov.remove(); }, 1100);
  }
  function next() {
    clearTimeout(timer);
    if (++i >= SCENES.length) return end();
    Array.prototype.forEach.call(scenes, function (el, n) { el.classList.toggle("on", n === i); el.classList.toggle("past", n < i); });
    Array.prototype.forEach.call(steps, function (el, n) { el.className = n < i ? "done" : n === i ? "now" : ""; });
    cap.firstChild.textContent = SCENES[i].title; cap.lastChild.textContent = SCENES[i].line;
    cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in");
    timer = setTimeout(next, DUR);
  }
  function key(e) { if (e.key === "Escape") end(); }
  ov.addEventListener("click", function (e) { if (e.target.closest(".jv-skip")) end(); else if (!done) next(); });
  document.addEventListener("keydown", key);

  window.apJourney = { then: function (f) { if (done) f(); else waiting.push(f); } };
  document.addEventListener("DOMContentLoaded", function () { if (!done) { inert(true); ov.querySelector(".jv-skip").focus({ preventScroll: true }); } });
  next();
})();
