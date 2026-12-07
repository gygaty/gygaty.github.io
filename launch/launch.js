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
const GO = "#3dff8f", BUG = "#ff5c5c";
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
  build:    { label: "The build",      sub: "Switch the subscriber",       panel: "p-build",    marker: screenMarker("build", -.95) },
  proofs:   { label: "The proof",      sub: "Find 3 bugs",                 panel: "p-proofs",   marker: screenMarker("proofs") },
  send:     { label: "Schedule",       sub: "Unlocks when both are green", panel: "p-send",     focus: [[0, 1.5, .75], [0, .82, -.7]], marker: [BUTTON.x, BUTTON.y + .2, BUTTON.z] },
  owner:    { label: "Send owner",     sub: "Profile & experience",        panel: "p-owner",    focus: screenFocus("owner"),    marker: screenMarker("owner") },
  segments: { label: "Segment logic",  sub: "How I start a CRM program",   panel: "p-segments", noObj: true },
  results:  { label: "Last campaigns", sub: "Results, as reported",        panel: "p-results",  noObj: true },
  stack:    { label: "The stack",      sub: "Toolbox & AI",                panel: "p-stack",    focus: [[3.2, 1.55, 1.1], [RACK.x, 1.15, RACK.z]], marker: [RACK.x - .1, 2.35, RACK.z] },
  resume:   { label: "Printer",        sub: "Résumé",                      panel: "p-resume",   focus: [[-3.3, 1.45, 1.3], [PRINTER.x, .9, PRINTER.z]], marker: [PRINTER.x + .05, 1.35, PRINTER.z] }
};
const CHECKS = ["build", "proofs"];
const OPTIONAL = ["owner", "segments", "results", "stack", "resume"];
const ALL = [...CHECKS, "send", ...OPTIONAL];
const IN3D = ALL.filter(id => !HOT[id].noObj);
const OBJ = { build: ["Review the build", "switch the subscriber"], proofs: ["Proof it", "find 3 bugs"], send: ["Schedule it", "unlocks when both are green"] };

const SUBS = [
  { tab: "Ana",           name: "Ana",  holder: false, obc: 75,  desc: "credit $75 · no card" },
  { tab: "Luis",          name: "Luis", holder: true,  obc: 20,  desc: "credit $20 · cardholder" },
  { tab: "No first name", name: "",     holder: false, obc: 120, desc: "credit $120 · no card" }
];
const BUGS = [
  { title: "Empty first name",      detail: "Fallback added: \"Hi there,\"" },
  { title: "70% off, offer is 50%", detail: "Caught against the offer data" },
  { title: "Broken link (404)",     detail: "Tracked URL restored" }
];

const SPREADS = [
  { tab: "What I own",
    l: `<h5>End to end</h5><ul><li><b>The logic.</b> Segmentation, eligibility rules and personalisation, planned before a line of code.</li><li><b>The build.</b> AMPscript, SQL, HTML/CSS and data extensions in Salesforce Marketing Cloud.</li><li><b>The QA.</b> Debug mode on dev data, proofs per segment in Litmus, defaults and rendering checked.</li><li><b>The automation.</b> Journey Builder, Automation Studio, and AI-assisted scripts for the repetitive parts.</li></ul>`,
    r: `<h5>This week</h5><ul><li>The build: one email, different logic per subscriber</li><li>The proof: catch the bugs before it's scheduled</li><li>Schedule: days before launch, when both are green</li></ul><h5>Also in the room</h5><ul><li>Segment logic, last campaigns, the stack, and the printer for my résumé</li></ul><h5>Working together</h5><p>Based in Curitiba, Brazil, working remotely with teams in the US and Brazil.</p>` },
  { tab: "Experience",
    l: `<h4>Royal Caribbean Group</h4><p>Email Marketing and CRM Developer · Apr 2025 – present · Miami, remote</p><ul><li>Develop CRM solutions in Salesforce Marketing Cloud for booked-guest engagement, flash sales, promotional journeys and pre-cruise communications.</li><li>Turn business requirements into segmentation, eligibility logic, data extensions and personalised emails with AMPscript, SQL, HTML/CSS and Content Builder.</li><li>Configure Journey Builder and Automation Studio; own end-to-end QA, Litmus testing, troubleshooting and deployment support.</li><li>Built an AI-assisted Office Scripts workflow, used weekly by a teammate: 3–4 hours down to ~10 minutes.</li></ul>`,
    r: `<h4>Rebag</h4><p>Email Marketing and CRM Coordinator · Sep 2023 – Apr 2025 · New York</p><ul><li>Owned retention-channel operations across 900K+ monthly email and SMS sends in Klaviyo and Attentive.</li><li>Managed Bronze, Gold and Diamond loyalty logic with predictive and rules-based segments (purchase cadence, AOV, engagement).</li><li>Built CRM reporting on repeat purchase, LTV and revenue contribution (Looker, Rockerbox, Simon Data, Google Analytics).</li><li>BFCM: +39% orders and +10% revenue year over year, ~97% deliverability.</li></ul>` },
  { tab: "Earlier",
    l: `<h4>iFood · TROC</h4><p><b>Senior CRM Analyst, iFood</b> · Aug 2022 – Jul 2023 · São Paulo</p><ul><li>Led CRM planning across email, cold email and SMS.</li><li>Built SQL-based automations, segmentation logic and audience workflows.</li><li>Built performance dashboards and supported sales training.</li></ul><p style="margin-top:12px"><b>CRM Analyst, TROC</b> · Jan – Aug 2022 · Curitiba</p><ul><li>Defined lifecycle workflows, campaigns, segmentation and tests to improve retention.</li></ul>`,
    r: `<h4>EuNerd · before</h4><p><b>Marketing Operations, EuNerd</b> · Dec 2020 – Jan 2022</p><ul><li>CRM request SLAs, lead scoring, KPI dashboards, journey tracking and ABM in HubSpot.</li></ul><h5>Earlier</h5><p>Communitive (Peepi), Mapi, iProspect, VHSYS: Inbound Marketing Analyst, 2018–2020 · Beauty Date: Copywriter Assistant, 2017</p><h5>Education</h5><p>BA in Public Relations, PUCPR, 2014–2018</p>` }
];
const SLIDES = [
  `<div class="slide"><div class="shot" aria-hidden="true"><div class="mm"><div class="hd">Daniel, your cruise extras are up to 50% off</div><div class="obc">You have $75.00 in onboard credit</div><div class="tl"><i></i><i></i><i></i><i></i></div></div><span class="mini-tag" style="top:18px;right:18px">IF @obc &gt;= 50</span><span class="mini-tag" style="bottom:18px;left:18px">IF EMPTY(@holder)</span></div><div><h4>Dynamic flash-sale email</h4><p>One SFMC email that renders differently for every guest. Switch subscribers and watch the subject, the onboard-credit banner, the card offer and the countdown change.</p><dl><dt>Built</dt><dd>Copy by segment, cardholder eligibility via lookups, a credit banner only at $50+.</dd><dt>Tested</dt><dd>Test sends per subscriber profile to Litmus, render checks before launch.</dd></dl><div class="tags"><span>AMPscript</span><span>Data Extensions</span><span>HTML/CSS</span><span>Litmus</span></div><a class="btn solid" href="../projects/dynamic-email-proof/">Open the demo ↗</a></div></div>`,
  `<div class="slide"><div class="shot" aria-hidden="true"><div class="ms"><div><span>#</span><span>Segment</span><span>Offer</span><span>Disc.</span></div><div><span>2</span><span>Caribbean</span><span>WIFI-CAR</span><span>50%</span></div><div><span>3</span><span class="b">Carribean !</span><span></span><span>45%</span></div><div><span>4</span><span>Bahamas</span><span>DINE-BAH</span><span class="b">70% !</span></div><div><span>5</span><span>Mexico</span><span>DINE-MEX</span><span>25%</span></div></div></div><div><h4>Matrix Updater</h4><p>Four Office Scripts, used weekly by a teammate, that turn granular category worksheets into a checked, upload-ready data set.</p><dl><dt>Built</dt><dd>Four Office Scripts with Claude: aggregate, merge, completeness, validate. Plus an on-demand script for new categories.</dd><dt>Tested</dt><dd>Cell by cell against hand-built data; 29,325 of 29,325 rows matched in one test.</dd></dl><div class="tags"><span>TypeScript</span><span>Office Scripts</span><span>Excel</span><span>Claude</span></div><a class="btn solid" href="../projects/matrix-updater/">Open the demo ↗</a></div></div>`
];
const TYPED = `GABRIELLY DE OLIVEIRA BALÃO
CRM & Marketing Operations · AI & Automation · Curitiba, Brazil

SUMMARY
8+ years in CRM and marketing operations across technology,
e-commerce, luxury resale and travel. Hands-on with Salesforce
Marketing Cloud, Klaviyo, HubSpot and Attentive. I build
data-driven workflows, personalised journeys and AI-assisted
tools that make teams faster and more accurate.

NOW   Royal Caribbean Group · Email Marketing & CRM Developer
2023  Rebag (New York) · Email Marketing & CRM Coordinator
2022  iFood · Senior CRM Analyst
2022  TROC · CRM Analyst
2020  EuNerd · Marketing Operations

STACK AMPscript · SQL · HTML/CSS · TypeScript · Litmus · Claude`;
// fictional subscribers shown while the send goes out
const FEED = [
  ["ana@ · non-cardholder · credit $75", "<b>Ana</b>, your cruise extras are up to 50% off. You have $75.00 in onboard credit."],
  ["luis@ · cardholder", "<b>Luis</b>, your extras are ready. Card offer hidden: he already has the card."],
  ["no first name on file", "<b>Hi there</b>, your extras are up to 50% off. Default greeting, no blank name."]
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
const done = new Set(), seenOpt = new Set();
let current = null, mode = null, sent = false, sending = false, pending = null;
let slideI = 0, spreadI = 0, typeTimer = null;
const G = { build: { sub: 0, seen: new Set([0]), flip: 0, flash: 0 }, proofs: { found: new Set(), misses: [], start: 0, hint: -1, flash: 0, pulse: 0 } };
const regions = { build: [], proofs: [] };
const allChecked = () => CHECKS.every(id => done.has(id));

const listEl = $("objList");
listEl.innerHTML = ["build", "proofs", "send"].map(id => `<li class="${id === "send" ? "send" : ""}"><button data-go="${id}" ${id === "send" ? 'id="sendItem"' : ""}>${OBJ[id][0]}<small>${OBJ[id][1]}</small></button></li>`).join("");
$("alsoList").innerHTML = OPTIONAL.map(id => `<li><button data-go="${id}">${HOT[id].label}</button></li>`).join("");
$("obj").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
const objH = $("objH");
function setObjMin(min){ $("obj").classList.toggle("min", min); objH.setAttribute("aria-expanded", String(!min)); }
objH.addEventListener("click", () => setObjMin(!$("obj").classList.contains("min")));
objH.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); objH.click(); } });
setObjMin(innerWidth < 640);

function toast(big, small, ok){ $("toastB").textContent = big; $("toastS").textContent = small; const t = $("toast"); t.classList.toggle("ok", !!ok); t.classList.toggle("high", mode === "game"); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600); }

function completeCheck(id){
  if (!CHECKS.includes(id) || done.has(id)) return; done.add(id);
  listEl.querySelector(`[data-go="${id}"]`).classList.add("done");
  $("objN").textContent = `${done.size}/${CHECKS.length}`; $("ck-" + id).textContent = "✓ checked";
  setLamps(); markVisited(id); sfx.big();
  if (gl) { G[id].flash = now(); animScreen(id, 1100); burst(id); }
  if (allChecked()) { $("sendItem").classList.add("ready"); toast("Both checks green", "The schedule button is unlocked.", true); }
  else toast(id === "build" ? "Build checked" : "Proof approved", "1 of 2 checks done", true);
}

/* ================= text panels (and the no-WebGL path) ================= */
function renderSpread(){
  const s = SPREADS[spreadI];
  $("spread").innerHTML = `<div>${s.l}</div><div>${s.r}</div>`;
  $("otabs").innerHTML = SPREADS.map((x, i) => `<button data-t="${i}" class="${i === spreadI ? "on" : ""}">${x.tab}</button>`).join("");
  $("odots").textContent = `${spreadI + 1} / ${SPREADS.length}`; $("oprev").disabled = spreadI === 0; $("onext").disabled = spreadI === SPREADS.length - 1;
}
$("otabs").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { spreadI = +b.dataset.t; renderSpread(); } });
$("oprev").addEventListener("click", () => { if (spreadI > 0) { spreadI--; renderSpread(); } });
$("onext").addEventListener("click", () => { if (spreadI < SPREADS.length - 1) { spreadI++; renderSpread(); } });
function renderSlide(){ $("slide").innerHTML = SLIDES[slideI]; $("sdots").textContent = `${slideI + 1} / ${SLIDES.length}`; $("sprev").disabled = slideI === 0; $("snext").disabled = slideI === SLIDES.length - 1; }
$("sprev").addEventListener("click", () => { if (slideI > 0) { slideI--; renderSlide(); } });
$("snext").addEventListener("click", () => { if (slideI < SLIDES.length - 1) { slideI++; renderSlide(); } });
function startTyping(){ clearInterval(typeTimer); const el = $("typed"); let i = 0; el.textContent = ""; if (reduce) { el.textContent = TYPED; return; } typeTimer = setInterval(() => { i += 3; el.textContent = TYPED.slice(0, i); if (i % 30 === 0) sfx.click(); if (i >= TYPED.length) clearInterval(typeTimer); }, 16); }
$("skipType").addEventListener("click", () => { clearInterval(typeTimer); $("typed").textContent = TYPED; });
$("copyMail").addEventListener("click", async () => { try { await navigator.clipboard.writeText("gabr.oliveira@icloud.com"); $("copied").textContent = "Copied."; } catch { $("copied").textContent = "Copy the address on the left."; } });
function setSendCopy(){
  if (sent) { $("sendEyebrow").innerHTML = "Fri 00:00 · <b>delivered on time</b>"; $("sendBig").innerHTML = "On time. <span>Scheduled days early.</span>"; $("sendStats").hidden = false; }
  else { $("sendEyebrow").innerHTML = `${countdownText()} · <b>line open</b>`; $("sendBig").innerHTML = "Let's talk. <span>Before Friday.</span>"; $("sendStats").hidden = true; }
}

function pushHash(id){ if (location.hash !== "#" + id) history[current || history.state?.panel ? "replaceState" : "pushState"]({ panel: id }, "", "#" + id); }
function hideAll(){ $("ov").classList.remove("on"); document.querySelectorAll(".panel").forEach(p => p.classList.remove("on")); $("gamebar").hidden = true; $("hudL").style.visibility = ""; $("hint").style.visibility = ""; }
function openPanel(id){
  $("toast").classList.remove("on"); pushHash(id); hideAll(); current = id; mode = "panel";
  const h = HOT[id]; document.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === h.panel));
  $("ov").classList.add("on"); $("ovTitle").textContent = h.label;
  if (id === "owner") renderSpread(); if (id === "build") renderSlide(); if (id === "resume") startTyping(); if (id === "send") setSendCopy();
  if (OPTIONAL.includes(id) && !seenOpt.has(id)) { seenOpt.add(id); markVisited(id); }
  if (!gl && CHECKS.includes(id)) completeCheck(id);
  const x = document.querySelector(`#${h.panel} .x`); if (x) x.focus({ preventScroll: true });
}
function requestClose(){ if (!current) return; if (history.state?.panel) history.back(); else closeAll(); }
function closeAll(){
  if (!current) return; const was = current; current = null; mode = null; clearInterval(typeTimer); hideAll();
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (done.size >= 1 && !closeAll.collapsed) { closeAll.collapsed = true; setObjMin(true); }
  if (!sending) flyHome().then(() => { if (pending) { toast(...pending); pending = null; } });
  const b = $("obj").querySelector(`[data-go="${was}"]`); if (b) b.focus({ preventScroll: true });
}
addEventListener("popstate", e => { const id = e.state?.panel || location.hash.slice(1); if (HOT[id]) { if (current !== id) openDirect(id); } else closeAll(); });
$("ov").addEventListener("click", e => { if (e.target.closest("[data-close]") || e.target === $("ov")) requestClose(); });
$("overview").addEventListener("click", () => { if (current) requestClose(); else flyHome(); });
$("contactChip").addEventListener("click", () => openDirect("send"));
addEventListener("keydown", e => {
  if (e.key === "Escape") requestClose();
  if (current === "owner" && mode === "panel") { if (e.key === "ArrowRight") $("onext").click(); if (e.key === "ArrowLeft") $("oprev").click(); }
  if (current === "build" && mode === "panel") { if (e.key === "ArrowRight") $("snext").click(); if (e.key === "ArrowLeft") $("sprev").click(); }
  if (current === "build" && mode === "game" && ["1", "2", "3"].includes(e.key)) pickSub(+e.key - 1);
});

/* the clock: it's Tuesday 14:08 and the send goes out Friday 00:00; it ticks for real until it's scheduled, then fast-forwards */
const WINDOW = 2 * 86400 + 9 * 3600 + 52 * 60; let T0 = now(), scheduled = false, ffLeft = null;
const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
function secondsLeft(){ if (sent) return 0; if (ffLeft != null) return Math.max(0, Math.round(ffLeft)); return Math.max(0, WINDOW - Math.floor((now() - T0) / 1000)); }
// what the wall clock reads with s seconds to go (launch is Friday 00:00)
function clockAt(s){ const t = 5 * 86400 - s; const d = Math.floor(t / 86400), r = ((t % 86400) + 86400) % 86400; return { day: DAYS[d], h: Math.floor(r / 3600), m: Math.floor(r / 60) % 60 }; }
function countdownText(){ const s = secondsLeft(); const p = n => String(n).padStart(2, "0"), d = Math.floor(s / 86400); return `T-${d ? d + "D " : ""}${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; }

/* ================= games: the build and the proof, played on the screens ================= */
function gameBar(){
  const bar = $("gamebar"), txt = $("gbText"), btns = $("gbBtns");
  if (mode !== "game") { bar.hidden = true; return; }
  bar.hidden = false; $("hudL").style.visibility = "hidden"; $("hint").style.visibility = "hidden";
  if (current === "build") {
    const st = G.build, ok = done.has("build");
    txt.innerHTML = ok ? "<b>✓ Every variant checked.</b> Same email, three different results." : `<b>Switch the subscriber.</b> One email, different logic · ${st.seen.size}/3 checked`;
    btns.innerHTML = SUBS.map((s, i) => `<button class="gb ${i === st.sub ? "on" : ""} ${st.seen.has(i) ? "seen" : ""}" data-sub="${i}">${s.tab}</button>`).join("")
      + `<a class="gb" href="../projects/dynamic-email-proof/">Full demo ↗</a><button class="gb" data-act="more">Read more</button>`
      + (ok ? `<button class="gb go" data-act="next">${done.has("proofs") ? "Next: schedule it →" : "Next: proof it →"}</button>` : "") + `<button class="gb" data-act="close" aria-label="Back to the room">✕</button>`;
  } else {
    const st = G.proofs, ok = done.has("proofs"), n = st.found.size;
    txt.innerHTML = ok ? "<b>✓ 3 of 3 bugs caught.</b> Ready for review." : `<b>Find 3 bugs</b> in this proof. Click them on the screen · ${n}/3 found`;
    btns.innerHTML = (ok ? "" : `<button class="gb" data-act="hint">Show me one</button>`) + `<button class="gb" data-act="more">Read more</button>`
      + (ok ? `<button class="gb go" data-act="next">${done.has("build") ? "Next: schedule it →" : "Next: review the build →"}</button>` : "") + `<button class="gb" data-act="close" aria-label="Back to the room">✕</button>`;
  }
}
$("gbBtns").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.sub) return pickSub(+b.dataset.sub);
  const a = b.dataset.act; sfx.click();
  if (a === "close") requestClose();
  if (a === "more") openPanel(current);
  if (a === "hint") showHint();
  if (a === "next") go(allChecked() ? "send" : current === "build" ? "proofs" : "build");
});
function enterGame(id){
  $("toast").classList.remove("on"); pushHash(id); hideAll(); current = id; mode = "game"; hideTip();
  if (id === "proofs" && !G.proofs.start) G.proofs.start = now();
  gameBar();
}
function pickSub(i){
  const st = G.build; if (i === st.sub) return; st.sub = i; st.seen.add(i); st.flip = now(); sfx.sel();
  animScreen("build", 320); gameBar();
  if (st.seen.size === 3 && !done.has("build")) setTimeout(() => { completeCheck("build"); gameBar(); }, 450);
}
function proofClick(px, py){
  const st = G.proofs; if (done.has("proofs")) return;
  const r = regions.proofs.find(r => r.bug != null && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
  if (r && !st.found.has(r.bug)) {
    st.found.add(r.bug); st.hint = -1; sfx.ok(); animScreen("proofs", 600); gameBar();
    if (st.found.size === 3) setTimeout(() => { completeCheck("proofs"); gameBar(); }, 500);
  } else if (!r) { st.misses.push({ x: px, y: py, t: now() }); sfx.wrong(); animScreen("proofs", 700); }
}
function showHint(){ const st = G.proofs; const left = [0, 1, 2].filter(i => !st.found.has(i)); if (!left.length) return; st.hint = left[0]; st.pulse = now(); animScreen("proofs", 2600); }

/* ---------- canvas drawing ---------- */
const MONO = "ui-monospace, Menlo, Consolas, monospace", SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const photo = new Image(); photo.src = "../assets/img/gabrielly-balao.jpg";
const TITLES = { owner: "SEND OWNER", segments: "SEGMENT LOGIC", build: "THE BUILD", proofs: "THE PROOF · LITMUS", results: "LAST CAMPAIGNS" };
const CAPTION = { owner: ["01 · SEND OWNER", "PROFILE"], proofs: ["03 · THE PROOF", "FIND 3 BUGS"] };
function frame(g, w, h, title, status, statusCol){
  const k = w / 1024;
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#2d2d2d"; g.lineWidth = 3 * k; g.strokeRect(8 * k, 8 * k, w - 16 * k, h - 16 * k);
  g.fillStyle = "#141414"; g.fillRect(8 * k, 8 * k, w - 16 * k, 60 * k);
  g.font = `${26 * k}px ${MONO}`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#a1a1a1"; g.fillText(title, 30 * k, 38 * k);
  g.textAlign = "right"; g.fillStyle = statusCol || "#6f6f6f"; g.fillText(status, w - 30 * k, 38 * k); g.textAlign = "left"; g.textBaseline = "alphabetic";
}
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function flashOverlay(g, w, h, t0){
  const k = (now() - t0) / 1100; if (!t0 || k >= 1) return;
  g.fillStyle = `rgba(61,255,143,${.35 * (1 - k)})`; g.fillRect(0, 0, w, h);
  g.globalAlpha = Math.min(1, (1 - k) * 2); g.fillStyle = "#04140a"; g.fillRect(0, h / 2 - 70 * w / 1536, w, 140 * w / 1536);
  g.fillStyle = GO; g.font = `600 ${84 * w / 1536}px ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("✓ CHECKED", w / 2, h / 2 + 4);
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.globalAlpha = 1;
}

const DRAW = {
  owner(g, w, h){ const ck = seenOpt.has("owner"); frame(g, w, h, TITLES.owner, ck ? "✓ SEEN" : "PROFILE", ck ? GO : null);
    if (photo.complete && photo.naturalWidth) { const s = Math.min(photo.naturalWidth, photo.naturalHeight * .9); g.drawImage(photo, (photo.naturalWidth - s) / 2, photo.naturalHeight * .08, s, s, 40, 104, 250, 250); } else { g.fillStyle = "#1a1a1a"; g.fillRect(40, 104, 250, 250); }
    g.strokeStyle = "#2d2d2d"; g.strokeRect(40, 104, 250, 250);
    g.fillStyle = "#6f6f6f"; g.font = `24px ${MONO}`; g.fillText("OWNER", 330, 130);
    g.fillStyle = "#ededed"; g.font = `500 60px ${SANS}`; g.fillText("Gabrielly", 326, 196); g.fillText("Balão", 326, 258);
    g.fillStyle = "#a1a1a1"; g.font = `28px ${SANS}`; g.fillText("CRM & Marketing Operations", 330, 314);
    g.font = `24px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText("8+ YRS · SFMC · AMPSCRIPT · SQL", 40, 420); g.fillText("CURITIBA, BRAZIL · REMOTE", 40, 460); },
  segments(g, w, h){ frame(g, w, h, TITLES.segments, seenOpt.has("segments") ? "✓ SEEN" : "DATA BEFORE TACTICS", seenOpt.has("segments") ? GO : null);
    [["ENGAGED · 90D", .72], ["VIP", .28], ["CARDHOLDERS", .41], ["CREDIT ≥ $50", .53], ["NO FIRST NAME", .09]].forEach(([t, v], i) => { const y = 130 + i * 86; g.fillStyle = "#a1a1a1"; g.font = `26px ${MONO}`; g.fillText(t, 40, y); g.fillStyle = "#1f1f1f"; g.fillRect(40, y + 22, w - 80, 22); g.fillStyle = i === 4 ? "#6f6f6f" : "#ededed"; g.fillRect(40, y + 22, (w - 80) * v, 22); });
    g.fillStyle = "#6f6f6f"; g.font = `22px ${MONO}`; g.fillText("ILLUSTRATIVE", 40, h - 40); },
  results(g, w, h){ frame(g, w, h, TITLES.results, seenOpt.has("results") ? "✓ SEEN" : "AS REPORTED", seenOpt.has("results") ? GO : null);
    [["+39%", "BFCM ORDERS YOY"], ["900K+", "SENDS A MONTH"], ["~97%", "DELIVERABILITY"], ["~10 MIN", "DATA PREP, FROM 3–4 H"]].forEach(([b, s], i) => { const x = 40 + (i % 2) * (w / 2 - 20), y = 120 + Math.floor(i / 2) * 210;
      g.fillStyle = "#ededed"; g.font = `500 92px ${SANS}`; g.fillText(b, x, y + 70); g.fillStyle = "#a1a1a1"; g.font = `24px ${MONO}`; g.fillText(s, x + 4, y + 130); });
    g.fillStyle = "#6f6f6f"; g.font = `22px ${MONO}`; g.fillText("REBAG · ROYAL CARIBBEAN GROUP", 40, h - 40); },

  /* the build: same email, three subscribers */
  build(g, w, h){
    const st = G.build, sub = SUBS[st.sub], ok = done.has("build"), R = regions.build = [];
    frame(g, w, h, TITLES.build, ok ? "✓ CHECKED" : `${st.seen.size}/3 VARIANTS`, ok ? GO : null);
    const ex = 48, ey = 150, ew = 640; let y = ey;
    g.font = `22px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText("SUBJECT", ex, 124);
    g.fillStyle = "#ededed"; g.font = `24px ${SANS}`; g.fillText(sub.name ? `${sub.name}, your extras are up to 50% off` : "Your extras are up to 50% off", ex + 120, 124);
    g.save(); rr(g, ex, y, ew, h - ey - 40, 6); g.clip();
    g.fillStyle = "#0f1923"; g.fillRect(ex, y, ew, h - ey - 40);
    const gr = g.createLinearGradient(0, y, 0, y + 230); gr.addColorStop(0, "#0b1d3a"); gr.addColorStop(.7, "#1d4f86"); gr.addColorStop(1, "#c9805e"); g.fillStyle = gr; g.fillRect(ex, y, ew, 230);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `600 52px ${SANS}`; g.fillText(`Hi ${sub.name || "there"},`, ex + ew / 2, y + 100);
    g.font = `30px ${SANS}`; g.fillText("your cruise extras are up to 50% off", ex + ew / 2, y + 152); y += 230;
    if (sub.obc >= 50) { g.fillStyle = "#ffd166"; g.fillRect(ex, y, ew, 58); g.fillStyle = "#1c1405"; g.font = `700 26px ${SANS}`; g.fillText(`You have $${sub.obc}.00 in onboard credit`, ex + ew / 2, y + 38); y += 58; }
    y += 18; for (let i = 0; i < 4; i++) { g.fillStyle = "#18273a"; g.fillRect(ex + 20 + (i % 2) * 306, y + Math.floor(i / 2) * 96, 294, 82); } y += 200;
    if (!sub.holder) { const cg = g.createLinearGradient(ex, 0, ex + ew, 0); cg.addColorStop(0, "#0d6fd6"); cg.addColorStop(1, "#22c1e8"); g.fillStyle = cg; g.fillRect(ex + 20, y, ew - 40, 84); g.fillStyle = "#fff"; g.font = `600 28px ${SANS}`; g.fillText("Get the card · 30,000 bonus points", ex + ew / 2, y + 52); y += 100; }
    g.fillStyle = "#ededed"; g.fillRect(ex + ew / 2 - 150, y + 6, 300, 66); g.fillStyle = "#111"; g.font = `600 26px ${SANS}`; g.fillText("Book your extras", ex + ew / 2, y + 48);
    g.textAlign = "left";
    const fk = (now() - st.flip) / 320; if (st.flip && fk < 1) { g.fillStyle = `rgba(255,255,255,${.5 * (1 - fk)})`; g.fillRect(ex, ey + (h - ey) * fk - 60, ew, 60); }
    g.restore();
    const rx = 740, rw = w - rx - 48, tw = (rw - 24) / 3;
    g.font = `22px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText("SUBSCRIBER", rx, 124);
    SUBS.forEach((s, i) => { const x = rx + i * (tw + 12), y0 = 146, on = i === st.sub;
      g.fillStyle = on ? "#ededed" : "#151515"; g.fillRect(x, y0, tw, 100); g.strokeStyle = on ? "#ededed" : "#2d2d2d"; g.lineWidth = 2; g.strokeRect(x, y0, tw, 100);
      g.fillStyle = on ? "#0b0b0b" : "#ededed"; g.font = `600 ${s.name ? 32 : 26}px ${SANS}`; g.fillText(s.tab, x + 18, y0 + 44);
      g.font = `19px ${MONO}`; g.fillStyle = on ? "#3a3a3a" : "#8a8a8a"; g.fillText(s.desc, x + 18, y0 + 78);
      if (st.seen.has(i)) { g.fillStyle = on ? "#0a7a3a" : GO; g.font = `600 24px ${SANS}`; g.textAlign = "right"; g.fillText("✓", x + tw - 14, y0 + 34); g.textAlign = "left"; }
      R.push({ x, y: y0, w: tw, h: 100, sub: i }); });
    const nameEmpty = !sub.name, holderEmpty = !sub.holder, credit = sub.obc >= 50;
    const L = [["SET @name = AttributeValue(\"FirstName\")"], ["IF EMPTY(@name) THEN SET @name = \"there\"", nameEmpty], ["SET @holder = Lookup(\"Cardholders\", …, @id)"], ["IF EMPTY(@holder) THEN", holderEmpty], ["  ContentBlockByKey(\"card_offer\")", null, holderEmpty], ["ENDIF"], ["SET @obc = AttributeValue(\"OBC\")"], ["IF @obc >= 50 THEN", credit], ["  /* onboard credit banner */", null, credit], ["ENDIF"]];
    let cy = 300; g.fillStyle = "#101010"; g.fillRect(rx, 272, rw, L.length * 44 + 30);
    L.forEach(([t, cond, body]) => { const isIf = cond === true || cond === false;
      if (cond === true) { g.fillStyle = "rgba(61,255,143,.12)"; g.fillRect(rx, cy - 26, rw, 40); g.fillStyle = GO; g.fillRect(rx, cy - 26, 5, 40); }
      g.font = `${isIf ? "700 " : ""}23px ${MONO}`; g.fillStyle = body === false ? "#4a4a4a" : isIf ? "#ffffff" : "#c8c8c8"; g.fillText(t, rx + 20, cy);
      if (body === false) { const tw2 = g.measureText(t).width; g.fillStyle = "#4a4a4a"; g.fillRect(rx + 20, cy - 8, tw2, 2); }
      if (isIf) { g.textAlign = "right"; g.font = `600 20px ${MONO}`; g.fillStyle = cond ? GO : "#6f6f6f"; g.fillText(cond ? "TRUE" : "FALSE", rx + rw - 16, cy); g.textAlign = "left"; }
      cy += 44; });
    g.font = `22px ${MONO}`; g.fillStyle = ok ? GO : "#a1a1a1"; g.fillText(ok ? "✓ EVERY VARIANT CHECKED" : `VARIANTS CHECKED ${st.seen.size}/3`, rx, h - 52);
    for (let i = 0; i < 3; i++) { g.fillStyle = st.seen.has(i) ? GO : "#2d2d2d"; g.fillRect(rx + rw - 3 * 70 + i * 70, h - 66, 58, 14); }
    flashOverlay(g, w, h, st.flash);
  },

  /* the proof: three bugs hiding in the email */
  proofs(g, w, h){
    const st = G.proofs, ok = done.has("proofs"), R = regions.proofs = [], f = st.found;
    frame(g, w, h, TITLES.proofs, ok ? "✓ READY" : `${f.size}/3 BUGS FOUND`, ok ? GO : f.size ? "#ededed" : null);
    const ex = 48, ey = 150, ew = 760, eh = h - ey - 40; let y = ey;
    g.font = `22px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText("TO mia@example.com · PROOF 3 OF 3", ex, 124);
    g.save(); rr(g, ex, y, ew, eh, 6); g.clip(); g.fillStyle = "#0f1923"; g.fillRect(ex, y, ew, eh);
    const gr = g.createLinearGradient(0, y, 0, y + 250); gr.addColorStop(0, "#0b1d3a"); gr.addColorStop(.7, "#1d4f86"); gr.addColorStop(1, "#c9805e"); g.fillStyle = gr; g.fillRect(ex, y, ew, 250);
    g.textAlign = "center"; g.fillStyle = "#fff";
    g.font = `600 58px ${SANS}`; const greet = f.has(0) ? "Hi there," : "Hi ,"; g.fillText(greet, ex + ew / 2, y + 108);
    const gw = Math.max(g.measureText(greet).width, 160); R.push({ x: ex + ew / 2 - gw / 2 - 30, y: y + 52, w: gw + 60, h: 76, bug: 0 });
    g.font = `32px ${SANS}`; const line = `Your cruise extras are up to ${f.has(1) ? "50%" : "70%"} off`; g.fillText(line, ex + ew / 2, y + 170);
    const lw = g.measureText(line).width; R.push({ x: ex + ew / 2 - lw / 2 - 16, y: y + 136, w: lw + 32, h: 50, bug: 1 });
    y += 250; g.fillStyle = "#ffd166"; g.fillRect(ex, y, ew, 60); g.fillStyle = "#1c1405"; g.font = `700 27px ${SANS}`; g.fillText("You have $120.00 in onboard credit", ex + ew / 2, y + 40); y += 78;
    for (let i = 0; i < 4; i++) { g.fillStyle = "#18273a"; g.fillRect(ex + 24 + (i % 2) * 362, y + Math.floor(i / 2) * 100, 350, 86); } y += 214;
    g.fillStyle = "#ededed"; g.fillRect(ex + ew / 2 - 170, y, 340, 70); g.fillStyle = "#111"; g.font = `600 28px ${SANS}`; g.fillText("Book your extras", ex + ew / 2, y + 45);
    g.font = `21px ${MONO}`; g.fillStyle = f.has(2) ? GO : BUG; g.fillText(f.has(2) ? "link: tracked · 200 OK" : "link: …/extras?id=%%=v(@id)=%% · 404", ex + ew / 2, y + 104);
    R.push({ x: ex + ew / 2 - 260, y: y - 8, w: 520, h: 130, bug: 2 });
    g.textAlign = "left";
    R.forEach(r => {
      if (f.has(r.bug)) { g.strokeStyle = GO; g.lineWidth = 4; rr(g, r.x, r.y, r.w, r.h, 10); g.stroke(); g.fillStyle = GO; g.fillRect(r.x + r.w - 118, r.y - 18, 118, 30); g.fillStyle = "#04140a"; g.font = `600 18px ${MONO}`; g.fillText("✓ FIXED", r.x + r.w - 104, r.y + 3); }
      else if (st.hint === r.bug) { const p = .5 + .5 * Math.sin((now() - st.pulse) / 140); g.strokeStyle = `rgba(255,255,255,${.35 + .6 * p})`; g.lineWidth = 3; g.setLineDash([12, 8]); rr(g, r.x, r.y, r.w, r.h, 10); g.stroke(); g.setLineDash([]); }
    });
    st.misses = st.misses.filter(m => now() - m.t < 700);
    st.misses.forEach(m => { const a = 1 - (now() - m.t) / 700; g.strokeStyle = `rgba(255,92,92,${a})`; g.lineWidth = 5; const s = 22; g.beginPath(); g.moveTo(m.x - s, m.y - s); g.lineTo(m.x + s, m.y + s); g.moveTo(m.x + s, m.y - s); g.lineTo(m.x - s, m.y + s); g.stroke(); g.fillStyle = `rgba(255,255,255,${a})`; g.font = `20px ${MONO}`; g.fillText("looks fine", m.x + 28, m.y + 6); });
    g.restore();
    const rx = 850, rw = w - rx - 48;
    g.font = `22px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText(ok ? "ALL BUGS CAUGHT" : "CATCH THEM BEFORE IT'S SCHEDULED", rx, 124);
    g.fillStyle = ok ? GO : "#ededed"; g.font = `500 150px ${SANS}`; g.fillText(`${f.size}/3`, rx - 6, 300);
    BUGS.forEach((b, i) => { const y0 = 360 + i * 120; g.fillStyle = "#151515"; g.fillRect(rx, y0, rw, 100); g.strokeStyle = f.has(i) ? GO : "#2d2d2d"; g.lineWidth = 2; g.strokeRect(rx, y0, rw, 100);
      if (f.has(i)) { g.fillStyle = GO; g.font = `600 28px ${SANS}`; g.fillText(`✓ ${b.title}`, rx + 20, y0 + 42); g.fillStyle = "#a1a1a1"; g.font = `20px ${MONO}`; g.fillText(b.detail, rx + 20, y0 + 76); }
      else { g.fillStyle = "#2a2a2a"; g.fillRect(rx + 20, y0 + 26, rw * .55, 20); g.fillRect(rx + 20, y0 + 60, rw * .35, 14); } });
    if (ok) { g.fillStyle = "#ededed"; g.fillRect(rx, h - 96, rw, 56); g.fillStyle = "#0b0b0b"; g.font = `600 24px ${MONO}`; g.fillText("READY FOR REVIEW", rx + 20, h - 60); g.textAlign = "right"; g.fillText("→ SHIP", rx + rw - 20, h - 60); g.textAlign = "left"; }
    flashOverlay(g, w, h, st.flash);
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
  else { g.fillStyle = GO; g.font = `${30 * k}px ${MONO}`; g.fillText(phase === "done" ? "✓ DELIVERED · 0 ERRORS" : "SENDING…", w / 2, 110 * k);
    g.fillStyle = "#ededed"; g.font = `500 ${140 * k}px ${SANS}`; g.fillText(`${Math.round(p * 100)}%`, w / 2, h / 2);
    g.fillStyle = "#1f1f1f"; g.fillRect(120 * k, h - 150 * k, w - 240 * k, 18 * k); g.fillStyle = GO; g.fillRect(120 * k, h - 150 * k, (w - 240 * k) * p, 18 * k);
    g.fillStyle = "#6f6f6f"; g.font = `${24 * k}px ${MONO}`; g.fillText("EVERY SEGMENT PROOFED · DEFAULTS SET", w / 2, h - 90 * k); }
  g.textAlign = "left"; g.textBaseline = "alphabetic";
}

/* ================= 3D ================= */
let renderer, scene, camera, controls, gl = true;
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
try { renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true, powerPreference: "high-performance" }); } catch (err) { gl = false; }
if (!gl || !renderer.getContext()) { gl = false; $("nogl").classList.add("on"); }

function canvasTex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); if (draw) draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g, draw }; return t; }
function redraw(t, draw){ const { c, g } = t.userData; g.clearRect(0, 0, c.width, c.height); (draw || t.userData.draw)(g, c.width, c.height); t.needsUpdate = true; }
const drawScreen = id => { if (gl && screenTex[id]) redraw(screenTex[id], (g, w, h) => DRAW[id](g, w, h)); };
function animScreen(id, ms){ animUntil[id] = Math.max(animUntil[id] || 0, now() + ms); drawScreen(id); }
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
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .58, .45, 1.0); composer.addPass(bloom); composer.addPass(new OutputPass());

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
  [-1, 1].forEach(sd => add(B(.02, .01, 8.5), new THREE.MeshBasicMaterial({ color: glow(GO, 1.6), toneMapped: false }), sd * 5.9, .005, -.6, null, { cast: false }));
  setLoad(.3);

  /* the video wall: three modules on bases, a green strip under each, the countdown on top */
  const bezel = M({ color: "#0a0a0a", roughness: .4, metalness: .3 }), frameMat = M({ color: "#0c0c0c", roughness: .35, metalness: .4 }), baseMat = M({ color: "#101010", roughness: .6, metalness: .2 });
  const strip = new THREE.MeshBasicMaterial({ color: glow(GO, 2.4), toneMapped: false });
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
  add(B(3.7, .012, .012), new THREE.MeshBasicMaterial({ color: glow(GO, 2.2), toneMapped: false }), 0, .748, -.41, null, { cast: false }); [-1.85, 1.85].forEach(x => add(B(.06, .75, .95), deskMat, x, .375, -.9));
  add(B(.56, .02, .18), M({ color: "#2a2a2a", roughness: .5 }), .55, .82, -.72, null, { ry: -.05 });
  add(C(.045, .04, .1, 20), M({ color: "#ededed", roughness: .4 }), -.75, .86, -.7);
  const note = (txt, x, z, r) => add(B(.14, .003, .14), M({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#e8e8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `16px ${MONO}`; txt.split("|").forEach((t, i) => g.fillText(t, 10, 34 + i * 24)); }), roughness: .9 }), x, .813, z, null, { ry: r, cast: false });
  note("defaults|set?", -1.35, -.62, .2); note("proof|every|segment", 1.42, -.6, -.15);
  lamps = CHECKS.map((id, i) => { const m = M({ color: "#2a2a2a", emissive: "#000000", roughness: .3 }); add(C(.03, .03, .02, 16), m, -.24 + i * .48, .82, -.5, null, { cast: false }); return m; });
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
  add(new THREE.PlaneGeometry(.4, .1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#ededed"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = `600 26px ${MONO}`; g.fillText("THE STACK", 20, 42); }), toneMapped: false }), 0, 2.0, .415, rg, { cast: false });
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
  const hemi = new THREE.HemisphereLight("#9fb0bf", "#141414", .85); scene.add(hemi); roomLights.push({ l: hemi, base: .85 });
  light(new THREE.PointLight("#cfd8e0", 1.2, 9, 1.4), 0, 2.6, 2.4);
  const key = new THREE.SpotLight("#ffffff", 14, 9, .7, .6, 1.6); key.target.position.set(0, .8, -.9); scene.add(key.target); light(key, 0, 3.3, .2);
  key.castShadow = true; key.shadow.mapSize.set(innerWidth < 700 ? 1024 : 2048, innerWidth < 700 ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02;

  /* markers + pickables */
  for (const id of IN3D) {
    hotMeshes[id].traverse(o => { if (o.isMesh) { o.userData.hot = id; pickables.push(o); } });
    const m = new THREE.Group(); m.position.fromArray(HOT[id].marker); const opt = OPTIONAL.includes(id);
    const onTop = { toneMapped: false, depthTest: false, transparent: true, opacity: opt ? .45 : 1 };
    const col = id === "send" ? new THREE.Color("#555") : glow("#ededed", opt ? 1 : 1.5);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(opt ? .03 : .045, 16, 12), new THREE.MeshBasicMaterial({ color: col, ...onTop }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(opt ? .06 : .095, .006, 8, 40), new THREE.MeshBasicMaterial({ color: col, ...onTop })); ring.rotation.x = Math.PI / 2;
    dot.renderOrder = ring.renderOrder = 10; m.add(dot, ring); m.userData = { dot, ring, base: m.position.y, phase: rnd() * 6 }; scene.add(m); markers[id] = m;
    dot.userData.hot = id; pickables.push(dot);
  }

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.rotateSpeed = .5;
  controls.minDistance = 1.2; controls.maxDistance = 6.5; controls.minPolarAngle = .6; controls.maxPolarAngle = 1.62;
  controls.minAzimuthAngle = -1.15; controls.maxAzimuthAngle = 1.05; controls.target.copy(HOME.target); controls.enabled = false;
  camera.position.set(0, 1.6, -3.2); camera.lookAt(0, 1.6, -4.4);
  setLoad(1); renderer.setAnimationLoop(animate);
}

function drawCaption(g, w, h, id){
  const ok = id === "proofs" ? done.has("proofs") : seenOpt.has(id), [l, r] = CAPTION[id];
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#222"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  g.textBaseline = "middle"; g.font = `30px ${MONO}`; g.fillStyle = "#a1a1a1"; g.fillText(l, 30, h / 2);
  g.textAlign = "right"; g.fillStyle = ok ? GO : "#6f6f6f"; g.fillText(ok ? (id === "proofs" ? "✓ APPROVED" : "✓ SEEN") : r, w - 64, h / 2); g.textAlign = "left";
  g.fillStyle = ok ? GO : "#3a3a3a"; g.beginPath(); g.arc(w - 36, h / 2, 9, 0, 7); g.fill();
}
function drawTicker(g, w, h){
  const left = secondsLeft();
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2d2d2d"; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
  g.textBaseline = "middle"; g.font = `30px ${MONO}`; g.fillStyle = "#6f6f6f";
  g.fillText(sent ? "BLACK FRIDAY · DELIVERED" : scheduled ? "✓ SCHEDULED · FRI 00:00" : "BLACK FRIDAY SEND · FRI 00:00", 28, h / 2);
  g.textAlign = "right"; g.fillStyle = sent || scheduled || allChecked() ? GO : "#ededed";
  g.fillText(sent ? "ON TIME" : countdownText(), w - 28, h / 2); g.textAlign = "left";
}
function setLamps(){
  if (!gl) return;
  CHECKS.forEach((id, i) => { const on = done.has(id); lamps[i].color.set(on ? GO : "#2a2a2a"); lamps[i].emissive.set(on ? GO : "#000000"); lamps[i].emissiveIntensity = on ? 4 : 1; });
  if (allChecked()) { buttonCap.color.set(GO); buttonCap.emissive.set(GO); buttonCap.emissiveIntensity = 1.6; const m = markers.send; m.userData.dot.material.color.copy(glow(GO, 2.2)); m.userData.ring.material.color.copy(glow(GO, 2.2)); }
}
function markVisited(id){ if (captionTex[id]) redraw(captionTex[id]); const m = markers[id]; if (!m) return; m.userData.dot.material.color.copy(glow(GO, 2)); m.userData.ring.material.color.copy(glow(GO, 2)); m.scale.setScalar(.6); if (SCREENS[id] && !CHECKS.includes(id)) drawScreen(id); }

/* particle bursts and the stream of messages */
function burst(id){
  if (!gl || reduce) return; const s = SCREENS[id]; const n = 90, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos[i * 3] = s.x + (rnd() - .5) * s.w * .7; pos[i * 3 + 1] = s.y + (rnd() - .5) * s.h * .7; pos[i * 3 + 2] = s.z + .05; vel.push(new THREE.Vector3((rnd() - .5) * 1.4 - Math.sin(s.a) * .6, (rnd() - .3) * 1.4, (.6 + rnd() * 1.6) * Math.cos(s.a))); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: glow(GO, 2.5), size: .035, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  scene.add(pts); fx.push({ pts, vel, start: now(), life: 1.1, kind: "burst" });
}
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
  return new Promise(res => { if (!gl) return res(); controls.enabled = false;
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...target), start: now(), dur: reduce ? 1 : dur * 1000, res }; });
}
function flyHome(){ return flyTo(HOME.pos.toArray(), HOME.target.toArray(), 1.0).then(() => { if (gl && !current && !sending) controls.enabled = true; }); }
// frame a screen straight on, leaving room for the HUD above and the game bar below
function gameFocus(id){
  const s = SCREENS[id], tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), asp = innerWidth / innerHeight;
  const topPad = innerWidth < 640 ? 64 : 60, botPad = innerWidth < 640 ? 170 : 92, fitH = innerHeight - topPad - botPad, fitW = innerWidth - 24;
  const d = Math.max((s.h / 2) / tv * (innerHeight / fitH), (s.w / 2) / (tv * asp) * (innerWidth / fitW)) * 1.03;
  const dy = 1 - 2 * (topPad + fitH / 2) / innerHeight, off = dy * d * tv, nx = -Math.sin(s.a), nz = Math.cos(s.a);
  return [[s.x + nx * d, s.y - off, s.z + nz * d], [s.x, s.y - off, s.z]];
}
function clearCurrent(){ hideAll(); current = null; mode = null; if (location.hash) history.replaceState(null, "", location.pathname + location.search); }
async function go(id){
  if (sending || !HOT[id]) return;
  if (!gl) { if (id === "send") return allChecked() || sent ? launch() : toast("Not yet", "Review the build and proof it first."); return openPanel(id); }
  if (id === "send" && !sent) {
    if (!allChecked()) { const left = CHECKS.filter(c => !done.has(c)).map(c => OBJ[c][0].toLowerCase()); toast("Not yet", `First: ${left.join(" and ")}.`); sfx.wrong(); clearCurrent(); flyTo(...HOT.send.focus, .9).then(() => setTimeout(() => !current && !sending && flyHome(), 900)); return; }
    clearCurrent(); return launch();
  }
  if (HOT[id].noObj) { hideTip(); sfx.click(); return openPanel(id); }
  if (current) hideAll();
  hideTip(); sfx.click();
  if (CHECKS.includes(id)) { await flyTo(...gameFocus(id), 1.1); enterGame(id); }
  else { await flyTo(...HOT[id].focus, 1.1); openPanel(id); }
}
function openDirect(id){ if (sending) return; if (id === "send") { hideTip(); openPanel("send"); } else go(id); }

/* ================= the send ================= */
function showFeed(i){ const [k, body] = FEED[i]; const d = document.createElement("div"); d.className = "msg"; d.innerHTML = `<small>${k}</small>${body}`; $("feed").appendChild(d); requestAnimationFrame(() => d.classList.add("on")); sfx.sel(); }
function clearFeed(){ $("feed").querySelectorAll(".msg").forEach(m => m.classList.remove("on")); setTimeout(() => { $("feed").innerHTML = ""; }, 500); }
async function launch(){
  sending = true; hideTip(); setObjMin(true); $("gamebar").hidden = true;
  if (gl) {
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
    const startLeft = secondsLeft(), f0 = now(), FF = reduce ? 120 : 4600; let lastHour = -1;
    await new Promise(res => { const step = () => { const k = Math.min(1, (now() - f0) / FF), e = k * k * (3 - 2 * k);
        ffLeft = 3 + (startLeft - 3) * (1 - e); const c = clockAt(ffLeft);
        redraw(t, (g, w, h) => drawFastForward(g, w, h, c)); redraw(tickerTex, drawTicker);
        const dl = daylight(c.h + c.m / 60); if (dayMat) dayMat.opacity = dl;
        roomLights.forEach(r => { if (r.l.isHemisphereLight) r.l.intensity = r.base * (.55 + .45 * dl); });
        if (c.h !== lastHour) { lastHour = c.h; if (c.h % 3 === 0) sfx.click(); }
        if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
    for (const n of [3, 2, 1]) { ffLeft = n; redraw(tickerTex, drawTicker); redraw(t, (g, w, h) => drawSendScreen(g, w, h, "count", n)); sfx.beep(); await wait(700); }
    ffLeft = 0; redraw(tickerTex, drawTicker);
    startSendFx(); sfx.whoosh();
    const t0 = now(), dur = reduce ? 100 : 3200; let shown = 0;
    await new Promise(res => { const step = () => { const k = Math.min(1, (now() - t0) / dur); redraw(t, (g, w, h) => drawSendScreen(g, w, h, k < 1 ? "send" : "done", ease(k)));
      const want = Math.floor(k * (FEED.length + .4)); while (shown < Math.min(want, FEED.length)) showFeed(shown++);
      if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
    sfx.big();
  } else { scheduled = true; for (let i = 0; i < FEED.length; i++) showFeed(i); }
  sent = true; ffLeft = null; roomLights.forEach(r => { if (r.l.isHemisphereLight) r.l.intensity = r.base * .7; }); if (gl) redraw(tickerTex, drawTicker);
  await wait(1600); clearFeed();
  if (gl) for (const id in SCREENS) drawScreen(id);
  sending = false; $("sendItem").classList.add("done");
  openPanel("send");
}

/* ================= frame loop ================= */
let lastTick = 0, lastLed = 0;
function animate(t){
  if (fly) { const k = Math.min(1, (now() - fly.start) / fly.dur), e = ease(k); camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(controls.target); if (k >= 1) { const r = fly.res; fly = null; r(); } }
  else if (controls.enabled) controls.update();
  const s = t / 1000;
  placeLabels();
  for (const id in markers) { const m = markers[id]; m.visible = mode !== "game"; m.position.y = m.userData.base + Math.sin(s * 2 + m.userData.phase) * .025; const sc = 1 + Math.sin(s * 3 + m.userData.phase) * .15; m.userData.ring.scale.set(sc, sc, sc); }
  if (!sending) for (const id in animUntil) { if (animUntil[id] > now()) drawScreen(id); else if (animUntil[id]) { animUntil[id] = 0; drawScreen(id); } }
  if (allChecked() && !sent && buttonCap && !reduce && !sending) buttonCap.emissiveIntensity = 1.4 + Math.sin(s * 5) * .9;
  if (buttonCover && buttonCover.userData.open) { const k = Math.min(1, (now() - buttonCover.userData.open) / 600); buttonCover.rotation.x = -1.9 * ease(k); }
  if (t - lastTick > 1000) { lastTick = t; redraw(tickerTex, drawTicker); }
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
for (const id of IN3D) { const b = document.createElement("button"); b.className = "lbl" + (OPTIONAL.includes(id) ? " opt" : ""); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.innerHTML = `<i></i><span>${HOT[id].label}</span>`; b.addEventListener("click", () => go(id)); labelsEl.appendChild(b); labelEls[id] = b; }
const _v = new THREE.Vector3(), _c = new THREE.Vector3();
function placeLabels(){
  const show = !current && !fly && !sending && labelsEl.dataset.on === "1";
  labelsEl.classList.toggle("on", show); if (!show) return;
  const W = innerWidth, H = innerHeight, objR = $("obj").getBoundingClientRect(), top = 96, right = W - 14, bottom = H - (W < 640 ? 24 : 56); const placed = [];
  for (const id of IN3D) {
    const el = labelEls[id], seen = id === "send" ? sent : CHECKS.includes(id) ? done.has(id) : seenOpt.has(id);
    el.classList.toggle("seen", seen); el.classList.toggle("go", id === "send" && allChecked()); if (seen) continue;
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
function screenPoint(e, id){ setPtr(e); const hit = ray.intersectObject(screenMesh[id], false)[0]; if (!hit || !hit.uv) return null; const s = SCREENS[id]; return { x: hit.uv.x * s.cw, y: (1 - hit.uv.y) * s.ch }; }
function regionAt(id, p){ return p && regions[id].find(r => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h); }
function setGlow(id, on){ const g = hotMeshes[id]; if (!g) return; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.material !== buttonCap) o.material.emissive.set(on ? "#3a3a3a" : "#000000"); }); }
function hideTip(){ $("tip").style.display = "none"; if (hover) { setGlow(hover, false); hover = null; } document.body.style.cursor = ""; }
function onMove(e){
  if (!gl || fly || sending || e.pointerType === "touch") return;
  if (mode === "game") { const r = regionAt(current, screenPoint(e, current)); document.body.style.cursor = r && !(current === "proofs" && done.has("proofs")) ? "pointer" : "crosshair"; return; }
  if (current) return;
  const id = pick(e), tip = $("tip");
  if (id !== hover) { if (hover) setGlow(hover, false); hover = id; if (id) setGlow(id, true); }
  if (id) { const sub = id === "send" ? (sent ? "Delivered" : allChecked() ? "Both checks green. Schedule it." : `${done.size} of 2 checks done`) : HOT[id].sub;
    tip.innerHTML = `${HOT[id].label}<small>${sub}</small>`; tip.style.display = "block"; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; document.body.style.cursor = "pointer"; }
  else { tip.style.display = "none"; document.body.style.cursor = ""; }
}
function onUp(e){
  if (!downAt || fly || sending) { downAt = null; return; } const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (moved > 8) return;
  if (mode === "game") { const p = screenPoint(e, current); if (!p) return; if (current === "build") { const r = regionAt("build", p); if (r) pickSub(r.sub); } else proofClick(p.x, p.y); return; }
  if (current) return; const id = pick(e); if (id) go(id);
}

/* ================= start ================= */
const startId = HOT[location.hash.slice(1)] ? location.hash.slice(1) : location.hash === "#contact" ? "send" : null;
if (startId) history.replaceState(null, "", location.pathname + location.search);
let ready = false, wantEnter = false, entered = false;
async function enter(){
  if (entered) return; entered = true; T0 = now();
  if (SND.on && sndInit()) { SND.ctx.resume?.(); humStart(); }
  $("intro").classList.add("gone"); ["hudL", "hudR", "hint"].forEach(id => $(id).hidden = false);
  if (!gl) { if (startId) openDirect(startId); return; }
  sfx.whoosh();
  await flyTo(HOME.pos.toArray(), HOME.target.toArray(), reduce || startId ? .01 : 2.6);
  controls.enabled = true; labelsEl.dataset.on = "1";
  if (startId) openDirect(startId); else toast("Tuesday. Launch is Friday, 00:00", "Review the build, proof it, then schedule it.");
}
$("enter").addEventListener("click", () => { if (ready || !gl) enter(); else { wantEnter = true; $("enter").textContent = "Powering up…"; } });

if (gl) {
  build().then(() => { ready = true; $("load").textContent = "Room ready"; if (wantEnter || startId) enter(); composer.render(); })
    .catch(err => { console.error(err); gl = false; $("nogl").classList.add("on"); });
  const cv = renderer.domElement;
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", onUp);
  addEventListener("resize", () => { if (!camera) return; camera.aspect = innerWidth / innerHeight; camera.fov = fovFor(); camera.updateProjectionMatrix(); setHome(); renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); if (mode === "game" && !fly) flyTo(...gameFocus(current), .4); });
} else { $("load").textContent = ""; if (startId) enter(); }
