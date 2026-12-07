import * as THREE from "three";
import { OrbitControls } from "../assets/vendor/three/OrbitControls.js";

const $ = id => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const setLoad = p => { $("loadbar").style.width = Math.round(p * 100) + "%"; };
const GO = "#3dff8f";

/* ---------------- layout of the room ---------------- */
// five screens on an arc around a point in front of the console
const ARC = { cx: 0, cz: 0.4, r: 4.8 };
const SCREENS = {
  owner:    { a: -0.82, w: 1.7, h: 1.05, y: 1.75 },
  segments: { a: -0.42, w: 2.0, h: 1.2,  y: 1.8 },
  build:    { a: 0,     w: 3.0, h: 1.7,  y: 1.9 },
  proofs:   { a: 0.42,  w: 2.0, h: 1.2,  y: 1.8 },
  results:  { a: 0.82,  w: 1.7, h: 1.05, y: 1.75 }
};
for (const k in SCREENS) { const s = SCREENS[k]; s.x = ARC.cx + ARC.r * Math.sin(s.a); s.z = ARC.cz - ARC.r * Math.cos(s.a); }
const screenFocus = k => { const s = SCREENS[k]; const nx = -Math.sin(s.a), nz = Math.cos(s.a), d = s.w * 1.05 + 0.6; return [[s.x + nx * d, 1.7, s.z + nz * d], [s.x, s.y - 0.05, s.z]]; };
const screenMarker = k => { const s = SCREENS[k]; return [s.x - Math.sin(s.a) * .08, s.y + s.h / 2 + .2, s.z + Math.cos(s.a) * .08]; };

const RACK = { x: 5.1, z: 0.1 }, PRINTER = { x: -5.0, z: 0.3 }, BUTTON = { x: 0, y: .86, z: -.52 };

/* ---------------- content ---------------- */
const HOT = {
  owner:    { label: "Send owner",     sub: "Profile & experience",      panel: "p-owner",    focus: screenFocus("owner"),    marker: screenMarker("owner") },
  segments: { label: "Segment logic",  sub: "How I start a CRM program", panel: "p-segments", focus: screenFocus("segments"), marker: screenMarker("segments") },
  build:    { label: "The builds",     sub: "Work you can try",          panel: "p-build",    focus: screenFocus("build"),    marker: screenMarker("build") },
  proofs:   { label: "Proofs",         sub: "How a build goes to launch", panel: "p-proofs",  focus: screenFocus("proofs"),   marker: screenMarker("proofs") },
  results:  { label: "Last campaigns", sub: "Results, as reported",      panel: "p-results",  focus: screenFocus("results"),  marker: screenMarker("results") },
  stack:    { label: "The stack",      sub: "Toolbox & AI",              panel: "p-stack",    focus: [[3.2, 1.55, 1.1], [RACK.x, 1.15, RACK.z]], marker: [RACK.x - .1, 2.35, RACK.z] },
  resume:   { label: "Printer",        sub: "Résumé",                    panel: "p-resume",   focus: [[-3.3, 1.45, 1.3], [PRINTER.x, .9, PRINTER.z]], marker: [PRINTER.x + .05, 1.35, PRINTER.z] },
  send:     { label: "Send",           sub: "Press when every check is green", panel: "p-send", focus: [[0, 1.5, .75], [0, .82, -.7]], marker: [BUTTON.x, BUTTON.y + .2, BUTTON.z] }
};
const CHECKS = ["owner", "segments", "build", "proofs", "results", "stack", "resume"];
const ALL = [...CHECKS, "send"];
const OBJ_TEXT = { owner: "Confirm the send owner", segments: "Check the segment logic", build: "Review the builds", proofs: "Approve the proofs", results: "Read last campaigns' results", stack: "Check the stack", resume: "Print the run sheet", send: "Press send" };

const SPREADS = [
  { tab: "What I own",
    l: `<h5>End to end</h5><ul><li><b>The logic.</b> Segmentation, eligibility rules and personalisation, planned before a line of code.</li><li><b>The build.</b> AMPscript, SQL, HTML/CSS and data extensions in Salesforce Marketing Cloud.</li><li><b>The QA.</b> Debug mode on dev data, proofs per segment in Litmus, defaults and rendering checked.</li><li><b>The automation.</b> Journey Builder, Automation Studio, and AI-assisted scripts for the repetitive parts.</li></ul>`,
    r: `<h5>Tonight's checklist</h5><ul><li>Segment logic: how I start a CRM program</li><li>The builds: work you can try</li><li>Proofs: how a build goes to launch</li><li>Last campaigns: results, with their context</li><li>The stack: toolbox and AI</li><li>Printer: résumé</li></ul><h5>Working together</h5><p>Based in Curitiba, Brazil, working remotely with teams in the US and Brazil.</p>` },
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

/* ---------------- UI wiring (works without WebGL) ---------------- */
const done = new Set(); let pending = null, sent = false, sending = false;
let current = null, slideI = 0, spreadI = 0, typeTimer = null;
const listEl = $("objList");
listEl.innerHTML = CHECKS.map(id => `<li><button data-go="${id}">${OBJ_TEXT[id]}</button></li>`).join("") + `<li class="send"><button data-go="send" id="sendItem">${OBJ_TEXT.send}</button></li>`;
listEl.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
const objH = $("objH");
function setObjMin(min){ $("obj").classList.toggle("min", min); objH.setAttribute("aria-expanded", String(!min)); }
objH.addEventListener("click", () => setObjMin(!$("obj").classList.contains("min")));
objH.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); objH.click(); } });
setObjMin(innerWidth < 640);

function toast(big, small, ok){ $("toastB").textContent = big; $("toastS").textContent = small; const t = $("toast"); t.classList.toggle("ok", !!ok); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2400); }
const allChecked = () => CHECKS.every(id => done.has(id));
function complete(id){
  if (!CHECKS.includes(id) || done.has(id)) return; done.add(id);
  listEl.querySelector(`[data-go="${id}"]`).classList.add("done");
  $("objN").textContent = `${done.size}/${CHECKS.length}`;
  $("ck-" + id).textContent = "✓ checked";
  if (allChecked()) { $("sendItem").classList.add("ready"); pending = ["All checks green", "The send button is unlocked."]; }
  else pending = [OBJ_TEXT[id], `${done.size} of ${CHECKS.length} checks done`];
  setScreenChecked(id); setLamps(); markVisited(id);
}

function renderSpread(){
  const s = SPREADS[spreadI];
  $("spread").innerHTML = `<div>${s.l}</div><div>${s.r}</div>`;
  $("otabs").innerHTML = SPREADS.map((x, i) => `<button data-t="${i}" class="${i === spreadI ? "on" : ""}">${x.tab}</button>`).join("");
  $("odots").textContent = `${spreadI + 1} / ${SPREADS.length}`;
  $("oprev").disabled = spreadI === 0; $("onext").disabled = spreadI === SPREADS.length - 1;
}
$("otabs").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { spreadI = +b.dataset.t; renderSpread(); } });
$("oprev").addEventListener("click", () => { if (spreadI > 0) { spreadI--; renderSpread(); } });
$("onext").addEventListener("click", () => { if (spreadI < SPREADS.length - 1) { spreadI++; renderSpread(); } });

function renderSlide(){
  $("slide").innerHTML = SLIDES[slideI];
  $("sdots").textContent = `${slideI + 1} / ${SLIDES.length}`;
  $("sprev").disabled = slideI === 0; $("snext").disabled = slideI === SLIDES.length - 1;
}
$("sprev").addEventListener("click", () => { if (slideI > 0) { slideI--; renderSlide(); } });
$("snext").addEventListener("click", () => { if (slideI < SLIDES.length - 1) { slideI++; renderSlide(); } });

function startTyping(){
  clearInterval(typeTimer); const el = $("typed"); let i = 0; el.textContent = "";
  if (reduce) { el.textContent = TYPED; return; }
  typeTimer = setInterval(() => { i += 3; el.textContent = TYPED.slice(0, i); if (i >= TYPED.length) clearInterval(typeTimer); }, 16);
}
$("skipType").addEventListener("click", () => { clearInterval(typeTimer); $("typed").textContent = TYPED; });
$("copyMail").addEventListener("click", async () => { try { await navigator.clipboard.writeText("gabr.oliveira@icloud.com"); $("copied").textContent = "Copied."; } catch { $("copied").textContent = "Copy the address on the left."; } });

function setSendCopy(){
  if (sent) { $("sendEyebrow").innerHTML = "00:00:00 · <b>delivered</b>"; $("sendBig").innerHTML = "Sent. <span>Zero errors.</span>"; $("sendStats").hidden = false; }
  else { $("sendEyebrow").innerHTML = `${countdownText()} · <b>line open</b>`; $("sendBig").innerHTML = "Let's talk. <span>Before midnight.</span>"; $("sendStats").hidden = true; }
}
function openPanel(id){
  $("toast").classList.remove("on");
  const replacing = !!current; current = id; const h = HOT[id];
  if (location.hash !== "#" + id) history[replacing || history.state?.panel ? "replaceState" : "pushState"]({ panel: id }, "", "#" + id);
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === h.panel));
  $("ov").classList.add("on"); $("ovTitle").textContent = h.label;
  if (id === "owner") renderSpread();
  if (id === "build") renderSlide();
  if (id === "resume") startTyping();
  if (id === "send") setSendCopy();
  complete(id);
  const x = document.querySelector(`#${h.panel} .x`); if (x) x.focus({ preventScroll: true });
}
function requestClose(){ if (!current) return; if (history.state?.panel) history.back(); else closePanel(); }
function closePanel(){
  if (!current) return; const was = current; current = null; clearInterval(typeTimer);
  $("ov").classList.remove("on"); document.querySelectorAll(".panel").forEach(p => p.classList.remove("on"));
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (done.size === 1) setObjMin(true);
  flyHome().then(() => { if (pending) { toast(pending[0], pending[1], true); pending = null; } });
  const b = listEl.querySelector(`[data-go="${was}"]`); if (b) b.focus({ preventScroll: true });
}
addEventListener("popstate", e => { const id = e.state?.panel || location.hash.slice(1); if (HOT[id]) { if (current !== id) openDirect(id); } else closePanel(); });
$("ov").addEventListener("click", e => { if (e.target.closest("[data-close]") || e.target === $("ov")) requestClose(); });
$("overview").addEventListener("click", () => { if (current) requestClose(); else flyHome(); });
$("contactChip").addEventListener("click", () => openDirect("send"));
addEventListener("keydown", e => {
  if (e.key === "Escape") requestClose();
  if (current === "owner") { if (e.key === "ArrowRight") $("onext").click(); if (e.key === "ArrowLeft") $("oprev").click(); }
  if (current === "build") { if (e.key === "ArrowRight") $("snext").click(); if (e.key === "ArrowLeft") $("sprev").click(); }
});

/* countdown to midnight, ticking for real from 00:56:00 */
const T0 = performance.now(), WINDOW = 56 * 60;
function secondsLeft(){ return sent ? 0 : Math.max(0, WINDOW - Math.floor((performance.now() - T0) / 1000)); }
function countdownText(){ const s = secondsLeft(); const p = n => String(n).padStart(2, "0"); return `T-${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; }

/* ---------------- 3D ---------------- */
let renderer, scene, camera, controls, gl = true;
const pickables = [], markers = {}, hotMeshes = {}, screenTex = {}, screenMats = {};
let lamps = [], buttonCap, buttonCover, tickerTex, rackLeds, sendFx = null;
const portrait = () => innerWidth / innerHeight < 0.8;
const fovFor = () => portrait() ? 78 : innerWidth < 700 ? 64 : 52;
const HOME = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
function setHome(){ if (portrait()) { HOME.pos.set(0, 2.3, 4.6); HOME.target.set(0, 1.35, -2.4); } else { HOME.pos.set(0, 1.75, 3.0); HOME.target.set(0, 1.55, -2.6); } }
setHome();

try { renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true, powerPreference: "high-performance" }); } catch (err) { gl = false; }
if (!gl || !renderer.getContext()) { gl = false; $("nogl").classList.add("on"); }

function canvasTex(w, h, draw){
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { c, g, draw }; return t;
}
function redraw(t, draw){ const { c, g } = t.userData; g.clearRect(0, 0, c.width, c.height); (draw || t.userData.draw)(g, c.width, c.height); t.needsUpdate = true; }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const M = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: .6, metalness: 0 }, o));
function add(geo, mat, x, y, z, parent, opts = {}){
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast !== false; m.receiveShadow = true;
  if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  (parent || scene).add(m); return m;
}
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const C = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);
function hotGroup(id){ const g = new THREE.Group(); g.userData.hot = id; scene.add(g); hotMeshes[id] = g; return g; }

/* screen UIs, drawn on canvas: monochrome with one signal green */
const photo = new Image(); photo.src = "../assets/img/gabrielly-balao.jpg";
const MONO = "ui-monospace, Menlo, Consolas, monospace", SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const SCREEN_TITLE = { owner: "01 · SEND OWNER", segments: "02 · SEGMENT LOGIC", build: "03 · THE BUILDS", proofs: "04 · PROOFS", results: "05 · LAST CAMPAIGNS" };
function frame(g, w, h, id, checked){
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#2d2d2d"; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = "#141414"; g.fillRect(8, 8, w - 16, 64);
  g.font = `28px ${MONO}`; g.textBaseline = "middle"; g.fillStyle = "#a1a1a1"; g.fillText(SCREEN_TITLE[id], 32, 40);
  g.textAlign = "right"; g.fillStyle = checked ? GO : "#6f6f6f"; g.fillText(checked ? "✓ CHECKED" : "○ PENDING", w - 32, 40); g.textAlign = "left";
}
const DRAW = {
  owner(g, w, h, ck){ frame(g, w, h, "owner", ck);
    if (photo.complete && photo.naturalWidth) { const s = Math.min(photo.naturalWidth, photo.naturalHeight * .9); g.drawImage(photo, (photo.naturalWidth - s) / 2, photo.naturalHeight * .08, s, s, 40, 104, 250, 250); } else { g.fillStyle = "#1a1a1a"; g.fillRect(40, 104, 250, 250); }
    g.strokeStyle = "#2d2d2d"; g.strokeRect(40, 104, 250, 250);
    g.fillStyle = "#6f6f6f"; g.font = `24px ${MONO}`; g.fillText("OWNER", 330, 130);
    g.fillStyle = "#ededed"; g.font = `500 60px ${SANS}`; g.fillText("Gabrielly", 326, 196); g.fillText("Balão", 326, 258);
    g.fillStyle = "#a1a1a1"; g.font = `28px ${SANS}`; g.fillText("CRM & Marketing Operations", 330, 314);
    g.font = `24px ${MONO}`; g.fillStyle = "#6f6f6f"; g.fillText("8+ YRS · SFMC · AMPSCRIPT · SQL", 40, 420); g.fillText("CURITIBA, BRAZIL · REMOTE", 40, 460);
    g.fillStyle = ck ? GO : "#2d2d2d"; g.fillRect(40, 520, w - 80, 8); },
  segments(g, w, h, ck){ frame(g, w, h, "segments", ck);
    const rows = [["ENGAGED · 90D", .72], ["VIP", .28], ["CARDHOLDERS", .41], ["CREDIT ≥ $50", .53], ["NO FIRST NAME", .09]];
    rows.forEach(([t, v], i) => { const y = 130 + i * 86; g.fillStyle = "#a1a1a1"; g.font = `26px ${MONO}`; g.fillText(t, 40, y); g.fillStyle = "#1f1f1f"; g.fillRect(40, y + 22, w - 80, 22); g.fillStyle = i === 4 ? "#6f6f6f" : "#ededed"; g.fillRect(40, y + 22, (w - 80) * v, 22); });
    g.fillStyle = "#6f6f6f"; g.font = `22px ${MONO}`; g.fillText("ILLUSTRATIVE · DATA BEFORE TACTICS", 40, h - 40); },
  build(g, w, h, ck){ frame(g, w, h, "build", ck);
    const ex = 60, ey = 110, ew = 420, eh = h - 170;
    g.fillStyle = "#16202b"; g.fillRect(ex, ey, ew, eh);
    const gr = g.createLinearGradient(0, ey, 0, ey + 170); gr.addColorStop(0, "#2a2a2a"); gr.addColorStop(1, "#5a5a5a"); g.fillStyle = gr; g.fillRect(ex, ey, ew, 170);
    g.fillStyle = "#fff"; g.font = `600 30px ${SANS}`; g.textAlign = "center"; g.fillText("Daniel, your extras", ex + ew / 2, ey + 70); g.fillText("are up to 50% off", ex + ew / 2, ey + 110);
    g.fillStyle = "#ededed"; g.fillRect(ex, ey + 170, ew, 40); g.fillStyle = "#111"; g.font = `600 20px ${SANS}`; g.fillText("You have $75.00 in onboard credit", ex + ew / 2, ey + 191); g.textAlign = "left";
    for (let i = 0; i < 4; i++) { g.fillStyle = "#1f2a36"; g.fillRect(ex + 20 + (i % 2) * 196, ey + 236 + Math.floor(i / 2) * 84, 184, 70); }
    const code = [["%%[", 0], ["SET @holder = Lookup(\"Cardholders\",", 0], ["  \"CNSMR_ID\", \"CNSMR_ID\", @cid)", 0], ["SET @obc = AttributeValue(\"OBC\")", 0], ["IF EMPTY(@holder) THEN", 1], ["  ContentBlockByKey(\"card_offer\")", 0], ["ENDIF", 1], ["IF @obc >= 50 THEN", 1], ["  /* credit banner */", 2], ["ENDIF ]%%", 1]];
    code.forEach(([t, k], i) => { g.font = `${k === 1 ? "700 " : ""}26px ${MONO}`; g.fillStyle = k === 2 ? "#6f6f6f" : k === 1 ? "#ffffff" : "#cfcfcf"; g.fillText(t, 530, 140 + i * 44); });
    g.fillStyle = ck ? GO : "#6f6f6f"; g.font = `24px ${MONO}`; g.fillText(ck ? "✓ 2 BUILDS REVIEWED" : "2 BUILDS · AWAITING REVIEW", 530, h - 60); },
  proofs(g, w, h, ck){ frame(g, w, h, "proofs", ck);
    const items = ["CARDHOLDER", "NON-CARDHOLDER", "CREDIT ≥ $50", "NO FIRST NAME", "GMAIL · DARK", "OUTLOOK"];
    items.forEach((t, i) => { const x = 40 + (i % 3) * ((w - 80) / 3), y = 110 + Math.floor(i / 2 / 1.5) * 0 + Math.floor(i / 3) * 230, cw = (w - 80) / 3 - 20;
      g.fillStyle = "#151515"; g.fillRect(x, y, cw, 190); g.fillStyle = "#2a2a2a"; g.fillRect(x + 16, y + 16, cw - 32, 50); g.fillStyle = "#222"; g.fillRect(x + 16, y + 76, cw - 32, 18); g.fillRect(x + 16, y + 102, (cw - 32) * .7, 18);
      g.font = `20px ${MONO}`; g.fillStyle = "#a1a1a1"; g.fillText(t, x + 16, y + 150); g.fillStyle = ck ? GO : "#6f6f6f"; g.fillText(ck ? "✓ LITMUS" : "○ LITMUS", x + 16, y + 176); }); },
  results(g, w, h, ck){ frame(g, w, h, "results", ck);
    [["+39%", "BFCM ORDERS YOY"], ["900K+", "SENDS A MONTH"], ["~97%", "DELIVERABILITY"], ["~10 MIN", "DATA PREP, FROM 3–4 H"]].forEach(([b, s], i) => { const x = 40 + (i % 2) * (w / 2 - 20), y = 120 + Math.floor(i / 2) * 210;
      g.fillStyle = "#ededed"; g.font = `500 92px ${SANS}`; g.fillText(b, x, y + 70); g.fillStyle = "#a1a1a1"; g.font = `24px ${MONO}`; g.fillText(s, x + 4, y + 130); });
    g.fillStyle = "#6f6f6f"; g.font = `22px ${MONO}`; g.fillText("AS REPORTED · REBAG, ROYAL CARIBBEAN GROUP", 40, h - 40); }
};
function drawSendScreen(g, w, h, phase, p){
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = GO; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
  g.textAlign = "center"; g.textBaseline = "middle";
  if (phase === "count") { g.fillStyle = "#ededed"; g.font = `500 300px ${SANS}`; g.fillText(String(p), w / 2, h / 2 + 10); g.fillStyle = "#6f6f6f"; g.font = `30px ${MONO}`; g.fillText("SENDING IN", w / 2, 90); }
  else { g.fillStyle = GO; g.font = `30px ${MONO}`; g.fillText(phase === "done" ? "✓ DELIVERED · 0 ERRORS" : "SENDING…", w / 2, 110);
    g.fillStyle = "#ededed"; g.font = `500 140px ${SANS}`; g.fillText(`${Math.round(p * 100)}%`, w / 2, h / 2);
    g.fillStyle = "#1f1f1f"; g.fillRect(120, h - 150, w - 240, 18); g.fillStyle = GO; g.fillRect(120, h - 150, (w - 240) * p, 18);
    g.fillStyle = "#6f6f6f"; g.font = `24px ${MONO}`; g.fillText("EVERY SEGMENT PROOFED · DEFAULTS SET", w / 2, h - 90); }
  g.textAlign = "left"; g.textBaseline = "alphabetic";
}

async function build(){
  setLoad(.15);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.background = new THREE.Color("#060606");
  scene.fog = new THREE.Fog("#060606", 8, 22);
  camera = new THREE.PerspectiveCamera(fovFor(), innerWidth / innerHeight, .05, 60);

  /* room */
  const Wd = 12, D = 10, H = 3.4;
  const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#101010"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1b1b1b"; g.lineWidth = 2; for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(6, 5);
  add(new THREE.PlaneGeometry(Wd, D), M({ map: floorTex, roughness: .35, metalness: .2 }), 0, 0, -.5, null, { rx: -Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(Wd, D), M({ color: "#0d0d0d", roughness: 1 }), 0, H, -.5, null, { rx: Math.PI / 2, cast: false });
  const wall = M({ color: "#1a1a1a", roughness: .9 });
  add(new THREE.PlaneGeometry(Wd, H), wall, 0, H / 2, -5.5, null, { cast: false });
  add(new THREE.PlaneGeometry(D, H), wall, -Wd / 2, H / 2, -.5, null, { ry: Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(D, H), wall, Wd / 2, H / 2, -.5, null, { ry: -Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(Wd, H), wall, 0, H / 2, 4.5, null, { ry: Math.PI, cast: false });
  // ceiling light strips
  for (let i = -1; i <= 1; i++) add(B(.06, .02, 5), new THREE.MeshBasicMaterial({ color: "#3a3a3a" }), i * 2.2, H - .01, -1.5, null, { cast: false });
  setLoad(.3);

  /* screen wall */
  const bezel = M({ color: "#0a0a0a", roughness: .4, metalness: .3 });
  for (const id in SCREENS) {
    const s = SCREENS[id], g = hotGroup(id); g.position.set(s.x, s.y, s.z); g.rotation.y = -s.a;
    add(B(s.w + .08, s.h + .08, .06), bezel, 0, 0, -.04, g);
    screenTex[id] = canvasTex(1024, Math.round(1024 * s.h / s.w), (gg, w, h) => DRAW[id](gg, w, h, false));
    screenMats[id] = new THREE.MeshBasicMaterial({ map: screenTex[id], toneMapped: false });
    add(new THREE.PlaneGeometry(s.w, s.h), screenMats[id], 0, 0, 0, g, { cast: false });
    add(C(.03, .03, s.y - s.h / 2, 12), bezel, 0, -(s.y) / 2 - s.h / 4 + .02, -.08, g);
    const l = new THREE.PointLight("#dfe7ef", id === "build" ? 1.6 : 1.0, 3.6, 1.8); l.position.set(s.x - Math.sin(s.a) * .6, s.y - .2, s.z + Math.cos(s.a) * .6); scene.add(l);
  }
  photo.onload = () => { if (screenTex.owner) redraw(screenTex.owner, (g, w, h) => DRAW.owner(g, w, h, done.has("owner"))); };
  // countdown ticker above the wall
  tickerTex = canvasTex(1024, 96, (g, w, h) => drawTicker(g, w, h));
  add(new THREE.PlaneGeometry(3.4, .32), new THREE.MeshBasicMaterial({ map: tickerTex, toneMapped: false }), 0, 3.02, -4.38, null, { cast: false });
  setLoad(.5);

  /* console */
  const deskMat = M({ color: "#262626", roughness: .45, metalness: .2 }), top = M({ color: "#2e2e2e", roughness: .3, metalness: .1 });
  add(B(3.8, .06, 1.0), top, 0, .78, -.9);
  add(B(3.8, .72, .06), deskMat, 0, .39, -1.37);
  [-1.85, 1.85].forEach(x => add(B(.06, .75, .95), deskMat, x, .375, -.9));
  // monitors
  [[-1.15, .25], [1.15, -.25]].forEach(([x, r], i) => { const mg = new THREE.Group(); mg.position.set(x, .81, -1.15); mg.rotation.y = r; scene.add(mg);
    add(B(.74, .44, .03), bezel, 0, .32, 0, mg); add(C(.02, .02, .1, 10), bezel, 0, .05, -.03, mg); add(B(.22, .015, .15), bezel, 0, .008, -.02, mg);
    const t = canvasTex(512, 300, (g, w, h) => { g.fillStyle = "#0e0e0e"; g.fillRect(0, 0, w, h); g.font = `18px ${MONO}`; const lines = i ? ["journey  BF_PRESALE_V3", "entry    DE_BF_AUDIENCE", "status   scheduled 00:00", "throttle off", "", "automation  ok", "sql query   ok  1.2s", "import      ok"] : ["SELECT s.SubscriberKey,", "  s.FirstName, c.OBC", "FROM DE_Audience s", "LEFT JOIN Cardholders h", "  ON h.CNSMR_ID = s.ID", "WHERE s.Engaged90 = 1", "", "-- 0 rows with null keys"]; lines.forEach((l, k) => { g.fillStyle = l.includes("ok") ? GO : "#bdbdbd"; g.fillText(l, 22, 40 + k * 32); }); });
    add(new THREE.PlaneGeometry(.7, .41), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, .32, .017, mg, { cast: false }); });
  // keyboard, mug, notes
  add(B(.56, .02, .18), M({ color: "#2a2a2a", roughness: .5 }), .55, .82, -.72, null, { ry: -.05 });
  add(C(.045, .04, .1, 20), M({ color: "#ededed", roughness: .4 }), -.75, .86, -.7);
  const note = (txt, x, z, r) => add(B(.14, .003, .14), M({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#e8e8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `16px ${MONO}`; txt.split("|").forEach((t, i) => g.fillText(t, 10, 34 + i * 24)); }), roughness: .9 }), x, .813, z, null, { ry: r, cast: false });
  note("defaults|set?", -1.35, -.62, .2); note("proof|every|segment", 1.42, -.6, -.15);
  // status lamps: one per check
  lamps = CHECKS.map((id, i) => { const m = M({ color: "#2a2a2a", emissive: "#000000", roughness: .3 }); add(C(.022, .022, .02, 16), m, -.39 + i * .13, .82, -.48, null, { cast: false }); return m; });
  // the send button under a hinged cover
  const sg = hotGroup("send");
  add(B(.32, .05, .26), M({ color: "#2a2a2a", roughness: .4, metalness: .3 }), BUTTON.x, .835, BUTTON.z, sg);
  buttonCap = M({ color: "#3a3a3a", emissive: "#000000", roughness: .35 });
  add(C(.085, .095, .05, 32), buttonCap, BUTTON.x, .885, BUTTON.z, sg);
  const hinge = new THREE.Group(); hinge.position.set(BUTTON.x, .86, BUTTON.z - .13); sg.add(hinge);
  buttonCover = hinge;
  add(B(.3, .1, .26), new THREE.MeshStandardMaterial({ color: "#cfd8d4", transparent: true, opacity: .22, roughness: .05, depthWrite: false }), 0, .05, .13, hinge, { cast: false });
  const deskLamp = new THREE.PointLight("#ffd9a8", 1.4, 3, 1.8); deskLamp.position.set(-1.4, 1.35, -.6); scene.add(deskLamp);
  // chair
  const chair = new THREE.Group(); chair.position.set(1.15, 0, .55); chair.rotation.y = -.7; scene.add(chair); const lea = M({ color: "#161616", roughness: .5 });
  add(B(.56, .09, .52), lea, 0, .5, 0, chair); add(B(.56, .6, .08), lea, 0, .86, .26, chair, { rx: .1 }); add(C(.03, .03, .42), bezel, 0, .26, 0, chair);
  for (let i = 0; i < 5; i++) add(B(.04, .03, .3), bezel, Math.sin(i * 1.256) * .13, .05, Math.cos(i * 1.256) * .13, chair, { ry: i * 1.256 });
  setLoad(.65);

  /* rack: the stack */
  const rg = hotGroup("stack"); rg.position.set(RACK.x, 0, RACK.z); rg.rotation.y = -Math.PI / 2;
  add(B(.7, 2.1, .8), M({ color: "#151515", roughness: .5, metalness: .4 }), 0, 1.05, 0, rg);
  for (let i = 0; i < 9; i++) add(B(.62, .16, .02), M({ color: "#1f1f1f", roughness: .4, metalness: .5 }), 0, .3 + i * .2, .41, rg);
  rackLeds = new THREE.InstancedMesh(B(.022, .022, .01), new THREE.MeshBasicMaterial({ toneMapped: false }), 54);
  const dm = new THREE.Object3D(); for (let i = 0; i < 54; i++) { dm.position.set(-.24 + (i % 6) * .03, .3 + Math.floor(i / 6) * .2, .425); dm.updateMatrix(); rackLeds.setMatrixAt(i, dm.matrix); rackLeds.setColorAt(i, new THREE.Color(rnd() > .3 ? GO : "#555")); }
  rg.add(rackLeds);
  const rackLabel = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#ededed"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = `600 26px ${MONO}`; g.fillText("THE STACK", 20, 42); });
  add(new THREE.PlaneGeometry(.4, .1), new THREE.MeshBasicMaterial({ map: rackLabel, toneMapped: false }), 0, 2.0, .415, rg, { cast: false });
  const rackLight = new THREE.PointLight("#bfffd8", .9, 2.4, 1.8); rackLight.position.set(RACK.x - .9, 1.3, RACK.z); scene.add(rackLight);

  /* printer: the résumé */
  add(B(.9, .05, .6), deskMat, PRINTER.x, .7, PRINTER.z); [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]].forEach(([a, b]) => add(C(.015, .015, .7, 8), bezel, PRINTER.x + a, .35, PRINTER.z + b));
  const pg = hotGroup("resume");
  add(B(.48, .2, .36), M({ color: "#d9d9d6", roughness: .5 }), PRINTER.x, .825, PRINTER.z, pg);
  add(B(.36, .02, .2), M({ color: "#1a1a1a" }), PRINTER.x, .935, PRINTER.z - .04, pg);
  add(B(.3, .004, .32), M({ color: "#f4f4f2", roughness: .9 }), PRINTER.x + .02, .945, PRINTER.z + .2, pg, { rx: -.35, cast: false });
  const prLight = new THREE.PointLight("#ffe7c4", .9, 2.2, 1.8); prLight.position.set(PRINTER.x + .8, 1.4, PRINTER.z + .3); scene.add(prLight);

  /* window on the city at night, behind the printer */
  const city = canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#05070a"); gr.addColorStop(1, "#12161b"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0; while (x < w) { const bw = 50 + rnd() * 110, bh = 120 + rnd() * 300; g.fillStyle = rnd() > .5 ? "#0c0e11" : "#090a0c"; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 14; yy < h - 8; yy += 18) for (let xx = x + 8; xx < x + bw - 8; xx += 14) if (rnd() > .78) { g.fillStyle = rnd() > .9 ? "#9fffc8" : "#d9d2c0"; g.globalAlpha = .35 + rnd() * .5; g.fillRect(xx, yy, 5, 8); g.globalAlpha = 1; }
      x += bw + 3; } });
  add(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: city, toneMapped: false, fog: false }), -5.98, 1.85, -1.6, null, { ry: Math.PI / 2, cast: false });
  [[-1.6 - 1.72, 1.85, .05, 1.8], [-1.6 + 1.72, 1.85, .05, 1.8]].forEach(([z, y, w, h]) => add(B(.06, h, w), bezel, -5.96, y, z));
  add(B(.06, .05, 3.5), bezel, -5.96, 1.85 + .87, -1.6); add(B(.08, .05, 3.5), bezel, -5.95, 1.85 - .87, -1.6);
  setLoad(.8);

  /* lights */
  scene.add(new THREE.HemisphereLight("#9fb0bf", "#141414", .85));
  const front = new THREE.PointLight("#cfd8e0", 1.2, 9, 1.4); front.position.set(0, 2.6, 2.4); scene.add(front);
  const key = new THREE.SpotLight("#ffffff", 14, 9, .7, .6, 1.6); key.position.set(0, 3.3, .2); key.target.position.set(0, .8, -.9); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(innerWidth < 700 ? 1024 : 2048, innerWidth < 700 ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02;

  /* markers + pickables */
  for (const id of ALL) {
    hotMeshes[id].traverse(o => { if (o.isMesh) { o.userData.hot = id; pickables.push(o); } });
    const m = new THREE.Group(); m.position.fromArray(HOT[id].marker);
    const onTop = { toneMapped: false, depthTest: false, transparent: true };
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.04, 16, 12), new THREE.MeshBasicMaterial({ color: id === "send" ? "#555" : "#ededed", ...onTop }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.085, .006, 8, 40), new THREE.MeshBasicMaterial({ color: id === "send" ? "#555" : "#ededed", ...onTop })); ring.rotation.x = Math.PI / 2;
    dot.renderOrder = ring.renderOrder = 10; m.add(dot, ring); m.userData = { dot, ring, base: m.position.y, phase: rnd() * 6 }; scene.add(m); markers[id] = m;
    dot.userData.hot = id; pickables.push(dot);
  }

  /* controls */
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.rotateSpeed = .5;
  controls.minDistance = 1.2; controls.maxDistance = 6.5; controls.minPolarAngle = .6; controls.maxPolarAngle = 1.62;
  controls.minAzimuthAngle = -1.05; controls.maxAzimuthAngle = 1.05;
  controls.target.copy(HOME.target); controls.enabled = false;
  camera.position.set(0, 1.6, -3.2); camera.lookAt(0, 1.6, -4.4);

  setLoad(1);
  renderer.setAnimationLoop(animate);
}

function drawTicker(g, w, h){
  g.fillStyle = "#0b0b0b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2d2d2d"; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
  g.textBaseline = "middle"; g.font = `34px ${MONO}`;
  g.fillStyle = "#6f6f6f"; g.fillText(sent ? "SEND WINDOW · CLOSED" : "SEND WINDOW · MIDNIGHT", 28, h / 2);
  g.textAlign = "right"; g.fillStyle = sent ? GO : allChecked() ? GO : "#ededed"; g.fillText(sent ? "DELIVERED" : countdownText(), w - 28, h / 2); g.textAlign = "left";
}
function setScreenChecked(id){ if (gl && screenTex[id]) redraw(screenTex[id], (g, w, h) => DRAW[id](g, w, h, true)); }
function setLamps(){
  if (!gl) return;
  CHECKS.forEach((id, i) => { const on = done.has(id); lamps[i].color.set(on ? GO : "#2a2a2a"); lamps[i].emissive.set(on ? GO : "#000000"); lamps[i].emissiveIntensity = on ? 1.4 : 1; });
  if (allChecked()) { buttonCap.color.set(GO); buttonCap.emissive.set(GO); buttonCap.emissiveIntensity = .9; const m = markers.send; if (m) { m.userData.dot.material.color.set(GO); m.userData.ring.material.color.set(GO); } }
}

/* ---------------- motion ---------------- */
let fly = null;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function flyTo(pos, target, dur = 1.15){
  return new Promise(res => {
    if (!gl) return res();
    controls.enabled = false;
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...target), start: performance.now(), dur: reduce ? 1 : dur * 1000, res };
  });
}
function flyHome(){ return flyTo(HOME.pos.toArray(), HOME.target.toArray(), 1.0).then(() => { if (gl) controls.enabled = true; }); }
async function go(id){
  if (sending) return;
  if (id === "send" && !sent) {
    if (!allChecked()) { toast("Not yet", `${done.size} of ${CHECKS.length} checks done. Finish the checklist first.`); if (gl) flyTo(...HOT.send.focus, .9).then(() => setTimeout(() => !current && !sending && flyHome(), 900)); return; }
    return launch();
  }
  if (current) { current = null; $("ov").classList.remove("on"); document.querySelectorAll(".panel").forEach(p => p.classList.remove("on")); }
  hideTip();
  await flyTo(...HOT[id].focus, 1.1);
  openPanel(id);
}
// the Contact chip, #contact and Back/Forward open panels without replaying the launch
function openDirect(id){ if (sending) return; if (id === "send") { hideTip(); openPanel("send"); } else go(id); }

/* the send itself */
const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 50) : ms));
async function launch(){
  sending = true; hideTip(); labelsEl.dataset.on = "0"; $("objH").blur();
  if (gl) {
    await flyTo(...HOT.send.focus, .9);
    buttonCover.userData.open = performance.now();
    await wait(650);
    buttonCap.emissiveIntensity = 2.5; await wait(180); buttonCap.emissiveIntensity = .9;
    await flyTo([0, 1.75, 2.2], [0, 1.75, -4.2], 1.2);
    const t = screenTex.build;
    for (const n of [3, 2, 1]) { redraw(t, (g, w, h) => drawSendScreen(g, w, h, "count", n)); await wait(700); }
    startSendFx();
    const t0 = performance.now(), dur = reduce ? 100 : 3200; let shown = 0;
    await new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); redraw(t, (g, w, h) => drawSendScreen(g, w, h, k < 1 ? "send" : "done", ease(k)));
      const want = Math.floor(k * (FEED.length + .4)); while (shown < Math.min(want, FEED.length)) showFeed(shown++);
      if (k < 1) requestAnimationFrame(step); else res(); }; step(); });
  } else { for (let i = 0; i < FEED.length; i++) showFeed(i); }
  sent = true; if (gl) redraw(tickerTex, drawTicker);
  await wait(1600); clearFeed();
  sending = false; labelsEl.dataset.on = "1";
  $("sendItem").classList.add("done");
  openPanel("send");
}
function showFeed(i){ const [k, body] = FEED[i]; const d = document.createElement("div"); d.className = "msg"; d.innerHTML = `<small>${k}</small>${body}`; $("feed").appendChild(d); requestAnimationFrame(() => d.classList.add("on")); }
function clearFeed(){ $("feed").querySelectorAll(".msg").forEach(m => m.classList.remove("on")); setTimeout(() => $("feed").innerHTML = "", 500); }
function startSendFx(){
  if (!gl || reduce) return;
  const n = 700, pos = new Float32Array(n * 3), vel = [];
  const ids = Object.keys(SCREENS);
  for (let i = 0; i < n; i++) { const s = SCREENS[ids[i % ids.length]]; pos[i * 3] = s.x + (rnd() - .5) * s.w * .8; pos[i * 3 + 1] = s.y + (rnd() - .5) * s.h * .8; pos[i * 3 + 2] = s.z + .05;
    vel.push(new THREE.Vector3((rnd() - .5) * 1.2 - Math.sin(s.a) * .2, (rnd() - .2) * 1.1, 1.2 + rnd() * 2.6)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: GO, size: .03, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  scene.add(pts); sendFx = { pts, vel, start: performance.now(), delay: new Float32Array(n).map(() => rnd() * 2.4) };
}
function markVisited(id){ const m = markers[id]; if (!m) return; m.userData.dot.material.color.set(GO); m.userData.ring.material.color.set(GO); m.scale.setScalar(.6); }

let lastTick = 0, lastLed = 0;
function animate(t){
  if (fly) {
    const k = Math.min(1, (performance.now() - fly.start) / fly.dur), e = ease(k);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(controls.target);
    if (k >= 1) { const r = fly.res; fly = null; r(); }
  } else controls.update();
  const s = t / 1000;
  placeLabels();
  for (const id in markers) { const m = markers[id]; m.position.y = m.userData.base + Math.sin(s * 2 + m.userData.phase) * .025; const sc = 1 + Math.sin(s * 3 + m.userData.phase) * .15; m.userData.ring.scale.set(sc, sc, sc); }
  if (allChecked() && !sent && buttonCap && !reduce) buttonCap.emissiveIntensity = .6 + Math.sin(s * 5) * .35;
  if (buttonCover && buttonCover.userData.open) { const k = Math.min(1, (performance.now() - buttonCover.userData.open) / 600); buttonCover.rotation.x = -1.9 * ease(k); }
  if (t - lastTick > 1000) { lastTick = t; redraw(tickerTex, drawTicker); }
  if (rackLeds && !reduce && t - lastLed > 140) { lastLed = t; const c = new THREE.Color(); for (let k = 0; k < 4; k++) { const i = Math.floor(rnd() * 54); rackLeds.setColorAt(i, c.set(rnd() > .35 ? GO : "#444")); } rackLeds.instanceColor.needsUpdate = true; }
  if (sendFx) { const el = (performance.now() - sendFx.start) / 1000, a = sendFx.pts.geometry.attributes.position;
    for (let i = 0; i < sendFx.vel.length; i++) { const tt = el - sendFx.delay[i]; if (tt <= 0) continue; const v = sendFx.vel[i]; a.array[i * 3] += v.x * .016; a.array[i * 3 + 1] += v.y * .016; a.array[i * 3 + 2] += v.z * .016; }
    a.needsUpdate = true; sendFx.pts.material.opacity = Math.max(0, 1 - Math.max(0, el - 3.2) / 1.2);
    if (el > 4.6) { scene.remove(sendFx.pts); sendFx.pts.geometry.dispose(); sendFx = null; } }
  renderer.render(scene, camera);
}

/* ---------------- labels that follow each marker ---------------- */
const labelsEl = $("labels"); const labelEls = {};
for (const id of ALL) { const b = document.createElement("button"); b.className = "lbl"; b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.innerHTML = `<i></i><span>${HOT[id].label}</span>`; b.addEventListener("click", () => go(id)); labelsEl.appendChild(b); labelEls[id] = b; }
const _v = new THREE.Vector3(), _c = new THREE.Vector3();
function placeLabels(){
  const show = !current && !fly && !sending && labelsEl.dataset.on === "1";
  labelsEl.classList.toggle("on", show); if (!show) return;
  const W = innerWidth, H = innerHeight, objR = $("obj").getBoundingClientRect();
  const top = 96, right = W - 14, bottom = H - (W < 640 ? 24 : 56); const placed = [];
  for (const id of ALL) {
    const el = labelEls[id]; _v.fromArray(HOT[id].marker); _v.y += .12;
    _c.copy(_v).applyMatrix4(camera.matrixWorldInverse); const behind = _c.z > 0;
    _v.project(camera); let x = (_v.x * .5 + .5) * W, y = (-_v.y * .5 + .5) * H;
    if (behind) { x = W - x; y = H - y; }
    let edge = behind ? (x < W / 2 ? "l" : "r") : "";
    if (y < top) y = top; if (y > bottom) y = bottom;
    const left = y - 34 < objR.bottom + 8 ? Math.min(W * .45, objR.right + 14) : 14;
    if (x < left) { x = left; edge = "l"; } if (x > right) { x = right; edge = "r"; }
    if (behind) x = edge === "l" ? left : right;
    for (const p of placed) if (Math.abs(p.y - y) < 30 && Math.abs(p.x - x) < 150) y = p.y + 30;
    placed.push({ x, y });
    el.dataset.edge = edge;
    el.classList.toggle("seen", id === "send" ? sent : done.has(id));
    el.classList.toggle("go", id === "send" && allChecked());
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(${edge === "r" ? "-100%" : edge === "l" ? "0" : "-50%"}, -100%)`;
  }
}

/* ---------------- picking ---------------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let hover = null, downAt = null;
function pick(e){ const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(pickables, false)[0]; return hit ? hit.object.userData.hot : null; }
function setGlow(id, on){ const g = hotMeshes[id]; if (!g) return; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.material !== buttonCap) { o.material.emissive.set(on ? "#3a3a3a" : "#000000"); } }); }
function hideTip(){ $("tip").style.display = "none"; if (hover) { setGlow(hover, false); hover = null; } document.body.style.cursor = ""; }
function onMove(e){
  if (!gl || current || fly || sending || e.pointerType === "touch") return;
  const id = pick(e); const tip = $("tip");
  if (id !== hover) { if (hover) setGlow(hover, false); hover = id; if (id) setGlow(id, true); }
  if (id) { const sub = id === "send" ? (sent ? "Delivered" : allChecked() ? "Every check is green. Press it." : `${done.size} of ${CHECKS.length} checks done`) : HOT[id].sub + (done.has(id) ? " · checked" : "");
    tip.innerHTML = `${HOT[id].label}<small>${sub}</small>`; tip.style.display = "block"; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; document.body.style.cursor = "pointer"; }
  else { tip.style.display = "none"; document.body.style.cursor = ""; }
}

/* ---------------- start ---------------- */
const startId = HOT[location.hash.slice(1)] ? location.hash.slice(1) : location.hash === "#contact" ? "send" : null;
if (startId) { history.replaceState(null, "", location.pathname + location.search); }
let ready = false, wantEnter = false, entered = false;
async function enter(){
  if (entered) return; entered = true;
  $("intro").classList.add("gone"); ["hudL", "hudR", "hint"].forEach(id => $(id).hidden = false);
  if (!gl) { if (startId) openDirect(startId); return; }
  await flyTo(HOME.pos.toArray(), HOME.target.toArray(), reduce || startId ? .01 : 3.0);
  controls.enabled = true; labelsEl.dataset.on = "1";
  if (startId) openDirect(startId);
  else toast("Send window opens at midnight", "Seven checks, then you press send.");
}

$("enter").addEventListener("click", () => { if (ready || !gl) enter(); else { wantEnter = true; $("enter").textContent = "Powering up…"; } });

if (gl) {
  build().then(() => {
    ready = true; $("load").textContent = "Room ready";
    if (wantEnter || startId) enter();
    renderer.render(scene, camera);
  }).catch(err => { console.error(err); gl = false; $("nogl").classList.add("on"); });
  const cv = renderer.domElement;
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", e => { if (!downAt || current || fly || sending) return; const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (moved > 6) return; const id = pick(e); if (id) go(id); });
  addEventListener("resize", () => { if (!camera) return; camera.aspect = innerWidth / innerHeight; camera.fov = fovFor(); camera.updateProjectionMatrix(); setHome(); renderer.setSize(innerWidth, innerHeight, false); });
} else { $("load").textContent = ""; if (startId) enter(); }
