import { mountMission } from "./mission.js?v=3";
import * as THREE from "three";
import { OrbitControls } from "../assets/vendor/three/OrbitControls.js";
import { EffectComposer } from "../assets/vendor/three/postprocessing/EffectComposer.js";
import { RenderPass } from "../assets/vendor/three/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "../assets/vendor/three/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "../assets/vendor/three/postprocessing/OutputPass.js";
import { Reflector } from "../assets/vendor/three/objects/Reflector.js";

const $ = id => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const setLoad = p => { $("loadbar").style.width = Math.round(p * 100) + "%"; };
const GO = "#86efb3";
const now = () => performance.now();
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 60) : ms));

/* ================= room layout ================= */
// three matching modules, edge to edge, tops aligned, the side ones angled in
const WALL = { z: -4.4, top: 2.75, mod: 1.78, tilt: 0.38 };
const SCREENS = {
  owner:  { side: -1, w: 2.0, h: 1.2 },
  build:  { side: 0,  w: 3.0, h: 1.7, cw: 1536 },
  proofs: { side: 1,  w: 2.0, h: 1.2, cw: 1536 }
};
for (const k in SCREENS) { const s = SCREENS[k], half = SCREENS.build.w / 2 + .06, mw = s.w / 2 + .06;
  s.y = WALL.top - .04 - s.h / 2; s.cw = s.cw || 1024; s.ch = Math.round(s.cw * s.h / s.w);
  if (!s.side) { s.x = 0; s.z = WALL.z; s.a = 0; } else { s.x = s.side * (half + mw * Math.cos(WALL.tilt)); s.z = WALL.z + mw * Math.sin(WALL.tilt); s.a = s.side * WALL.tilt; } }
const screenFocus = k => { const s = SCREENS[k]; const nx = -Math.sin(s.a), nz = Math.cos(s.a), d = s.w * 1.05 + 0.6; return [[s.x + nx * d, 1.7, s.z + nz * d], [s.x, s.y - 0.05, s.z]]; };
const screenMarker = (k, dx = 0) => { const s = SCREENS[k], c = Math.cos(s.a), sn = Math.sin(s.a); return [s.x + dx * c - sn * .25, WALL.top + .06, s.z + dx * sn + c * .25]; };
const RACK = { x: 5.1, z: 0.1 }, PRINTER = { x: -5.0, z: 0.3 }, BUTTON = { x: 0, y: .86, z: -.52 };
const CITY = { x: -5.97, y: 1.75, z: -1.0, w: 6.6, h: 2.1 };

/* ================= content ================= */
const HOT = {
  mission: { label: "Launch night mission", panel: "p-mission", noObj: true },
  owner:    { label: "About me",           sub: "Who I am and my results",                  panel: "p-about",  focus: screenFocus("owner"),  marker: screenMarker("owner") },
  build:    { label: "Try my work",        sub: "Pick a customer and see the email change", panel: "p-work", focus: screenFocus("build"), marker: screenMarker("build", -.95) },
  proofs:   { label: "How I work",         sub: "How I plan, build and check a campaign",   panel: "p-how",    focus: screenFocus("proofs"), marker: screenMarker("proofs") },
  stack:    { label: "Skills & tools",     sub: "The tools I use and how I use AI",         panel: "p-skills", focus: [[3.2, 1.55, 1.1], [RACK.x, 1.15, RACK.z]], marker: [RACK.x - .1, 2.35, RACK.z] },
  resume:   { label: "My career & résumé", sub: "Every job, with numbers, and my CV",       panel: "p-career", focus: [[-3.3, 1.45, 1.3], [PRINTER.x, .9, PRINTER.z]], marker: [PRINTER.x + .05, 1.35, PRINTER.z] },
  send:     { label: "Launch mission",  sub: "Three decisions. One ready-to-send campaign.",       panel: "p-send",   focus: [[0, 1.5, .75], [0, .82, -.7]], marker: [BUTTON.x, BUTTON.y + .2, BUTTON.z] }
};
const CHECKS = ["owner", "build", "proofs", "stack", "resume"];
const OPTIONAL = [];
const ALL = [...CHECKS, "send"];
const IN3D = ALL;

// Fictional mission status, not real deliveries or campaign metrics.
const FEED = [
  ["AUDIENCE APPROVED", "<b>Ana is eligible.</b> Booked, opted in, and no extras purchased."],
  ["PERSONALIZATION CHECKED", "<b>$75 credit shown.</b> Card offer hidden: Ana already has the card."],
  ["SIMULATED LAUNCH", "<b>Ready and delivered.</b> Greeting, offer and booking link checked."]
];

/* ================= sound (synthesised, off until asked) ================= */
const SND = { on: false, ctx: null, master: null, hum: [] };
try { SND.on = localStorage.getItem("ln-sound") === "1"; } catch {}
function sndInit(){
  if (SND.ctx) return true; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  SND.ctx = new AC(); SND.master = SND.ctx.createGain(); SND.master.gain.value = .55; SND.master.connect(SND.ctx.destination); return true;
}
function tone(f, d = .12, type = "sine", g = .15, when = 0, slide){
  if (!SND.on || !SND.ctx) return; const t = SND.ctx.currentTime + when, o = SND.ctx.createOscillator(), a = SND.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .01); a.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(a); a.connect(SND.master); o.start(t); o.stop(t + d + .05);
}
function noise(d = .8, f0 = 300, f1 = 3000, g = .12, when = 0){
  if (!SND.on || !SND.ctx) return; const c = SND.ctx, t = c.currentTime + when, len = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf; const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + d);
  const a = c.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + d * .4); a.gain.linearRampToValueAtTime(0, t + d);
  src.connect(bp); bp.connect(a); a.connect(SND.master); src.start(t); src.stop(t + d + .05);
}
function humStart(){ if (!SND.on || !SND.ctx || SND.hum.length) return; [55, 55.6, 110.3].forEach((f, i) => { const o = SND.ctx.createOscillator(), a = SND.ctx.createGain(); o.frequency.value = f; a.gain.value = i < 2 ? .022 : .006; o.connect(a); a.connect(SND.master); o.start(); SND.hum.push(o); }); }
function humStop(){ SND.hum.forEach(o => { try { o.stop(); } catch {} }); SND.hum = []; }
const sfx = {
  click: () => tone(2200, .025, "square", .03),
  sel: () => { tone(620, .06, "triangle", .09); tone(930, .08, "triangle", .06, .05); },
  ok: () => { tone(880, .12, "sine", .13); tone(1320, .22, "sine", .11, .09); },
  big: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .35, "sine", .1, i * .08)),
  wrong: () => tone(140, .14, "square", .05),
  whoosh: () => noise(1.2, 220, 4200, .16),
  press: () => { tone(110, .3, "sine", .35, 0, 38); noise(.25, 900, 180, .12); },
  beep: () => tone(1000, .06, "square", .04),
  spark: () => tone(1300 + Math.random() * 1500, .07, "sine", .025)
};
function setSound(on){
  SND.on = on; try { localStorage.setItem("ln-sound", on ? "1" : "0"); } catch {}
  if (on && sndInit()) { SND.ctx.resume?.(); humStart(); sfx.sel(); } else humStop();
  $("soundChip").textContent = on ? "♪ Sound on" : "♪ Sound off"; $("soundChip").setAttribute("aria-pressed", String(on));
}
$("soundChip").addEventListener("click", () => setSound(!SND.on));
$("soundChip").textContent = SND.on ? "♪ Sound on" : "♪ Sound off";

/* ================= state + HUD ================= */
const done = new Set();
let current = null, mode = null, sent = false, sending = false;
let missionCount = 0;
const allChecked = () => missionCount === 3;
const mission = mountMission($("p-mission"), {
  onProgress(count) {
    missionCount = count; drawScreen("build");
    $("sendItem").textContent = count === 3 ? "Launch ready · 3/3" : `Resume mission · ${count}/3`;
    setLamps();
  },
  onSound(ok) { if (ok) sfx.ok(); else sfx.sel(); },
  onLaunch() { clearCurrent(); launch(); }
});
$("sendItem").addEventListener("click", () => openPanel(sent ? "send" : "mission"));

const listEl = $("objList");
listEl.innerHTML = CHECKS.map(id => `<li><button data-go="${id}">${HOT[id].label}</button></li>`).join("") + '<li><a class="browse-classic" href="../">Classic site</a></li>';
$("obj").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
const objH = $("objH");
function setObjMin(min){ $("obj").classList.toggle("min", min); objH.setAttribute("aria-expanded", String(!min)); }
objH.addEventListener("click", () => setObjMin(!$("obj").classList.contains("min")));
objH.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); objH.click(); } });
setObjMin(innerWidth < 640);

function toast(big, small, ok){ $("toastB").textContent = big; $("toastS").textContent = small; const t = $("toast"); t.classList.toggle("ok", !!ok); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600); }

function completeCheck(id){
  if (!CHECKS.includes(id) || done.has(id)) return;
  done.add(id); markVisited(id);
}

/* ================= text panels (and the no-WebGL path) ================= */
$("copyMail").addEventListener("click", async () => { try { await navigator.clipboard.writeText("gabr.oliveira@icloud.com"); $("copied").textContent = "Copied."; } catch { $("copied").textContent = "Copy the address on the left."; } });
function setSendCopy(){
  $("sendEyebrow").textContent = sent ? "MISSION COMPLETE · SIMULATED LAUNCH" : "CRM & MARKETING OPERATIONS";
  $("sendBig").innerHTML = sent ? "Ready. Checked. Launched.<br><span>Now, the real impact.</span>" : "Strategy to send.<br><span>I connect the pieces.</span>";
  $("sendStats").hidden = !sent;
  $("sendStory").textContent = sent ? "You chose an eligible audience, made the message relevant, and fixed the proof. That’s a small part of how I connect strategy, development and QA. Here’s the work behind the mission." : "I bring strategy, hands-on CRM development and reliable operations together. Over eight years across tech, e-commerce, luxury resale and travel, working with teams in Brazil and the US.";
}
function setBackgroundInert(value) {
  ["hudL", "hudR", "hint", "labels", "c"].forEach(id => $(id).inert = value);
}

function pushHash(id){ if (location.hash !== "#" + id) history[current || history.state?.panel ? "replaceState" : "pushState"]({ panel: id }, "", "#" + id); }
function hideAll(){ setBackgroundInert(false); $("ov").classList.remove("on"); document.querySelectorAll(".panel").forEach(p => p.classList.remove("on")); $("hudL").style.visibility = ""; $("hint").style.visibility = ""; }
function openPanel(id){
  if (sending || !HOT[id]) return;
  $("toast").classList.remove("on"); pushHash(id); hideAll(); current = id; mode = "panel";
  const h = HOT[id]; document.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === h.panel));
  $("ov").classList.add("on"); $("ovTitle").textContent = h.label; setBackgroundInert(true);
  if (id === "send") setSendCopy();
  if (CHECKS.includes(id)) completeCheck(id);
  const nx = document.querySelector(`#${h.panel} [data-next]`);
  if (nx && id !== "mission") nx.innerHTML = '<button class="btn" data-close>Back to room</button><button class="btn solid" data-nextgo="mission">Try the launch mission</button>';
  const panel = $(h.panel); panel.scrollTop = 0;
  if (id === "mission") { if (sent) return openPanel("send"); mission.open(); }
  else { const title = panel.querySelector("h3"); if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); } }

}
function requestClose(){ if (!current) return; closeAll(); history.replaceState(null, "", location.pathname + location.search); }
function closeAll(){
  if (!current) return; const was = current; current = null; mode = null; hideAll();
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (!sending) flyHome();
  const b = $("obj").querySelector(`[data-go="${was}"]`); (b?.getClientRects().length ? b : $("sendItem")).focus({ preventScroll: true });
}
addEventListener("popstate", e => { const id = e.state?.panel || location.hash.slice(1); if (HOT[id]) { if (current !== id) openDirect(id); } else closeAll(); });
$("ov").addEventListener("click", e => { const n = e.target.closest("[data-nextgo]"); if (n) return go(n.dataset.nextgo); if (e.target.closest("[data-close]") || e.target === $("ov")) requestClose(); });
$("overview").addEventListener("click", () => { if (current) requestClose(); else flyHome(); });
$("contactChip").addEventListener("click", () => openDirect("send"));
addEventListener("keydown", e => {
  if (e.key === "Escape") { e.preventDefault(); requestClose(); }
  if (e.key === "Tab" && $("ov").classList.contains("on")) {
    const panel = document.querySelector(".panel.on");
    const items = [...panel.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter(el => el.getClientRects().length);
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !items.includes(document.activeElement))) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) { e.preventDefault(); first?.focus(); }
  }
});

/* the clock: it's Tuesday 14:08 and the send goes out Friday 00:00; it ticks for real until it's scheduled, then fast-forwards */
const WINDOW = 2 * 86400 + 9 * 3600 + 52 * 60; let T0 = now(), scheduled = false, ffLeft = null;
const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
function secondsLeft(){ if (sent) return 0; if (ffLeft != null) return Math.max(0, Math.round(ffLeft)); return Math.max(0, WINDOW - Math.floor((now() - T0) / 1000)); }
// what the wall clock reads with s seconds to go (launch is Friday 00:00)
function clockAt(s){ const t = 5 * 86400 - s; const d = Math.floor(t / 86400), r = ((t % 86400) + 86400) % 86400; return { day: DAYS[d], h: Math.floor(r / 3600), m: Math.floor(r / 60) % 60 }; }
function countdownText(){ const s = secondsLeft(); const p = n => String(n).padStart(2, "0"), d = Math.floor(s / 86400); return `T-${d ? d + "D " : ""}${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; }

/* ---------- canvas drawing ---------- */
const MONO = "ui-monospace, Menlo, Consolas, monospace", SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const photo = new Image(); photo.src = "../assets/img/gabrielly-balao.jpg";
const TITLES = { owner: "ABOUT ME", build: "LAUNCH NIGHT", proofs: "HOW I WORK" };
const CAPTION = { owner: ["STOP 1 · ABOUT ME", "WHO I AM"], proofs: ["STOP 3 · HOW I WORK", "PLAN · BUILD · CHECK"] };
function frame(g, w, h, title, status, statusCol){
  const k = w / 1024;
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#2d2d2d"; g.lineWidth = 3 * k; g.strokeRect(8 * k, 8 * k, w - 16 * k, h - 16 * k);
  g.fillStyle = "#141414"; g.fillRect(8 * k, 8 * k, w - 16 * k, 60 * k);
  g.font = `${26 * k}px ${MONO}`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#a1a1a1"; g.fillText(title, 30 * k, 38 * k);
  g.textAlign = "right"; g.fillStyle = statusCol || "#6f6f6f"; g.fillText(status, w - 30 * k, 38 * k); g.textAlign = "left"; g.textBaseline = "alphabetic";
}
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const DRAW = {
  owner(g, w, h){ const ck = done.has("owner"); frame(g, w, h, TITLES.owner, ck ? "✓ SEEN" : "WHO I AM", ck ? GO : null);
    if (photo.complete && photo.naturalWidth) { const s = Math.min(photo.naturalWidth, photo.naturalHeight * .9); g.drawImage(photo, (photo.naturalWidth - s) / 2, photo.naturalHeight * .08, s, s, 40, 104, 250, 250); } else { g.fillStyle = "#1a1a1a"; g.fillRect(40, 104, 250, 250); }
    g.strokeStyle = "#2d2d2d"; g.strokeRect(40, 104, 250, 250);
    g.fillStyle = "#6f6f6f"; g.font = `24px ${MONO}`; g.fillText("HI, I'M", 330, 130);
    g.fillStyle = "#ededed"; g.font = `500 60px ${SANS}`; g.fillText("Gabrielly", 326, 196); g.fillText("Balão", 326, 258);
    g.fillStyle = "#a1a1a1"; g.font = `28px ${SANS}`; g.fillText("CRM & Marketing Operations", 330, 314);
    g.font = `24px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText("8+ YEARS · MARKETING AND CRM OPERATIONS", 40, 420); g.fillText("CURITIBA, BRAZIL · REMOTE", 40, 460); },

  build(g, w, h){
    frame(g, w, h, "LAUNCH NIGHT", sent ? "✓ MISSION COMPLETE" : "PLAY THE MISSION", sent ? GO : null);
    const x = 72; g.fillStyle = "#ededed"; g.font = `500 84px ${SANS}`;
    g.fillText("The right message.", x, 210); g.fillText("Ready for launch.", x, 310);
    g.fillStyle = "#a9bbb0"; g.font = `32px ${SANS}`; g.fillText("Three decisions. A look inside my work.", x, 395);
    ["Choose the audience", "Make it personal", "Check before launch"].forEach((label, i) => {
      const y = 470 + i * 90, ok = i < missionCount;
      g.fillStyle = ok ? "#203e2d" : "#18241d"; g.fillRect(x, y, w - 144, 72);
      g.fillStyle = ok ? GO : "#b7c5bd"; g.font = `32px ${SANS}`; g.fillText(`${ok ? "✓" : "0" + (i + 1)}   ${label}`, x + 26, y + 48);
    });
  },

  proofs(g, w, h){
    frame(g, w, h, "HOW I WORK", "STRATEGY TO SEND");
    const lines = [["Understand", "Customer data and business goals"], ["Build", "Segments, journeys and email logic"], ["Check", "Proof every version before launch"]];
    lines.forEach(([title, detail], i) => { const y = 190 + i * 210;
      g.fillStyle = "#86efb3"; g.font = `500 60px ${SANS}`; g.fillText(title, 65, y);
      g.fillStyle = "#b5c4bb"; g.font = `34px ${SANS}`; g.fillText(detail, 65, y + 65);
    });
  }
};
function drawFastForward(g, w, h, c){
  const k = w / 1024, p = n => String(n).padStart(2, "0");
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = GO; g.lineWidth = 4 * k; g.strokeRect(8 * k, 8 * k, w - 16 * k, h - 16 * k);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = GO; g.font = `${28 * k}px ${MONO}`; g.fillText("✓ SCHEDULED · GOES OUT FRI 00:00", w / 2, 100 * k);
  g.fillStyle = "#a1a1a1"; g.font = `${44 * k}px ${MONO}`; g.fillText(c.day, w / 2, h / 2 - 90 * k);
  g.fillStyle = "#ededed"; g.font = `500 ${170 * k}px ${SANS}`; g.fillText(`${p(c.h)}:${p(c.m)}`, w / 2, h / 2 + 40 * k);
  g.fillStyle = "#6f6f6f"; g.font = `${24 * k}px ${MONO}`; g.fillText("FAST-FORWARD ▶▶", w / 2, h - 80 * k);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
}
function drawSendScreen(g, w, h, phase, p){
  const k = w / 1024;
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = GO; g.lineWidth = 4 * k; g.strokeRect(8 * k, 8 * k, w - 16 * k, h - 16 * k);
  g.textAlign = "center"; g.textBaseline = "middle";
  if (phase === "count") { g.fillStyle = "#ededed"; g.font = `500 ${300 * k}px ${SANS}`; g.fillText(String(p), w / 2, h / 2 + 10 * k); g.fillStyle = "#6f6f6f"; g.font = `${30 * k}px ${MONO}`; g.fillText("SENDING IN", w / 2, 90 * k); }
  else { g.fillStyle = GO; g.font = `${30 * k}px ${MONO}`; g.fillText(phase === "done" ? "✓ SIMULATED LAUNCH COMPLETE" : "SENDING…", w / 2, 110 * k);
    g.fillStyle = "#ededed"; g.font = `500 ${140 * k}px ${SANS}`; g.fillText(`${Math.round(p * 100)}%`, w / 2, h / 2);
    g.fillStyle = "#1f1f1f"; g.fillRect(120 * k, h - 150 * k, w - 240 * k, 18 * k); g.fillStyle = GO; g.fillRect(120 * k, h - 150 * k, (w - 240 * k) * p, 18 * k);
    g.fillStyle = "#6f6f6f"; g.font = `${24 * k}px ${MONO}`; g.fillText("AUDIENCE · PERSONALIZATION · QA", w / 2, h - 90 * k); }
  g.textAlign = "left"; g.textBaseline = "alphabetic";
}

/* ================= 3D ================= */
let renderer, scene, camera, controls, gl = new URLSearchParams(location.search).get("view") !== "2d";
const pickables = [], markers = {}, hotMeshes = {}, screenTex = {}, screenMesh = {}, animUntil = {}, roomLights = [];
let lamps = [], buttonCap, buttonCover, tickerTex, rackLeds, cityTex, fx = [], composer, bloom;
const captionTex = {}; let dayMat;
// daylight between about 7:00 and 18:00, with soft dawn and dusk
const daylight = hr => Math.max(0, Math.min(1, Math.min((hr - 6) / 1.5, (19 - hr) / 1.5)));
const glow = (hex, k) => new THREE.Color(hex).multiplyScalar(k);   // values above 1 feed the bloom
const portrait = () => innerWidth / innerHeight < 0.8;
const fovFor = () => portrait() ? 78 : innerWidth < 700 ? 64 : 52;
const HOME = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
function setHome(){ if (portrait()) { HOME.pos.set(0, 2.3, 4.6); HOME.target.set(0, 1.35, -2.4); } else { HOME.pos.set(0, 1.75, 3.0); HOME.target.set(0, 1.55, -2.6); } }
setHome();
try { if (gl) renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true, powerPreference: "high-performance" }); } catch (err) { gl = false; }
if (!gl || !renderer.getContext()) { gl = false; $("nogl").classList.add("on"); }

function canvasTex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); if (draw) draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g, draw }; return t; }
function redraw(t, draw){ const { c, g } = t.userData; g.clearRect(0, 0, c.width, c.height); (draw || t.userData.draw)(g, c.width, c.height); t.needsUpdate = true; }
const drawScreen = id => { if (gl && screenTex[id]) redraw(screenTex[id], (g, w, h) => DRAW[id](g, w, h)); };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const M = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: .6, metalness: 0 }, o));
function add(geo, mat, x, y, z, parent, opts = {}){ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast !== false; m.receiveShadow = true; if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz; (parent || scene).add(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const C = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);
function hotGroup(id){ const g = new THREE.Group(); g.userData.hot = id; scene.add(g); hotMeshes[id] = g; return g; }
function light(l, x, y, z){ l.position.set(x, y, z); scene.add(l); roomLights.push({ l, base: l.intensity }); return l; }

async function build(){
  setLoad(.15);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene(); scene.background = new THREE.Color("#060606"); scene.fog = new THREE.Fog("#060606", 9, 24);
  camera = new THREE.PerspectiveCamera(fovFor(), innerWidth / innerHeight, .05, 60);
  composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .18, .3, 1.15); composer.addPass(bloom); composer.addPass(new OutputPass());

  /* room */
  const Wd = 12, D = 10, H = 3.4;
  const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#101010"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1b1b1b"; g.lineWidth = 2; for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(6, 5);
  if (innerWidth >= 700) { const mirror = new Reflector(new THREE.PlaneGeometry(Wd, D), { textureWidth: Math.round(innerWidth * .5), textureHeight: Math.round(innerHeight * .5), color: 0x5a5a5a }); mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -.002, -.5); scene.add(mirror); }
  add(new THREE.PlaneGeometry(Wd, D), M({ map: floorTex, roughness: .5, metalness: .1, transparent: innerWidth >= 700, opacity: .8 }), 0, 0, -.5, null, { rx: -Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(Wd, D), M({ color: "#0d0d0d", roughness: 1 }), 0, H, -.5, null, { rx: Math.PI / 2, cast: false });
  const wall = M({ color: "#1a1a1a", roughness: .9 });
  add(new THREE.PlaneGeometry(Wd, H), wall, 0, H / 2, -5.5, null, { cast: false });
  add(new THREE.PlaneGeometry(D, H), wall, Wd / 2, H / 2, -.5, null, { ry: -Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(Wd, H), wall, 0, H / 2, 4.5, null, { ry: Math.PI, cast: false });
  // left wall, built around a long window onto the city (world z runs -5.5 to 4.5 along it)
  const wy0 = CITY.y - CITY.h / 2, wy1 = CITY.y + CITY.h / 2, wz0 = CITY.z - CITY.w / 2, wz1 = CITY.z + CITY.w / 2;
  add(new THREE.PlaneGeometry(D, wy0), wall, -Wd / 2, wy0 / 2, -.5, null, { ry: Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(D, H - wy1), wall, -Wd / 2, (H + wy1) / 2, -.5, null, { ry: Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(wz0 + 5.5, wy1 - wy0), wall, -Wd / 2, CITY.y, (wz0 - 5.5) / 2, null, { ry: Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(4.5 - wz1, wy1 - wy0), wall, -Wd / 2, CITY.y, (wz1 + 4.5) / 2, null, { ry: Math.PI / 2, cast: false });
  for (let i = -1; i <= 1; i++) add(B(.05, .02, 5), new THREE.MeshBasicMaterial({ color: glow("#ffffff", .9), toneMapped: false }), i * 2.2, H - .01, -1.5, null, { cast: false });
  [-1, 1].forEach(sd => add(B(.02, .01, 8.5), new THREE.MeshBasicMaterial({ color: glow("#6fa38c", .45), toneMapped: false }), sd * 5.9, .005, -.6, null, { cast: false }));
  setLoad(.3);

  /* the video wall: three modules on bases, a green strip under each, the countdown on top */
  const bezel = M({ color: "#0a0a0a", roughness: .4, metalness: .3 }), frameMat = M({ color: "#0c0c0c", roughness: .35, metalness: .4 }), baseMat = M({ color: "#101010", roughness: .6, metalness: .2 });
  const strip = new THREE.MeshBasicMaterial({ color: glow("#6fa38c", .65), toneMapped: false });
  const bottom = WALL.top - WALL.mod;
  for (const id in SCREENS) {
    const s = SCREENS[id], g = hotGroup(id), fw = s.w + .12; g.position.set(s.x, s.y, s.z); g.rotation.y = -s.a;
    add(B(fw, WALL.mod + .04, .1), frameMat, 0, WALL.top - WALL.mod / 2 - s.y, 0, g);
    add(B(fw, bottom, .1), baseMat, 0, bottom / 2 - s.y, -.01, g);
    add(B(fw, .014, .014), strip, 0, bottom - s.y + .004, .058, g, { cast: false });
    add(B(fw, .006, .01), new THREE.MeshBasicMaterial({ color: glow("#ffffff", .6), toneMapped: false }), 0, WALL.top + .02 - s.y, .052, g, { cast: false });
    screenTex[id] = canvasTex(s.cw, s.ch, (gg, w, h) => DRAW[id](gg, w, h));
    screenMesh[id] = add(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: screenTex[id], toneMapped: false }), 0, 0, .052, g, { cast: false });
    if (CAPTION[id]) { const chH = .44; captionTex[id] = canvasTex(1024, Math.round(1024 * chH / s.w), (gg, w, h) => drawCaption(gg, w, h, id));
      add(new THREE.PlaneGeometry(s.w, chH), new THREE.MeshBasicMaterial({ map: captionTex[id], toneMapped: false }), 0, -s.h / 2 - .04 - chH / 2, .052, g, { cast: false }); }
    light(new THREE.PointLight("#dfe7ef", id === "build" ? 1.6 : 1.1, 3.8, 1.8), s.x - Math.sin(s.a) * .7, s.y - .2, s.z + Math.cos(s.a) * .7);
  }
  photo.onload = () => drawScreen("owner");
  tickerTex = canvasTex(1024, 80, drawTicker);
  add(B(SCREENS.build.w + .12, .28, .1), frameMat, 0, WALL.top + .17, WALL.z);
  add(new THREE.PlaneGeometry(SCREENS.build.w, .24), new THREE.MeshBasicMaterial({ map: tickerTex, toneMapped: false }), 0, WALL.top + .17, WALL.z + .052, null, { cast: false });
  setLoad(.5);

  /* console */
  const deskMat = M({ color: "#262626", roughness: .45, metalness: .2 }), top = M({ color: "#2e2e2e", roughness: .3, metalness: .1 });
  add(B(3.8, .06, 1.0), top, 0, .78, -.9); add(B(3.8, .72, .06), deskMat, 0, .39, -1.37);
  add(B(3.7, .012, .012), new THREE.MeshBasicMaterial({ color: glow(GO, .9), toneMapped: false }), 0, .748, -.41, null, { cast: false }); [-1.85, 1.85].forEach(x => add(B(.06, .75, .95), deskMat, x, .375, -.9));
  add(B(.56, .02, .18), M({ color: "#2a2a2a", roughness: .5 }), .55, .82, -.72, null, { ry: -.05 });
  add(C(.045, .04, .1, 20), M({ color: "#ededed", roughness: .4 }), -.75, .86, -.7);
  const note = (txt, x, z, r) => add(B(.14, .003, .14), M({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#e8e8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `16px ${MONO}`; txt.split("|").forEach((t, i) => g.fillText(t, 10, 34 + i * 24)); }), roughness: .9 }), x, .813, z, null, { ry: r, cast: false });
  note("defaults|set?", -1.35, -.62, .2); note("proof|every|segment", 1.42, -.6, -.15);
  lamps = [0, 1, 2].map((id, i) => { const m = M({ color: "#2a2a2a", emissive: "#000000", roughness: .3 }); add(C(.026, .026, .02, 16), m, (i - 1) * .2, .82, -.5, null, { cast: false }); return m; });
  const sg = hotGroup("send");
  add(B(.32, .05, .26), M({ color: "#2a2a2a", roughness: .4, metalness: .3 }), BUTTON.x, .835, BUTTON.z, sg);
  buttonCap = M({ color: "#3a3a3a", emissive: "#000000", roughness: .35 }); add(C(.085, .095, .05, 32), buttonCap, BUTTON.x, .885, BUTTON.z, sg);
  const hinge = new THREE.Group(); hinge.position.set(BUTTON.x, .86, BUTTON.z - .13); sg.add(hinge); buttonCover = hinge;
  add(B(.3, .1, .26), new THREE.MeshStandardMaterial({ color: "#cfd8d4", transparent: true, opacity: .22, roughness: .05, depthWrite: false }), 0, .05, .13, hinge, { cast: false });
  light(new THREE.PointLight("#ffd9a8", 1.4, 3, 1.8), -1.4, 1.35, -.6);
  const chair = new THREE.Group(); chair.position.set(1.15, 0, .55); chair.rotation.y = -.7; scene.add(chair); const lea = M({ color: "#161616", roughness: .5 });
  add(B(.56, .09, .52), lea, 0, .5, 0, chair); add(B(.56, .6, .08), lea, 0, .86, .26, chair, { rx: .1 }); add(C(.03, .03, .42), bezel, 0, .26, 0, chair);
  for (let i = 0; i < 5; i++) add(B(.04, .03, .3), bezel, Math.sin(i * 1.256) * .13, .05, Math.cos(i * 1.256) * .13, chair, { ry: i * 1.256 });
  setLoad(.65);

  /* rack and printer */
  const rg = hotGroup("stack"); rg.position.set(RACK.x, 0, RACK.z); rg.rotation.y = -Math.PI / 2;
  add(B(.7, 2.1, .8), M({ color: "#151515", roughness: .5, metalness: .4 }), 0, 1.05, 0, rg);
  for (let i = 0; i < 9; i++) add(B(.62, .16, .02), M({ color: "#1f1f1f", roughness: .4, metalness: .5 }), 0, .3 + i * .2, .41, rg);
  rackLeds = new THREE.InstancedMesh(B(.022, .022, .01), new THREE.MeshBasicMaterial({ toneMapped: false }), 54);
  const dm = new THREE.Object3D(); for (let i = 0; i < 54; i++) { dm.position.set(-.24 + (i % 6) * .03, .3 + Math.floor(i / 6) * .2, .425); dm.updateMatrix(); rackLeds.setMatrixAt(i, dm.matrix); rackLeds.setColorAt(i, rnd() > .3 ? glow(GO, 2) : new THREE.Color("#555")); }
  rg.add(rackLeds);
  add(new THREE.PlaneGeometry(.4, .1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#ededed"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = `600 26px ${MONO}`; g.font = `600 22px ${MONO}`; g.fillText("SKILLS & TOOLS", 14, 42); }), toneMapped: false }), 0, 2.0, .415, rg, { cast: false });
  light(new THREE.PointLight("#bfffd8", .9, 2.4, 1.8), RACK.x - .9, 1.3, RACK.z);
  add(B(.9, .05, .6), deskMat, PRINTER.x, .7, PRINTER.z); [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]].forEach(([a, b]) => add(C(.015, .015, .7, 8), bezel, PRINTER.x + a, .35, PRINTER.z + b));
  const pg = hotGroup("resume");
  add(B(.48, .2, .36), M({ color: "#d9d9d6", roughness: .5 }), PRINTER.x, .825, PRINTER.z, pg); add(B(.36, .02, .2), M({ color: "#1a1a1a" }), PRINTER.x, .935, PRINTER.z - .04, pg);
  add(B(.3, .004, .32), M({ color: "#f4f4f2", roughness: .9 }), PRINTER.x + .02, .945, PRINTER.z + .2, pg, { rx: -.35, cast: false });
  light(new THREE.PointLight("#ffe7c4", .9, 2.2, 1.8), PRINTER.x + .8, 1.4, PRINTER.z + .3);

  /* the city at night, through a long window */
  cityTex = canvasTex(2048, 652, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#04060a"); gr.addColorStop(1, "#11161c"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .5})`; g.fillRect(rnd() * w, rnd() * h * .35, 2, 2); }
    const layer = (col, minH, maxH, keep) => { let x = 0; while (x < w) { const bw = 40 + rnd() * 110, bh = minH + rnd() * (maxH - minH); g.fillStyle = col; g.fillRect(x, h - bh, bw, bh);
      if (keep) for (let yy = h - bh + 12; yy < h - 8; yy += 16) for (let xx = x + 7; xx < x + bw - 7; xx += 12) if (rnd() > .25) { const lit = rnd() > .86; g.fillStyle = lit ? "#d9d2c0" : "#15191f"; g.globalAlpha = lit ? .4 + rnd() * .4 : 1; g.fillRect(xx, yy, 5, 8); g.globalAlpha = 1; g.fillStyle = col; }
      x += bw + 3; } };
    layer("#0a0c10", 200, 470, false); layer("#0d1015", 120, 420, true);
  });
  add(new THREE.PlaneGeometry(CITY.w, CITY.h), new THREE.MeshBasicMaterial({ map: cityTex, toneMapped: false, fog: false }), CITY.x, CITY.y, CITY.z, null, { ry: Math.PI / 2, cast: false });
  const dayTex = canvasTex(2048, 652, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7f9fb8"); gr.addColorStop(1, "#c9d6df"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const layer = (col, minH, maxH, win) => { let x = 0; while (x < w) { const bw = 40 + rnd() * 110, bh = minH + rnd() * (maxH - minH); g.fillStyle = col; g.fillRect(x, h - bh, bw, bh);
      if (win) { g.fillStyle = "rgba(220,232,240,.35)"; for (let yy = h - bh + 12; yy < h - 8; yy += 16) for (let xx = x + 7; xx < x + bw - 7; xx += 12) if (rnd() > .4) g.fillRect(xx, yy, 5, 8); }
      x += bw + 3; } };
    layer("#8a9cab", 200, 470, false); layer("#5d6f80", 120, 420, true);
  });
  dayMat = new THREE.MeshBasicMaterial({ map: dayTex, toneMapped: false, fog: false, transparent: true, opacity: 1, depthWrite: false });
  add(new THREE.PlaneGeometry(CITY.w, CITY.h), dayMat, CITY.x + .01, CITY.y, CITY.z, null, { ry: Math.PI / 2, cast: false });
  for (let i = 0; i <= 5; i++) add(B(.06, CITY.h + .06, .05), bezel, CITY.x + .02, CITY.y, wz1 - i * CITY.w / 5);
  add(B(.06, .05, CITY.w), bezel, CITY.x + .02, wy1, CITY.z); add(B(.1, .05, CITY.w), bezel, CITY.x + .03, wy0, CITY.z);
  setLoad(.8);

  /* lights */
  const hemi = new THREE.HemisphereLight("#9fb0bf", "#27352c", 1.65); scene.add(hemi); roomLights.push({ l: hemi, base: 1.65 });
  light(new THREE.PointLight("#cfd8e0", 2.5, 9, 1.4), 0, 2.6, 2.4);
  const key = new THREE.SpotLight("#ffffff", 14, 9, .7, .6, 1.6); key.target.position.set(0, .8, -.9); scene.add(key.target); light(key, 0, 3.3, .2);
  key.castShadow = true; key.shadow.mapSize.set(innerWidth < 700 ? 1024 : 2048, innerWidth < 700 ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02;

  /* markers + pickables */
  for (const id of IN3D) {
    hotMeshes[id].traverse(o => { if (o.isMesh) { o.userData.hot = id; pickables.push(o); } });
    const m = new THREE.Group(); m.position.fromArray(HOT[id].marker); const opt = OPTIONAL.includes(id);
    const onTop = { toneMapped: false, depthTest: false, transparent: true, opacity: opt ? .45 : 1 };
    const col = id === "send" ? new THREE.Color("#555") : glow("#c9dfd2", .7);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(opt ? .03 : .045, 16, 12), new THREE.MeshBasicMaterial({ color: col, ...onTop }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(opt ? .06 : .095, .006, 8, 40), new THREE.MeshBasicMaterial({ color: col, ...onTop })); ring.rotation.x = Math.PI / 2;
    dot.renderOrder = ring.renderOrder = 10; m.add(dot, ring); m.userData = { dot, ring, base: m.position.y, phase: rnd() * 6 }; scene.add(m); markers[id] = m;
    dot.userData.hot = id; pickables.push(dot);
  }

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.rotateSpeed = .5;
  controls.minDistance = 1.2; controls.maxDistance = 6.5; controls.minPolarAngle = .6; controls.maxPolarAngle = 1.62;
  controls.minAzimuthAngle = -1.15; controls.maxAzimuthAngle = 1.05; controls.target.copy(HOME.target); controls.enabled = false;
  camera.position.copy(HOME.pos); camera.lookAt(HOME.target);
  setLoad(1); renderer.setAnimationLoop(animate);
}

function drawCaption(g, w, h, id){
  const ok = done.has(id), [l, r] = CAPTION[id];
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#222"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  g.textBaseline = "middle"; g.font = `30px ${MONO}`; g.fillStyle = "#a1a1a1"; g.fillText(l, 30, h / 2);
  g.textAlign = "right"; g.fillStyle = ok ? GO : "#6f6f6f"; g.fillText(ok ? "✓ SEEN" : r, w - 64, h / 2); g.textAlign = "left";
  g.fillStyle = ok ? GO : "#3a3a3a"; g.beginPath(); g.arc(w - 36, h / 2, 9, 0, 7); g.fill();
}
function drawTicker(g, w, h){
  const left = secondsLeft();
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2d2d2d"; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
  g.textBaseline = "middle"; g.font = `30px ${MONO}`; g.fillStyle = "#6f6f6f";
  g.fillText(sent ? "BLACK FRIDAY · DELIVERED" : scheduled ? "✓ SCHEDULED · FRI 00:00" : "LAUNCH NIGHT · FICTIONAL CAMPAIGN", 28, h / 2);
  g.textAlign = "right"; g.fillStyle = sent || scheduled || allChecked() ? GO : "#ededed";
  g.fillText(sent ? "ON TIME" : countdownText(), w - 28, h / 2); g.textAlign = "left";
}
function setLamps(){
  if (!gl || !buttonCap) return;
  lamps.forEach((lamp, i) => { const on = i < missionCount; lamp.color.set(on ? GO : "#2a2a2a"); lamp.emissive.set(on ? GO : "#000000"); lamp.emissiveIntensity = on ? 1.4 : 0; });
  if (allChecked()) { buttonCap.color.set(GO); buttonCap.emissive.set(GO); buttonCap.emissiveIntensity = 1.6; const m = markers.send; m.userData.dot.material.color.copy(glow(GO, .9)); m.userData.ring.material.color.copy(glow(GO, .9)); }
}
function markVisited(id){ if (captionTex[id]) redraw(captionTex[id]); if (SCREENS[id]) drawScreen(id); const m = markers[id]; if (!m) return; m.userData.dot.material.color.copy(glow(GO, 2)); m.userData.ring.material.color.copy(glow(GO, 2)); m.scale.setScalar(.6); }

/* particle bursts and the stream of messages */
function startSendFx(){
  if (!gl || reduce) return;
  const n = 700, pos = new Float32Array(n * 3), vel = [], ids = Object.keys(SCREENS);
  for (let i = 0; i < n; i++) { const s = SCREENS[ids[i % ids.length]]; pos[i * 3] = s.x + (rnd() - .5) * s.w * .8; pos[i * 3 + 1] = s.y + (rnd() - .5) * s.h * .8; pos[i * 3 + 2] = s.z + .05;
    vel.push(new THREE.Vector3((rnd() - .5) * 1.2 - Math.sin(s.a) * .2, (rnd() - .2) * 1.1, 1.2 + rnd() * 2.6)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: glow(GO, 2.5), size: .03, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  scene.add(pts); fx.push({ pts, vel, start: now(), life: 4.6, kind: "send", delay: new Float32Array(n).map(() => rnd() * 2.4) });
}

/* ================= camera motion ================= */
let fly = null;
function flyTo(pos, target, dur = 1.15){
  return new Promise(res => { if (!gl || !controls) return res(); if (fly) fly.res(); controls.enabled = false;
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...target), start: now(), dur: reduce ? 1 : dur * 1000, res }; });
}
function flyHome(){ return flyTo(HOME.pos.toArray(), HOME.target.toArray(), 1.0).then(() => { if (gl && !current && !sending) controls.enabled = true; }); }
function clearCurrent(){ hideAll(); current = null; mode = null; if (location.hash) history.replaceState(null, "", location.pathname + location.search); }
function go(id){
  if (sending || !HOT[id]) return;
  hideTip(); sfx.click();
  if (id === "send") return openPanel(sent ? "send" : "mission");
  openPanel(id);
  if (gl && HOT[id].focus) flyTo(...HOT[id].focus, .55);
}
function openDirect(id){ if (sending) return; if (id === "send") { hideTip(); openPanel("send"); } else go(id); }

/* ================= the send ================= */
function showFeed(i){ const [k, body] = FEED[i]; const d = document.createElement("div"); d.className = "msg"; d.innerHTML = `<small>${k}</small>${body}`; $("feed").appendChild(d); requestAnimationFrame(() => d.classList.add("on")); sfx.sel(); }
function clearFeed(){ $("feed").querySelectorAll(".msg").forEach(m => m.classList.remove("on")); setTimeout(() => { $("feed").innerHTML = ""; }, 500); }
async function launch(){
  if (sending || sent || !mission.ready()) return;
  sending = true; hideTip(); setObjMin(true); setBackgroundInert(true);
  if (gl && !reduce) {
    await flyTo(...HOT.send.focus, .9);
    buttonCover.userData.open = now(); sfx.beep();
    await wait(650);
    buttonCap.emissiveIntensity = 5; sfx.press(); await wait(180); buttonCap.emissiveIntensity = 1.6;
    scheduled = true; redraw(tickerTex, drawTicker); sfx.ok();
    toast("Scheduled", "Goes out Friday at 00:00. Nothing left to do but wait.", true);
    await flyTo([0, 1.75, 2.2], [0, 1.75, -4.2], 1.2);
    const t = screenTex.build;
    // fast-forward: days spin by on the big screen and the window goes through day and night
    $("toast").classList.remove("on"); sfx.whoosh();
    const startLeft = secondsLeft(), f0 = now(), FF = reduce ? 80 : 1500; let lastHour = -1;
    await new Promise(res => { const step = () => { const k = Math.min(1, (now() - f0) / FF), e = k * k * (3 - 2 * k);
        ffLeft = 3 + (startLeft - 3) * (1 - e); const c = clockAt(ffLeft);
        redraw(t, (g, w, h) => drawFastForward(g, w, h, c)); redraw(tickerTex, drawTicker);
        const dl = daylight(c.h + c.m / 60); if (dayMat) dayMat.opacity = dl;
        roomLights.forEach(r => { if (r.l.isHemisphereLight) r.l.intensity = r.base * (.55 + .45 * dl); });
        if (c.h !== lastHour) { lastHour = c.h; if (c.h % 3 === 0) sfx.click(); }
        if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
    for (const n of [3, 2, 1]) { ffLeft = n; redraw(tickerTex, drawTicker); redraw(t, (g, w, h) => drawSendScreen(g, w, h, "count", n)); sfx.beep(); await wait(350); }
    ffLeft = 0; redraw(tickerTex, drawTicker);
    startSendFx(); sfx.whoosh();
    const t0 = now(), dur = reduce ? 80 : 1400; let shown = 0;
    await new Promise(res => { const step = () => { const k = Math.min(1, (now() - t0) / dur); redraw(t, (g, w, h) => drawSendScreen(g, w, h, k < 1 ? "send" : "done", ease(k)));
      const want = Math.floor(k * (FEED.length + .4)); while (shown < Math.min(want, FEED.length)) showFeed(shown++);
      if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
    sfx.big();
  } else { scheduled = true; for (let i = 0; i < FEED.length; i++) showFeed(i); }
  sent = true; ffLeft = null; roomLights.forEach(r => { if (r.l.isHemisphereLight) r.l.intensity = r.base * .7; }); if (gl) redraw(tickerTex, drawTicker);
  await wait(500); clearFeed();
  if (gl) for (const id in SCREENS) drawScreen(id);
  sending = false; setBackgroundInert(false); $("sendItem").textContent = "Mission complete ✓";
  openPanel("send");
}

/* ================= frame loop ================= */
let lastTick = 0, lastLed = 0;
function animate(t){
  if (!gl || document.hidden) return;
  if (fly) { const k = Math.min(1, (now() - fly.start) / fly.dur), e = ease(k); camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(controls.target); if (k >= 1) { const r = fly.res; fly = null; r(); } }
  else if (controls.enabled) controls.update();
  const s = t / 1000;
  placeLabels();
  for (const id in markers) { const m = markers[id]; m.visible = !current; m.position.y = m.userData.base + (reduce ? 0 : Math.sin(s * 2 + m.userData.phase) * .012); const sc = reduce ? 1 : 1 + Math.sin(s * 3 + m.userData.phase) * .06; m.userData.ring.scale.set(sc, sc, sc); }
  if (!sending) for (const id in animUntil) { if (animUntil[id] > now()) drawScreen(id); else if (animUntil[id]) { animUntil[id] = 0; drawScreen(id); } }
  if (allChecked() && !sent && buttonCap && !reduce && !sending) buttonCap.emissiveIntensity = 1.4 + Math.sin(s * 5) * .9;
  if (buttonCover && buttonCover.userData.open) { const k = Math.min(1, (now() - buttonCover.userData.open) / 600); buttonCover.rotation.x = -1.9 * ease(k); }
  if (tickerTex && t - lastTick > 1000) { lastTick = t; redraw(tickerTex, drawTicker); }
  if (rackLeds && !reduce && t - lastLed > 140) { lastLed = t; const c = new THREE.Color(); for (let k = 0; k < 4; k++) rackLeds.setColorAt(Math.floor(rnd() * 54), rnd() > .35 ? c.copy(glow(GO, 2)) : c.set("#444")); rackLeds.instanceColor.needsUpdate = true; }
  fx = fx.filter(f => { const el = (now() - f.start) / 1000, a = f.pts.geometry.attributes.position;
    if (f.kind === "burst") { for (let i = 0; i < f.vel.length; i++) { a.array[i * 3] += f.vel[i].x * .016; a.array[i * 3 + 1] += f.vel[i].y * .016; a.array[i * 3 + 2] += f.vel[i].z * .016; f.vel[i].y -= .02; } f.pts.material.opacity = Math.max(0, 1 - el / f.life); }
    else { for (let i = 0; i < f.vel.length; i++) { if (el - f.delay[i] <= 0) continue; const v = f.vel[i]; a.array[i * 3] += v.x * .016; a.array[i * 3 + 1] += v.y * .016; a.array[i * 3 + 2] += v.z * .016; }
      f.pts.material.opacity = Math.max(0, 1 - Math.max(0, el - 3.2) / 1.2); }
    a.needsUpdate = true; if (el > f.life) { scene.remove(f.pts); f.pts.geometry.dispose(); return false; } return true; });
  composer.render();
}

/* ================= labels ================= */
const labelsEl = $("labels"); const labelEls = {};
for (const id of IN3D) { const b = document.createElement("button"); b.className = "lbl" + (OPTIONAL.includes(id) ? " opt" : ""); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.innerHTML = `<i></i><span>${id === "build" ? "Play launch night" : HOT[id].label}</span>`; b.addEventListener("click", () => go(id === "build" ? "mission" : id)); labelsEl.appendChild(b); labelEls[id] = b; }
const _v = new THREE.Vector3(), _c = new THREE.Vector3();
function placeLabels(){
  const show = !current && !fly && !sending && labelsEl.dataset.on === "1";
  labelsEl.classList.toggle("on", show); if (!show) return;
  const W = innerWidth, H = innerHeight, objR = $("obj").getBoundingClientRect(), top = 96, right = W - 14, bottom = H - (W < 640 ? 24 : 56); const placed = [];
  for (const id of IN3D) {
    const el = labelEls[id];
    el.classList.toggle("go", id === "send" && allChecked());
    _v.fromArray(HOT[id].marker); _v.y += .12; _c.copy(_v).applyMatrix4(camera.matrixWorldInverse); const behind = _c.z > 0;
    _v.project(camera); let x = (_v.x * .5 + .5) * W, y = (-_v.y * .5 + .5) * H; if (behind) { x = W - x; y = H - y; }
    let edge = behind ? (x < W / 2 ? "l" : "r") : "";
    if (y < top) y = top; if (y > bottom) y = bottom;
    const left = y - 34 < objR.bottom + 8 ? Math.min(W * .45, objR.right + 14) : 14;
    if (x < left) { x = left; edge = "l"; } if (x > right) { x = right; edge = "r"; } if (behind) x = edge === "l" ? left : right;
    if (!edge) { const hw = (el.offsetWidth || 120) / 2; x = Math.max(14 + hw, Math.min(W - 14 - hw, x)); }
    for (const p of placed) if (Math.abs(p.y - y) < 30 && Math.abs(p.x - x) < 150) y = p.y + 30;
    placed.push({ x, y }); el.dataset.edge = edge;
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(${edge === "r" ? "-100%" : edge === "l" ? "0" : "-50%"}, -100%)`;
  }
}

/* ================= picking ================= */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let hover = null, downAt = null;
function setPtr(e){ const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); }
function pick(e){ setPtr(e); const hit = ray.intersectObjects(pickables, false)[0]; return hit ? hit.object.userData.hot : null; }
function setGlow(id, on){ const g = hotMeshes[id]; if (!g) return; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.material !== buttonCap) o.material.emissive.set(on ? "#3a3a3a" : "#000000"); }); }
function hideTip(){ $("tip").style.display = "none"; if (hover) { setGlow(hover, false); hover = null; } document.body.style.cursor = ""; }
function onMove(e){
  if (!gl || fly || sending || e.pointerType === "touch") return;
  if (current) return;
  const id = pick(e), tip = $("tip");
  if (id !== hover) { if (hover) setGlow(hover, false); hover = id; if (id) setGlow(id, true); }
  document.body.style.cursor = id ? "pointer" : "";
}
function onUp(e){
  if (!downAt || fly || sending) { downAt = null; return; } const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (moved > 8) return;
  if (current) return; const id = pick(e); if (id) go(id === "build" ? "mission" : id);
}

/* ================= start ================= */
const startId = HOT[location.hash.slice(1)] ? location.hash.slice(1) : location.hash === "#contact" ? "send" : null;
if (startId) history.replaceState(null, "", location.pathname + location.search);
let ready = false, wantEnter = false, entered = false, entryMode = "mission";
async function enter(){
  if (entered) return; entered = true; T0 = now();
  if (SND.on && sndInit()) { SND.ctx.resume?.(); humStart(); }
  $("intro").classList.add("gone"); $("intro").inert = true;
  ["hudL", "hudR", "hint"].forEach(id => $(id).hidden = false);
  if (gl) { controls.enabled = true; labelsEl.dataset.on = "1"; }
  if (startId) openDirect(startId);
  else if (entryMode === "mission") openPanel("mission");
  else { $("objH").focus(); if (gl) toast("Welcome to my control room", "Explore my work, or play the launch mission."); }
}
function requestEntry(mode) {
  entryMode = mode;
  if (ready || !gl) enter(); else { wantEnter = true; $("load").textContent = "Preparing the room…"; }
}
$("enter").addEventListener("click", () => requestEntry("mission"));
$("explore").addEventListener("click", () => requestEntry("browse"));
function fallback() {
  gl = false; ready = true; renderer?.setAnimationLoop(null);
  if (fly) { fly.res(); fly = null; }
  $("nogl").classList.add("on"); $("load").textContent = "Ready to play · 2D mode";
  if (wantEnter || startId) enter();
}
if (gl) {
  build().then(() => { ready = true; $("load").textContent = "Ready when you are"; if (wantEnter || startId) enter(); composer.render(); })
    .catch(err => { console.error(err); fallback(); });
  const cv = renderer.domElement;
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); fallback(); });
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", onUp);
  addEventListener("resize", () => { if (!gl || !camera || !composer) return; camera.aspect = innerWidth / innerHeight; camera.fov = fovFor(); camera.updateProjectionMatrix(); setHome(); renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); if (!current) flyHome(); });
} else fallback();
