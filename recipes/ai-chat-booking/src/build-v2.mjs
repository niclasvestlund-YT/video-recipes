// Build script: generates the native HyperFrames source for both formats
// (16:9 and 9:16) from one design. Output: ../work/<fmt>/{index.html,compositions/*.html}
// Usage: node build.mjs <fontAssetPath>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// font asset path per format (each OpenMotion project imported Inter under its own asset id)
const FONTS = {
  "16x9": "assets/fonts/39607224-14d4-4be7-9738-e24afe5a4bbb.ttf",
  "9x16": "assets/fonts/f38c8956-a569-4a9a-9232-f6dfcc4fb6d7.ttf",
};
let FONT = FONTS["16x9"];

const C = {
  bg: "#F8F4EF",
  plum: "#4B2E43",
  plumDark: "#3A2234",
  ink: "#2A1F27",
  line: "#E6DDD3",
  muted: "#7D6E77",
  soft: "#F2ECE6",
};

// ---------------------------------------------------------------- layouts
const FORMATS = {
  "16x9": {
    W: 1920, H: 1080,
    panel: { left: 460, top: 70, w: 1000, h: 940 },
    // phase-2 transform of the chat panel (origin top-left)
    chatTo: { x: -420, y: 94, scale: 0.8 },
    cal: { left: 880, top: 38, w: 1000, fromX: 160, fromY: 0 },
    toast: { bottom: 40 },
    end: { word: 220, tag: 60, small: 34, gap: 1 },
  },
  "9x16": {
    W: 1080, H: 1920,
    panel: { left: 60, top: 260, w: 960, h: 1140 },
    chatTo: { x: 72, y: -220, scale: 0.85 },
    cal: { left: 60, top: 728, w: 960, fromX: 0, fromY: -24 },
    toast: { bottom: 40 },
    end: { word: 200, tag: 64, small: 36, gap: 1 },
  },
};

// --------------------------------------------------------------- helpers
let idCounter = 0;
function stampIds(html, prefix) {
  // add stable data-hf-id to every element tag that lacks one (not script/style/template)
  idCounter = 0;
  return html.replace(/<([a-zA-Z][a-zA-Z0-9-]*)(\s[^<>]*?)?(\/?)>/g, (m, tag, attrs = "", selfClose) => {
    const t = tag.toLowerCase();
    if (["script", "style", "template", "html", "head", "meta", "title", "body", "br"].includes(t)) return m;
    if (/data-hf-id=/.test(attrs)) return m;
    idCounter++;
    return `<${tag}${attrs} data-hf-id="${prefix}-${idCounter}"${selfClose}>`;
  });
}

// deterministic typing cadence (seeded LCG)
function typingSchedule(text, start, prefill = 0) {
  let seed = 20251120;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const times = [];
  let t = start;
  for (let i = 0; i < text.length; i++) {
    if (i < prefill) { times.push(0); rnd(); rnd(); continue; }
    times.push(+t.toFixed(3));
    const ch = text[i];
    let dt = 0.034 + rnd() * 0.028;
    if (ch === " ") dt += 0.02 + rnd() * 0.02;
    t += dt;
  }
  return times;
}

const ICON = {
  cal: `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`,
  user: `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
  plug: `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0V8zM12 16.5V21"/></svg>`,
  arrowUp: `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`,
};

// abstract, vendor-neutral assistant mark
const AVATAR = (size) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}"><circle cx="24" cy="24" r="24" fill="${C.ink}"/><circle cx="24" cy="24" r="10.5" fill="none" stroke="${C.bg}" stroke-width="3"/><circle cx="31.5" cy="16.5" r="3.2" fill="${C.bg}"/></svg>`;

// ----------------------------------------------------------- story scene
function storyScene(fmt) {
  const F = FORMATS[fmt];
  const P = F.panel;
  const msg = "Book a haircut Thursday";
  const T0 = 0.12;
  const PREFILL = 6; // "Book a" already typed at frame 0
  const typeTimes = typingSchedule(msg, T0, PREFILL);
  const typeEnd = typeTimes[typeTimes.length - 1];
  const tSend = +(typeEnd + 0.2).toFixed(3);

  // calendar geometry
  const calW = F.cal.w, pad = 24, headH = 96, dayH = 64, gutter = 96;
  const rowH = fmt === "9x16" ? 80 : 100;
  const lastHour = fmt === "9x16" ? 16 : 17;
  const nRows = lastHour - 9;
  const colW = (calW - pad * 2 - gutter) / 5;
  const gridTop = pad + headH + dayH;
  const calH = gridTop + rowH * nRows + 28;
  const days = ["Mon 23", "Tue 24", "Wed 25", "Thu 26", "Fri 27"];
  const appts = [
    [0, 9, 1, "Lisa", "Colour"], [0, 13, 1.5, "Elin", "Cut"],
    [1, 10, 1, "Maja", "Styling"], [1, 15, 1, "Jonas", "Cut"],
    [2, 9.5, 1.5, "Ellen", "Colour"], [2, 14, 1, "Nora", "Blow-dry"],
    [3, 9, 1.5, "Ida", "Colour"], [3, 11, 1, "Moa", "Cut"], [3, 15, 1, "Alva", "Styling"],
    [4, 10, 1, "Klara", "Cut"], [4, 13, 2, "Vera", "Colour"],
  ];
  const apptsShown = fmt === "9x16" ? appts.filter((a) => a[1] < 15) : appts; // keep the toast zone empty in 9:16
  const blk = (d, h, dur) =>
    `left:${gutter + d * colW + 5}px;top:${(h - 9) * rowH + 3}px;width:${colW - 10}px;height:${dur * rowH - 6}px`;

  const hours = [];
  for (let h = 9; h <= lastHour; h++) hours.push(h);

  const html = `<template>
<style>
@font-face { font-family: "InterLocal"; src: url("${FONT}"); font-weight: 100 900; font-style: normal; }
#root { position:absolute; inset:0; background:${C.bg}; font-family:"InterLocal", sans-serif; color:${C.ink};
  font-feature-settings:"cv11","ss01"; -webkit-font-smoothing:antialiased; overflow:hidden; }
#root *, #root *::before, #root *::after { box-sizing:border-box; }
#st-bgwash { position:absolute; inset:0; background: radial-gradient(120% 90% at 50% 0%, #FBF8F5 0%, ${C.bg} 60%); }

/* ---------- chat panel ---------- */
#st-chatwrap { position:absolute; z-index:2; left:${P.left}px; top:${P.top}px; width:${P.w}px; height:${P.h}px; transform-origin:0 0; }
#st-panel { position:absolute; inset:0; background:#fff; border:1px solid ${C.line}; border-radius:14px;
  box-shadow: 0 1px 2px rgba(42,31,39,.04), 0 24px 60px -24px rgba(42,31,39,.18); overflow:hidden; }
#st-head { position:absolute; left:0; right:0; top:0; height:96px; border-bottom:1px solid ${C.line};
  display:flex; align-items:center; padding:0 32px; gap:18px; }
#st-head .title { font-size:32px; font-weight:600; letter-spacing:-0.01em; }
#st-conn { margin-left:auto; display:flex; align-items:center; gap:12px; font-size:28px; font-weight:500; color:${C.ink};
  background:${C.soft}; border:1px solid ${C.line}; border-radius:999px; padding:8px 20px 8px 16px; }
#st-conn .dot { width:14px; height:14px; border-radius:50%; background:#3F9A5C; box-shadow:0 0 0 4px rgba(63,154,92,.16); }

#st-ububble { position:absolute; right:32px; top:128px; background:${C.soft}; border-radius:28px 28px 8px 28px;
  padding:18px 28px; font-size:36px; line-height:1.25; opacity:0; }
#st-dots { position:absolute; left:32px; top:240px; display:flex; align-items:center; gap:18px; opacity:0; }
#st-dots .pill { display:flex; gap:9px; background:${C.soft}; border-radius:999px; padding:20px 22px; }
#st-dots .d { width:12px; height:12px; border-radius:50%; background:#A99BA3; }
#st-amsg { position:absolute; left:32px; top:240px; right:32px; opacity:0; }
#st-amsg .row { display:flex; gap:18px; align-items:flex-start; }
#st-amsg .txt { font-size:34px; line-height:1.3; padding-top:6px; }
#st-card { position:relative; margin:18px 0 0 66px; width:${fmt === "16x9" ? 600 : 640}px; background:#fff; border:1.5px solid ${C.line};
  border-radius:12px; padding:26px 28px 28px; box-shadow:0 10px 30px -18px rgba(42,31,39,.25); opacity:0; }
#st-card .eyebrow { font-size:28px; font-weight:500; color:${C.muted}; }
#st-card .svc { font-size:42px; font-weight:600; letter-spacing:-0.015em; margin:4px 0 14px; }
#st-card .li { display:flex; align-items:center; gap:14px; font-size:30px; line-height:1; height:46px; color:${C.ink}; }
#st-card .li svg { color:${C.muted}; flex:none; }
#st-card .li b { font-weight:600; }
#st-actions { position:relative; margin-top:22px; height:68px; }
#st-btnrow { position:absolute; inset:0; display:flex; gap:14px; }
.st-btn { position:relative; height:68px; border-radius:10px; font-size:30px; font-weight:600; display:flex; align-items:center;
  justify-content:center; padding:0 30px; overflow:hidden; }
#st-yes { background:${C.plum}; color:#fff; }
#st-change { border:1.5px solid #CFC2B8; color:${C.ink}; background:#fff; }
#st-ripple { position:absolute; width:40px; height:40px; border-radius:50%; background:rgba(255,255,255,.45); left:0; top:0; opacity:0; }
#st-booked { position:absolute; inset:0; display:flex; align-items:center; gap:16px; opacity:0; }
#st-booked .lbl { font-size:34px; font-weight:600; color:${C.plum}; }
#st-booked .sub { font-size:30px; color:${C.muted}; }
#st-tool { position:relative; margin:18px 0 0 66px; width:max-content; display:flex; align-items:center; gap:12px;
  font-family:"JetBrains Mono", monospace; font-size:28px; color:#5E5059; background:${C.soft}; border:1px solid ${C.line};
  border-radius:10px; padding:10px 18px 10px 14px; opacity:0; }
#st-tool .ok { color:#3F9A5C; font-family:"InterLocal",sans-serif; font-weight:700; }

#st-composer { position:absolute; left:28px; right:28px; bottom:28px; height:100px; border:1.5px solid ${C.line}; border-radius:24px;
  background:#fff; box-shadow:0 6px 20px -12px rgba(42,31,39,.2); display:flex; align-items:center; padding:0 22px 0 30px; }
#st-ph { position:absolute; left:30px; top:0; bottom:0; display:flex; align-items:center; font-size:32px; color:#A99BA3; }
#st-ctext { font-size:34px; white-space:pre; display:flex; align-items:center; height:100%; }
#st-ctext span.ch { display:none; }
#st-caret { display:inline-block; width:3px; height:42px; background:${C.plum}; margin-left:2px; border-radius:2px; }
#st-send { position:relative; margin-left:auto; width:60px; height:60px; border-radius:50%; background:#D9CFC7; display:flex; align-items:center; justify-content:center; }
#st-sendon { position:absolute; inset:0; border-radius:50%; background:${C.plum}; opacity:0; }
#st-send svg { position:relative; }

#st-cursor { position:absolute; left:0; top:0; width:44px; height:58px; opacity:0; z-index:20; }

/* ---------- calendar ---------- */
#st-cal { position:absolute; left:${F.cal.left}px; top:${F.cal.top}px; width:${calW}px; height:${calH}px; background:#fff;
  border:1px solid ${C.line}; border-radius:14px; box-shadow:0 1px 2px rgba(42,31,39,.04), 0 24px 60px -24px rgba(42,31,39,.18);
  opacity:0; overflow:hidden; z-index:3; }
#st-calhead { position:absolute; left:${pad}px; right:${pad}px; top:${pad}px; height:${headH}px; display:flex; align-items:center; gap:16px; padding-left:8px; }
#st-calhead .t { font-size:38px; font-weight:600; letter-spacing:-0.015em; }
#st-calhead .s { font-size:28px; color:${C.muted}; margin-top:4px; }
#st-staff { margin-left:auto; display:flex; align-items:center; gap:12px; font-size:28px; font-weight:500; border:1px solid ${C.line};
  border-radius:999px; padding:6px 20px 6px 6px; }
#st-staff .av { width:44px; height:44px; border-radius:50%; background:#EADFE6; color:${C.plum}; font-size:24px; font-weight:600;
  display:flex; align-items:center; justify-content:center; }
#st-days { position:absolute; left:${pad}px; right:${pad}px; top:${pad + headH}px; height:${dayH}px; border-bottom:1px solid ${C.line}; }
#st-days .dh { position:absolute; top:0; height:${dayH}px; width:${colW}px; display:flex; align-items:center; justify-content:center;
  font-size:28px; font-weight:500; color:${C.muted}; }
#st-days .dh.on { color:${C.plum}; font-weight:700; }
#st-days .dh.on span { background:#F1E8EE; border-radius:999px; padding:6px 16px; }
#st-grid { position:absolute; left:${pad}px; right:${pad}px; top:${gridTop}px; height:${rowH * nRows}px; }
#st-grid .hl { position:absolute; left:${gutter}px; right:0; height:0; border-top:1px solid ${C.line}; }
#st-grid .hlab { position:absolute; left:0; width:${gutter - 16}px; text-align:right; font-size:28px; color:#9A8C94;
  font-variant-numeric:tabular-nums; transform:translateY(-50%); }
#st-grid .vl { position:absolute; top:0; bottom:0; width:0; border-left:1px solid ${C.line}; }
#st-thucol { position:absolute; top:0; bottom:0; left:${gutter + 3 * colW}px; width:${colW}px; background:rgba(75,46,67,.045); }
.st-ap { position:absolute; background:#F1ECE7; border-left:4px solid #CDBFB3; border-radius:8px; padding:5px 10px;
  font-size:28px; line-height:1.08; color:#6A5C64; overflow:hidden; }
.st-ap b { display:block; font-weight:600; color:#4F424A; }
#st-new { position:absolute; ${blk(3, 14, 0.75)}; opacity:0; }
#st-newbody { position:absolute; inset:0; background:${C.plum}; border-radius:8px; padding:0 12px; display:flex; align-items:center; font-size:28px; line-height:1.06; color:#fff;
  box-shadow:0 10px 24px -10px rgba(75,46,67,.6); }
#st-newbody b { display:block; font-weight:600; }
#st-ring { position:absolute; inset:-3px; border-radius:11px; border:3px solid ${C.plum}; opacity:0; }
#st-toast { position:absolute; left:50%; bottom:${F.toast.bottom}px; display:flex; align-items:center; gap:14px; background:${C.ink}; color:#fff;
  border-radius:12px; padding:16px 26px 16px 18px; font-size:28px; font-weight:500; white-space:nowrap; opacity:0;
  box-shadow:0 18px 40px -16px rgba(42,31,39,.5); }
#st-toast .ic { width:36px; height:36px; border-radius:50%; background:rgba(255,255,255,.14); display:flex; align-items:center; justify-content:center; }
</style>
<div id="root" data-composition-id="story" data-width="${F.W}" data-height="${F.H}">
  <div id="st-bgwash"></div>

  <div id="st-cal" data-layout-allow-overlap>
    <div id="st-calhead">
      <div><div class="t">Calendar</div><div class="s">Studio Lind · Week of 23 Nov</div></div>
      <div id="st-staff"><div class="av">S</div>Sara</div>
    </div>
    <div id="st-days">${days.map((d, i) => `<div class="dh${i === 3 ? " on" : ""}" style="left:${gutter + i * colW}px"><span>${d}</span></div>`).join("")}</div>
    <div id="st-grid" data-layout-allow-overlap>
      <div id="st-thucol"></div>
      ${hours.map((h, i) => `<div class="hl" style="top:${i * rowH}px"></div><div class="hlab" style="top:${i * rowH}px">${String(h).padStart(2, "0")}:00</div>`).join("")}
      ${[0, 1, 2, 3, 4].map((i) => `<div class="vl" style="left:${gutter + i * colW}px"></div>`).join("")}
      ${apptsShown.map(([d, h, dur, n, s]) => `<div class="st-ap" style="${blk(d, h, dur)}"><b>${n}</b>${s}</div>`).join("")}
      <div id="st-new"><div id="st-ring"></div><div id="st-newbody"><b>Haircut</b></div></div>
    </div>
    <div id="st-toast"><div class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>New booking · Haircut · Thu 14:00</div>
  </div>

  <div id="st-chatwrap" data-layout-allow-overlap>
    <div id="st-panel">
      <div id="st-head">${AVATAR(52)}<div class="title">Assistant</div>
        <div id="st-conn"><div class="dot"></div>Cresavo is connected</div></div>

      <div id="st-ububble">${msg}</div>

      <div id="st-dots">${AVATAR(48)}<div class="pill"><div class="d" id="st-d1"></div><div class="d" id="st-d2"></div><div class="d" id="st-d3"></div></div></div>

      <div id="st-amsg">
        <div class="row">${AVATAR(48)}<div class="txt">Here’s a time that works on Thursday:</div></div>
        <div id="st-card">
          <div class="eyebrow">Booking proposal</div>
          <div class="svc">Haircut</div>
          <div class="li">${ICON.cal}<span><b>Thursday 26 Nov</b> · 14:00</span></div>
          <div class="li">${ICON.user}<span>with Sara · Studio Lind</span></div>
          <div class="li">${ICON.clock}<span>45 min</span></div>
          <div id="st-actions">
            <div id="st-btnrow">
              <div class="st-btn" id="st-yes"><span id="st-ripple"></span><span style="position:relative">Yes, book it</span></div>
              <div class="st-btn" id="st-change">Change time</div>
            </div>
            <div id="st-booked">
              <svg viewBox="0 0 56 56" width="56" height="56" fill="none"><circle id="st-ckc" cx="28" cy="28" r="25" stroke="${C.plum}" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 28 28)"/><path id="st-ckp" d="M17 28.5l7.5 7.5L39.5 21" stroke="${C.plum}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/></svg>
              <span class="lbl">Booked</span><span class="sub">· Thu 14:00 with Sara</span>
            </div>
          </div>
        </div>
        <div id="st-tool">${ICON.plug}<span>cresavo · create_booking</span><span class="ok">✓</span></div>
      </div>

      <div id="st-composer">
        <div id="st-ph">Ask anything</div>
        <div id="st-ctext">${[...msg].map((c) => `<span class="ch">${c === " " ? " " : c}</span>`).join("")}<span id="st-caret"></span></div>
        <div id="st-send"><div id="st-sendon"></div>${ICON.arrowUp}</div>
      </div>

      <svg id="st-cursor" viewBox="0 0 22 29"><path d="M2 1.5v22.2l5.6-5.3 3.6 8.4 3.6-1.5-3.6-8.3h7.7z" fill="${C.ink}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>
    </div>
  </div>
</div>
<script>
(function () {
  const TYPE = ${JSON.stringify(typeTimes)};
  const T_SEND = ${tSend};
  const CHAT_TO = ${JSON.stringify(F.chatTo)};
  const CAL_FROM = { x: ${F.cal.fromX}, y: ${F.cal.fromY} };
  const tl = gsap.timeline({ paused: true });
  const q = (s) => document.querySelector(s);

  // offset of an element relative to the panel (layout only, unaffected by transforms)
  function offsetIn(el, stop) {
    let x = 0, y = 0;
    while (el && el !== stop) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x, y };
  }
  const panel = q("#st-panel");
  const yes = q("#st-yes");
  const yo = offsetIn(yes, panel);
  const tgt = { x: yo.x + yes.offsetWidth * 0.56, y: yo.y + yes.offsetHeight * 0.58 };

  // ---- v2: no lead-in. Everything visible at frame 0, typing already underway.
  tl.set("#st-ph", { opacity: 0 }, 0);
  const chars = document.querySelectorAll("#st-ctext .ch");
  chars.forEach((c, i) => tl.set(c, { display: "inline" }, TYPE[i]));
  tl.set("#st-sendon", { opacity: 1 }, 0);
  tl.set("#st-caret", { opacity: 0 }, TYPE[TYPE.length - 1] + 0.12);

  // ---- send
  tl.to("#st-send", { scale: 0.88, duration: 0.06, ease: "power2.out" }, T_SEND - 0.06);
  tl.to("#st-send", { scale: 1, duration: 0.14, ease: "power2.out" }, T_SEND);
  tl.set(chars, { display: "none" }, T_SEND);
  tl.set("#st-caret", { opacity: 1 }, T_SEND);
  tl.set("#st-ph", { opacity: 1 }, T_SEND + 0.05);
  tl.to("#st-sendon", { opacity: 0, duration: 0.15 }, T_SEND);
  tl.fromTo("#st-ububble", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.28, ease: "power3.out" }, T_SEND + 0.01);

  // ---- assistant typing indicator (short)
  const tDots = T_SEND + 0.22;
  tl.fromTo("#st-dots", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.15, ease: "power2.out" }, tDots);
  ["#st-d1", "#st-d2", "#st-d3"].forEach((d, i) => {
    tl.fromTo(d, { y: 0, opacity: 0.45 }, { y: -6, opacity: 1, duration: 0.1, ease: "sine.inOut", yoyo: true, repeat: 3 }, tDots + 0.03 + i * 0.06);
  });
  const tReply = tDots + 0.42;
  tl.to("#st-dots", { opacity: 0, duration: 0.08 }, tReply - 0.04);
  tl.fromTo("#st-amsg", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: "power3.out" }, tReply);
  tl.fromTo("#st-card", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, tReply + 0.08);

  // ---- cursor in, hover, press
  const tCur = tReply + 0.2;
  const tPress = tCur + 0.5;
  tl.fromTo("#st-cursor", { x: tgt.x + 220, y: tgt.y + 260, opacity: 0 },
    { x: tgt.x, y: tgt.y, opacity: 1, duration: 0.48, ease: "power3.out" }, tCur);
  tl.to("#st-yes", { backgroundColor: "${C.plumDark}", duration: 0.12 }, tCur + 0.36);
  tl.to("#st-cursor", { scale: 0.88, duration: 0.05, ease: "power2.out", transformOrigin: "0 0" }, tPress);
  tl.to("#st-cursor", { scale: 1, duration: 0.12, ease: "power2.out", transformOrigin: "0 0" }, tPress + 0.06);
  tl.to("#st-yes", { scale: 0.96, duration: 0.05, ease: "power2.out" }, tPress);
  tl.to("#st-yes", { scale: 1, duration: 0.14, ease: "power2.out" }, tPress + 0.06);
  const rx = yes.offsetWidth * 0.56 - 20, ry = yes.offsetHeight * 0.58 - 20;
  tl.fromTo("#st-ripple", { x: rx, y: ry, scale: 0.3, opacity: 0.5 }, { x: rx, y: ry, scale: 9, opacity: 0, duration: 0.4, ease: "power2.out" }, tPress + 0.01);

  // ---- booked state
  const tBook = tPress + 0.14;
  tl.to("#st-btnrow", { opacity: 0, y: -4, duration: 0.1, ease: "power2.in" }, tBook);
  tl.fromTo("#st-booked", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.2, ease: "power3.out" }, tBook + 0.08);
  tl.to("#st-ckc", { strokeDashoffset: 0, duration: 0.28, ease: "power2.inOut" }, tBook + 0.08);
  tl.to("#st-ckp", { strokeDashoffset: 0, duration: 0.2, ease: "power2.out" }, tBook + 0.26);
  tl.to("#st-card", { borderColor: "#C9B3C1", duration: 0.25 }, tBook + 0.08);
  tl.to("#st-cursor", { opacity: 0, x: tgt.x + 150, y: tgt.y + 20, duration: 0.25, ease: "power2.in" }, tBook + 0.12);
  tl.fromTo("#st-tool", { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.25, ease: "power3.out" }, tBook + 0.3);

  // ---- layout move: chat to the side, calendar in (snappy)
  const tMove = tBook + 0.75;
  tl.to("#st-chatwrap", { x: CHAT_TO.x, y: CHAT_TO.y, scale: CHAT_TO.scale, duration: 0.6, ease: "power3.inOut" }, tMove);
  tl.fromTo("#st-cal", { x: CAL_FROM.x, y: CAL_FROM.y }, { x: 0, y: 0, duration: 0.6, ease: "expo.out" }, tMove + 0.12);
  tl.fromTo("#st-cal", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" }, tMove + 0.12);

  // ---- booking lands
  const tLand = tMove + 0.6;
  tl.fromTo("#st-new", { opacity: 0, y: -30, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: "power3.out" }, tLand);
  tl.fromTo("#st-ring", { opacity: 0.7, scale: 1 }, { opacity: 0, scale: 1.12, duration: 0.55, ease: "power2.out" }, tLand + 0.3);
  tl.fromTo("#st-toast", { opacity: 0, xPercent: -50, y: 18 }, { opacity: 1, xPercent: -50, y: 0, duration: 0.3, ease: "power3.out" }, tLand + 0.35);

  // keep timeline length = scene length
  tl.to({}, { duration: 0.01 }, ${6.89});
  window.__timelines["story"] = tl;
})();
</script>
</template>`;
  return { html, tSend, typeTimes };
}

// ---------------------------------------------------------- end card scene
function endScene(fmt) {
  const F = FORMATS[fmt];
  const E = F.end;
  return `<template>
<style>
@font-face { font-family: "InterLocal"; src: url("${FONT}"); font-weight: 100 900; font-style: normal; }
#root { position:absolute; inset:0; font-family:"InterLocal", sans-serif; color:${C.ink}; -webkit-font-smoothing:antialiased; }
#ec-bg { position:absolute; inset:0; background:${C.bg}; opacity:0; }
#ec-box { position:absolute; left:0; right:0; top:50%; transform:translateY(-50%); text-align:center; }
#ec-word { font-size:${E.word}px; font-weight:300; letter-spacing:-0.045em; line-height:1; opacity:0; }
#ec-word span { color:${C.plum}; }
#ec-tag { font-size:${E.tag}px; font-weight:500; letter-spacing:-0.015em; margin-top:${Math.round(E.word * 0.2)}px; opacity:0; color:${C.ink}; }
#ec-rule { width:64px; height:2px; background:${C.line}; margin:${Math.round(E.tag * 0.9)}px auto 0; opacity:0; }
#ec-oss { font-size:${E.small}px; color:${C.muted}; margin-top:${Math.round(E.tag * 0.75)}px; opacity:0; font-weight:500; }
#ec-gh { font-size:${E.small}px; color:${C.plum}; margin-top:14px; opacity:0; font-weight:500; }
</style>
<div id="root" data-composition-id="endcard" data-width="${F.W}" data-height="${F.H}">
  <div id="ec-bg"></div>
  <div id="ec-box">
    <div id="ec-word">cresavo<span>.</span></div>
    <div id="ec-tag">More time. On your terms.</div>
    <div id="ec-rule"></div>
    <div id="ec-oss">Open source · In progress</div>
    <div id="ec-gh">github.com/Cresavo/cresavo</div>
  </div>
</div>
<script>
(function () {
  const tl = gsap.timeline({ paused: true });
  tl.fromTo("#ec-bg", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.inOut" }, 0);
  tl.fromTo("#ec-word", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55, ease: "expo.out" }, 0.15);
  tl.fromTo("#ec-tag", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" }, 0.35);
  tl.fromTo("#ec-rule", { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "power3.out" }, 0.5);
  tl.fromTo("#ec-oss", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.55);
  tl.fromTo("#ec-gh", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.65);
  tl.to({}, { duration: 0.01 }, 2.29);
  window.__timelines["endcard"] = tl;
})();
</script>
</template>`;
}

function indexHtml(fmt, title) {
  const F = FORMATS[fmt];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<script src="assets/gsap.min.js"></script>
<style>body{margin:0;background:${C.bg}}#main{position:relative;width:${F.W}px;height:${F.H}px;overflow:hidden;background:${C.bg}}</style></head>
<body><div data-hf-id="hf-w0k2" id="main" data-composition-id="main" data-start="0" data-duration="8.6" data-width="${F.W}" data-height="${F.H}" data-fps="30">
<div id="story" data-hf-id="hf-story-host" data-composition-id="story" data-composition-src="compositions/story.html" data-start="0" data-duration="6.9" data-track-index="1" data-track-kind="graphics" data-width="${F.W}" data-height="${F.H}" style="z-index:1"></div>
<div id="endcard" data-hf-id="hf-endcard-host" data-composition-id="endcard" data-composition-src="compositions/endcard.html" data-start="6.3" data-duration="2.3" data-track-index="2" data-track-kind="graphics" data-width="${F.W}" data-height="${F.H}" style="z-index:2"></div>
</div>
<script>window.__timelines = window.__timelines || {}; window.__timelines["main"] = gsap.timeline({paused:true});</script></body></html>
`;
}

const out = path.resolve(HERE, "../work-v2");
for (const fmt of Object.keys(FORMATS)) {
  FONT = FONTS[fmt];
  const dir = path.join(out, fmt);
  fs.mkdirSync(path.join(dir, "compositions"), { recursive: true });
  const title = `Cresavo – Book through your AI assistant (${fmt === "16x9" ? "16:9" : "9:16"})`;
  fs.writeFileSync(path.join(dir, "index.html"), indexHtml(fmt, title));
  const s = storyScene(fmt);
  fs.writeFileSync(path.join(dir, "compositions/story.html"), stampIds(s.html, "st"));
  fs.writeFileSync(path.join(dir, "compositions/endcard.html"), stampIds(endScene(fmt), "ec"));
  console.log(fmt, "send at", s.tSend, "type", s.typeTimes[0], "->", s.typeTimes.at(-1));
}
