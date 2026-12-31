/* Happy New Year 2027 popup. Shows until the end of 1 January 2027 (India time), once per visit.
   Add ?ny=1 to the address to see it again. */
(function () {
  "use strict";
  var END = Date.parse("2027-01-02T00:00:00+05:30"), MID = Date.parse("2027-01-01T00:00:00+05:30");
  if (Date.now() >= END) return;
  var force = /[?&]ny=1/.test(location.search);
  try { if (!force && sessionStorage.getItem("ap-ny2027b")) return; sessionStorage.setItem("ap-ny2027b", "1"); } catch (e) {}
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var st = document.createElement("style");
  st.textContent = [
    ".ny{position:fixed;inset:0;z-index:9999;display:flex;padding:16px;overflow:auto;background:radial-gradient(circle at 50% 40%,rgba(10,40,70,.88),rgba(1,4,14,.97));font-family:system-ui,sans-serif;animation:nyFade .5s both}",
    ".ny canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}",
    ".ny-grid{position:fixed;left:-50%;right:-50%;bottom:0;height:38%;pointer-events:none;background:linear-gradient(rgba(46,211,191,.35) 1px,transparent 1px) 0 0/100% 34px,linear-gradient(90deg,rgba(46,211,191,.35) 1px,transparent 1px) 0 0/48px 100%;transform:perspective(260px) rotateX(58deg);transform-origin:bottom;-webkit-mask:linear-gradient(transparent,#000);mask:linear-gradient(transparent,#000);animation:nyGrid 1.2s linear infinite}",
    ".ny-box{position:relative;margin:auto;width:100%;max-width:520px;box-sizing:border-box;padding:2px;border-radius:28px;overflow:hidden;box-shadow:0 0 50px rgba(46,211,191,.45),0 0 120px rgba(124,92,255,.35);animation:nyPop .9s .1s cubic-bezier(.2,1.4,.4,1) both}",
    ".ny-box:before{content:'';position:absolute;inset:-60%;background:conic-gradient(#2ed3bf,#38bdf8,#7c5cff,#ff5fb7,#ffd166,#2ed3bf);animation:nySpin 5s linear infinite}",
    ".ny-in{position:relative;border-radius:26px;padding:30px 22px 28px;text-align:center;color:#fff;background:linear-gradient(165deg,rgba(9,22,44,.96),rgba(5,10,26,.98))}",
    ".ny-in img{display:block;margin:0 auto;width:64px;height:64px;border-radius:16px;box-shadow:0 0 28px rgba(46,211,191,.7)}",
    ".ny-kick{margin:16px 0 2px;font-size:13px;letter-spacing:.42em;text-transform:uppercase;color:#9ff3e8}",
    ".ny h2{margin:0;font-size:clamp(28px,8vw,40px);line-height:1.15;color:#fff;text-shadow:0 0 18px rgba(56,189,248,.8)}",
    ".ny-year{font-size:clamp(84px,27vw,150px);font-weight:900;line-height:1;letter-spacing:.02em;background:linear-gradient(100deg,#2ed3bf,#38bdf8,#a78bfa,#ff5fb7,#ffd166,#2ed3bf);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px rgba(56,189,248,.65));animation:nyFlow 4s linear infinite}",
    ".ny p{margin:10px 0 0;font-size:16px;line-height:1.55;color:#d5e9ef}",
    ".ny-time{margin-top:14px;font:600 15px ui-monospace,Consolas,monospace;letter-spacing:.08em;color:#ffd166;min-height:20px}",
    ".ny button{margin-top:18px;border:0;border-radius:999px;padding:14px 34px;font-size:16px;font-weight:700;cursor:pointer;color:#04121a;background:linear-gradient(90deg,#2ed3bf,#38bdf8,#a78bfa);box-shadow:0 0 26px rgba(56,189,248,.75);animation:nyPulse 1.8s ease-in-out infinite}",
    "@keyframes nyFade{from{opacity:0}}@keyframes nyPop{from{opacity:0;transform:scale(.6) translateY(40px)}}@keyframes nySpin{to{transform:rotate(360deg)}}",
    "@keyframes nyFlow{to{background-position:-300% 0}}@keyframes nyPulse{50%{transform:scale(1.06)}}@keyframes nyGrid{to{background-position:0 34px,0 0}}",
    "@media (prefers-reduced-motion:reduce){.ny,.ny *,.ny *:before{animation:none!important}}"
  ].join("");
  document.head.appendChild(st);

  var ov = document.createElement("div");
  ov.className = "ny"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Happy New Year 2027");
  ov.innerHTML = '<div class="ny-grid"></div><canvas aria-hidden="true"></canvas><div class="ny-box"><div class="ny-in">' +
    '<img src="../media/brand/alliedpath-mark.png" alt="AlliedPath">' +
    '<div class="ny-kick">The future starts now</div><h2>Happy New Year</h2><div class="ny-year">2027</div>' +
    '<p>New year. New skills. New heights.<br>Learn | Skill | Grow with AlliedPath</p>' +
    '<div class="ny-time"></div><button type="button">Enter 2027 &#8594;</button></div></div>';
  document.body.appendChild(ov);

  var time = ov.querySelector(".ny-time");
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var s = Math.max(0, Math.ceil((MID - Date.now()) / 1000));
    time.textContent = s ? "Countdown " + two(Math.floor(s / 3600)) + " : " + two(Math.floor(s / 60) % 60) + " : " + two(s % 60) : "2027 is here!";
  }
  tick(); var timer = setInterval(tick, 1000);

  var cv = ov.querySelector("canvas"), cx = cv.getContext("2d"), bits = [], raf = 0, last = 0;
  var COLORS = ["#2ed3bf", "#38bdf8", "#a78bfa", "#ff5fb7", "#ffd166", "#ffffff"];
  function size() { cv.width = innerWidth; cv.height = innerHeight; }
  function burst() {
    var x = cv.width * (0.1 + Math.random() * 0.8), y = cv.height * (0.08 + Math.random() * 0.5), c = COLORS[Math.random() * COLORS.length | 0];
    for (var i = 0; i < 70; i++) {
      var a = Math.PI * 2 * i / 70, v = 1.5 + Math.random() * 4.5;
      bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: c });
    }
  }
  function draw(t) {
    if (t - last > 550) { burst(); last = t; }
    cx.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter(function (b) { return b.life > 0; });
    bits.forEach(function (b) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.045; b.vx *= 0.975; b.vy *= 0.975; b.life -= 0.012;
      cx.globalAlpha = Math.max(0, b.life); cx.strokeStyle = b.c; cx.lineWidth = 2.4;
      cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - b.vx * 3, b.y - b.vy * 3); cx.stroke();
    });
    raf = requestAnimationFrame(draw);
  }
  if (!calm) { size(); addEventListener("resize", size); burst(); burst(); raf = requestAnimationFrame(draw); }

  function close() {
    cancelAnimationFrame(raf); clearInterval(timer); removeEventListener("resize", size);
    document.removeEventListener("keydown", key); ov.remove(); st.remove();
  }
  function key(e) { if (e.key === "Escape") close(); }
  ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest("button")) close(); });
  document.addEventListener("keydown", key);
  ov.querySelector("button").focus({ preventScroll: true });
})();
