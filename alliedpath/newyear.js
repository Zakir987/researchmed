/* Happy New Year 2027 popup. Shows until the end of 1 January 2027 (India time), once per visit. */
(function () {
  "use strict";
  if (Date.now() >= Date.parse("2027-01-02T00:00:00+05:30")) return;
  try { if (sessionStorage.getItem("ap-ny2027")) return; sessionStorage.setItem("ap-ny2027", "1"); } catch (e) {}
  var ov = document.createElement("div");
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Happy New Year 2027");
  ov.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,10,22,.75)";
  ov.innerHTML = '<div style="position:relative;max-width:420px;width:100%;box-sizing:border-box;padding:36px 26px 30px;border-radius:22px;background:#0b1a30;color:#fff;text-align:center;font-family:system-ui,sans-serif;border:1px solid rgba(46,211,191,.45);box-shadow:0 20px 60px rgba(0,0,0,.45)">' +
    '<div style="font-size:42px;line-height:1">&#127881; &#10024; &#127878;</div>' +
    '<h2 style="margin:16px 0 8px;font-size:30px;line-height:1.2;color:#fff">Happy New Year <span style="color:#2ed3bf">2027</span></h2>' +
    '<p style="margin:0 0 22px;font-size:16px;line-height:1.5;color:#cfe3e0">Wishing you a year of learning, skill and growth.<br>Team AlliedPath</p>' +
    '<button type="button" style="border:0;border-radius:999px;padding:12px 30px;font-size:16px;font-weight:600;background:#2ed3bf;color:#06201d;cursor:pointer">Continue</button></div>';
  function close() { ov.remove(); document.removeEventListener("keydown", key); }
  function key(e) { if (e.key === "Escape") close(); }
  ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest("button")) close(); });
  document.addEventListener("keydown", key);
  document.body.appendChild(ov);
  ov.querySelector("button").focus({ preventScroll: true });
})();
