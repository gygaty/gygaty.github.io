import * as THREE from "three";
import { OrbitControls } from "../assets/vendor/three/OrbitControls.js";

const $ = id => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const setLoad = p => { $("loadbar").style.width = Math.round(p * 100) + "%"; };

/* ---------------- content ---------------- */
const HOT = {
  binder:     { label: "The binder",      sub: "Profile & experience",       panel: "p-binder",     focus: [[0.25, 1.55, -0.45], [0.1, 0.78, -1.6]],  marker: [0.1, 1.2, -1.6] },
  projector:  { label: "Slide projector", sub: "Work you can try",           panel: "p-projector",  focus: [[1.1, 1.65, 1.6], [4.9, 1.6, -0.5]],     marker: [2.6, 1.45, 0.4] },
  easel:      { label: "Flip chart",      sub: "How I start a CRM program",  panel: "p-easel",      focus: [[1.7, 1.55, 3.7], [3.6, 1.45, 2.2]],     marker: [3.6, 2.45, 2.3] },
  credenza:   { label: "Awards shelf",    sub: "Results",                    panel: "p-credenza",   focus: [[1.0, 1.6, -2.7], [0, 0.85, -4.15]],     marker: [-0.9, 1.5, -4.15] },
  bar:        { label: "Bar cart",        sub: "Toolbox & AI",               panel: "p-bar",        focus: [[-2.9, 1.5, -1.8], [-4.2, 0.7, -3.4]],   marker: [-4.2, 1.5, -3.4] },
  typewriter: { label: "Typewriter",      sub: "Résumé",                     panel: "p-typewriter", focus: [[-1.3, 1.45, -0.9], [-2.3, 0.8, -2.1]],  marker: [-2.3, 1.35, -2.1] },
  phone:      { label: "Telephone",       sub: "Contact",                    panel: "p-phone",      focus: [[1.35, 1.4, -0.55], [0.85, 0.8, -1.6]],  marker: [0.9, 1.15, -1.55] }
};
const ORDER = ["binder", "projector", "easel", "credenza", "bar", "typewriter", "phone"];
const OBJ_TEXT = { binder: "Read the binder", projector: "Run the projector", easel: "Study the flip chart", credenza: "Check the awards shelf", bar: "Inspect the bar cart", typewriter: "Pull the résumé", phone: "Make the call" };

const SPREADS = [
  { tab: "Day one",
    l: `<span class="stamp">Day one · ready</span><h3>Gabrielly Balão</h3><p><b>CRM &amp; Marketing Operations</b><br>AI &amp; automation · Data &amp; systems · Curitiba, Brazil</p><h4>What I own, end to end</h4><ul><li><b>The logic.</b> Segmentation, eligibility rules and personalisation, planned before a line of code.</li><li><b>The build.</b> AMPscript, SQL, HTML/CSS and data extensions in Salesforce Marketing Cloud.</li><li><b>The QA.</b> Debug mode on dev data, proofs per segment in Litmus, defaults and rendering checked.</li><li><b>The automation.</b> Journey Builder, Automation Studio, and AI-assisted scripts for the repetitive parts.</li></ul><span class="num">1</span>`,
    r: `<h3>Where to look in this room</h3><ul><li>Projector: work you can try</li><li>Flip chart: how I start a CRM program, and how a build ships</li><li>Awards shelf: results, with their context</li><li>Bar cart: toolbox and AI</li><li>Typewriter: résumé</li><li>Telephone: contact</li></ul><h4>Working together</h4><p>Based in Curitiba, Brazil, working remotely with teams in the US and Brazil.</p><p>Turn the page for the full experience.</p><span class="num">2</span>` },
  { tab: "Experience",
    l: `<h3>Royal Caribbean Group</h3><p>Email Marketing and CRM Developer · Apr 2025 – present · Miami, remote</p><ul><li>Develop CRM solutions in Salesforce Marketing Cloud for booked-guest engagement, flash sales, promotional journeys and pre-cruise communications.</li><li>Turn business requirements into segmentation, eligibility logic, data extensions and personalised emails with AMPscript, SQL, HTML/CSS and Content Builder.</li><li>Configure Journey Builder and Automation Studio; own end-to-end QA, Litmus testing, troubleshooting and deployment support.</li><li>Built four TypeScript Office Scripts with AI assistance, cutting weekly preparation from 3–4 hours to about 10 minutes.</li><li>Built an AMPscript generator for flash sales. Estimated saving of three hours per campaign.</li></ul><span class="num">3</span>`,
    r: `<h3>Rebag</h3><p>Email Marketing and CRM Coordinator · Sep 2023 – Apr 2025 · New York</p><ul><li>Owned retention-channel operations across 900K+ monthly email and SMS sends in Klaviyo and Attentive.</li><li>Managed Bronze, Gold and Diamond loyalty logic with predictive and rules-based segments (purchase cadence, AOV, engagement).</li><li>Built CRM reporting on repeat purchase, LTV and revenue contribution (Looker, Rockerbox, Simon Data, Google Analytics).</li><li>BFCM: +39% orders and +10% revenue year over year, ~97% deliverability.</li></ul><span class="num">4</span>` },
  { tab: "Earlier",
    l: `<h3>iFood · TROC</h3><p><b>Senior CRM Analyst, iFood</b> · Aug 2022 – Jul 2023 · São Paulo</p><ul><li>Led CRM planning across email, cold email and SMS.</li><li>Built SQL-based automations, segmentation logic and audience workflows.</li><li>Built performance dashboards and supported sales training.</li></ul><p><b>CRM Analyst, TROC</b> · Jan – Aug 2022 · Curitiba</p><ul><li>Defined lifecycle workflows, campaigns, segmentation and tests to improve retention.</li></ul><span class="num">5</span>`,
    r: `<h3>EuNerd · before</h3><p><b>Marketing Operations, EuNerd</b> · Dec 2020 – Jan 2022</p><ul><li>CRM request SLAs, lead scoring, KPI dashboards, journey tracking and ABM in HubSpot.</li></ul><h4>Earlier</h4><p>Comunitive (Peepi), Mapi, iProspect, VHSYS: Inbound Marketing Analyst, 2018–2020 · Beauty Date: Copywriter Assistant, 2017</p><h4>Education</h4><p>BA in Public Relations, PUCPR, 2014–2018</p><h4>Languages</h4><p>Portuguese (native) · English (fluent) · French (beginner)</p><span class="num">6</span>` }
];

const SLIDES = [
  `<div class="two"><div class="mm" aria-hidden="true"><div class="hd">Daniel, your cruise extras are up to 50% off</div><div class="obc">You have $75.00 in onboard credit</div><div class="tl"><i></i><i></i><i></i><i></i></div></div><div><h3>Dynamic flash-sale email</h3><dl><dt>Built</dt><dd>Copy by segment, cardholder eligibility via lookups, a credit banner only at $50+.</dd><dt>Tested</dt><dd>Test sends per subscriber profile to Litmus, render checks before launch.</dd></dl><a class="go" href="../projects/dynamic-email-proof/">Open the demo ↗</a></div></div>`,
  `<div class="two"><img src="../assets/img/wayline.png" alt="" width="577" height="455" loading="lazy" style="width:100%;height:auto"><div><h3>Flash Sale Creative Automation</h3><dl><dt>Built</dt><dd>A browser tool for generating AMPscript from a design brief.</dd><dt>Impact</dt><dd>About three hours saved per campaign, by my estimate.</dd><dt>Rollout</dt><dd>Passed Black Friday and Cyber Monday testing in 2026. Team rollout planned for January 2027.</dd></dl><a class="go" href="../projects/creative-automation/">Try the generator →</a></div></div>`,
  `<div class="two"><div class="ms" aria-hidden="true"><div><span>#</span><span>Segment</span><span>Offer</span><span>Disc.</span></div><div><span>2</span><span>Caribbean</span><span>WIFI-CAR</span><span>50%</span></div><div><span>3</span><span class="b">Carribean !</span><span></span><span>45%</span></div><div><span>4</span><span>Bahamas</span><span>DINE-BAH</span><span class="b">70% !</span></div><div><span>5</span><span>Mexico</span><span>DINE-MEX</span><span>25%</span></div></div><div><h3>Matrix Updater</h3><dl><dt>Built</dt><dd>Four Office Scripts with Claude: aggregate, merge, completeness, validate. Plus an on-demand script for new categories.</dd><dt>Tested</dt><dd>Cell by cell against hand-built data; 29,325 of 29,325 rows matched in one test.</dd></dl><a class="go" href="../projects/matrix-updater/">Open the demo ↗</a></div></div>`
];

const TYPED = `GABRIELLY DE OLIVEIRA BALÃO
CRM & Marketing Operations · AI & Automation · Curitiba, Brazil

SUMMARY
8+ years in marketing and CRM operations across technology,
e-commerce, luxury resale and travel. Hands-on with Salesforce
Marketing Cloud, Klaviyo, HubSpot and Attentive. I build
data-driven workflows, personalised journeys and AI-assisted
tools. I also founded and built Stylen Club.

NOW   Royal Caribbean Group · Email Marketing & CRM Developer
2023  Rebag (New York) · Email Marketing & CRM Coordinator
2022  iFood · Senior CRM Analyst
2022  TROC · CRM Analyst
2020  EuNerd · Marketing Operations

STACK AMPscript · SQL · HTML/CSS · TypeScript · Litmus · Claude`;

/* ---------------- UI wiring (works even without WebGL) ---------------- */
const done = new Set(); let pending = null, finale = false, finaleDone = false;
let current = null, slideI = 0, spreadI = 0, typeTimer = null;
const listEl = $("objList");
listEl.innerHTML = ORDER.map(id => `<li><button data-go="${id}">${OBJ_TEXT[id]}</button></li>`).join("");
listEl.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
const objH = $("objH");
function setObjMin(min){ $("obj").classList.toggle("min", min); objH.setAttribute("aria-expanded", String(!min)); }
objH.addEventListener("click", () => setObjMin(!$("obj").classList.contains("min")));
objH.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); objH.click(); } });
setObjMin(innerWidth < 640);

function toast(big, small){ $("toastB").textContent = big; $("toastS").textContent = small; const t = $("toast"); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2200); }
function complete(id){
  if (done.has(id)) return; done.add(id);
  listEl.querySelector(`[data-go="${id}"]`).classList.add("done");
  $("objN").textContent = `${done.size}/${ORDER.length}`;
  if (done.size === ORDER.length) pending = ["Onboarding complete", "You've seen it all. Let's talk."];
  else if (done.size === ORDER.length - 1 && !done.has("phone")) { pending = ["Line 1 is ringing", "That's everything in the room. Pick up."]; finale = true; }
  else pending = ["Objective complete", OBJ_TEXT[id]];
  markVisited(id);
}

function renderSpread(){
  const s = SPREADS[spreadI];
  $("spread").innerHTML = `<div class="page l">${s.l}</div><div class="page r">${s.r}</div>`;
  $("btabs").innerHTML = SPREADS.map((x,i) => `<button data-t="${i}" class="${i===spreadI?"on":""}">${x.tab}</button>`).join("");
  $("bdots").textContent = `${spreadI+1} / ${SPREADS.length}`;
  $("bprev").disabled = spreadI === 0; $("bnext").disabled = spreadI === SPREADS.length - 1;
}
$("btabs").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { spreadI = +b.dataset.t; renderSpread(); } });
$("bprev").addEventListener("click", () => { if (spreadI > 0) { spreadI--; renderSpread(); } });
$("bnext").addEventListener("click", () => { if (spreadI < SPREADS.length - 1) { spreadI++; renderSpread(); } });

function renderSlide(){
  const el = $("slide"); el.innerHTML = SLIDES[slideI]; el.classList.remove("flick"); void el.offsetWidth; el.classList.add("flick");
  $("sdots").textContent = `${slideI+1} / ${SLIDES.length}`;
  $("sprev").disabled = slideI === 0; $("snext").disabled = slideI === SLIDES.length - 1;
  setScreen(slideI);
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

function openPanel(id){
  const replacing = !!current;
  current = id; const h = HOT[id];
  if (location.hash !== "#" + id) history[replacing || history.state?.panel ? "replaceState" : "pushState"]({ panel: id }, "", "#" + id);
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === h.panel));
  $("ov").classList.add("on"); $("ovTitle").textContent = h.label;
  if (id === "binder") renderSpread();
  if (id === "projector") { renderSlide(); projectorOn(true); }
  if (id === "typewriter") startTyping();
  complete(id);
  const x = document.querySelector(`#${h.panel} .x`); if (x) x.focus({ preventScroll: true });
}
function requestClose(){ if (!current) return; if (history.state?.panel) history.back(); else closePanel(); }
function closePanel(){
  if (!current) return; const was = current; current = null; clearInterval(typeTimer);
  $("ov").classList.remove("on"); document.querySelectorAll(".panel").forEach(p => p.classList.remove("on"));
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (done.size === 1) setObjMin(true);
  flyHome().then(() => {
    if (pending) { toast(...pending); pending = null; }
    if (finale && !finaleDone) { finaleDone = true; ringPhone().then(() => go("phone")); }
  });
  const b = listEl.querySelector(`[data-go="${was}"]`); if (b) b.focus({ preventScroll: true });
}
addEventListener("popstate", e => { const id = e.state?.panel || location.hash.slice(1); if (HOT[id]) { if (current !== id) go(id); } else closePanel(); });
$("ov").addEventListener("click", e => { if (e.target.closest("[data-close]") || e.target === $("ov")) requestClose(); });
$("overview").addEventListener("click", () => { if (current) requestClose(); else flyHome(); });
addEventListener("keydown", e => {
  if (e.key === "Escape") requestClose();
  if (current === "binder") { if (e.key === "ArrowRight") $("bnext").click(); if (e.key === "ArrowLeft") $("bprev").click(); }
  if (current === "projector") { if (e.key === "ArrowRight") $("snext").click(); if (e.key === "ArrowLeft") $("sprev").click(); }
});

/* ---------------- 3D ---------------- */
let renderer, scene, camera, controls, gl = true;
const pickables = [], markers = {}, hotMeshes = {};
let screenMat, beam, screenOff, screenTexOn = [];
const portrait = () => innerWidth / innerHeight < 0.8;
const fovFor = () => portrait() ? 74 : innerWidth < 700 ? 62 : 50;
const HOME = { pos: new THREE.Vector3(0, 1.85, 4.15), target: new THREE.Vector3(0, 1.0, -1.3) };
function setHome(){ if (portrait()) { HOME.pos.set(0, 2.55, 2.9); HOME.target.set(0, .7, -1.9); } else { HOME.pos.set(0, 1.85, 4.15); HOME.target.set(0, 1.0, -1.3); } }
setHome();

try {
  renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true, powerPreference: "high-performance" });
} catch (err) { gl = false; }
if (!gl || !renderer.getContext()) { gl = false; $("nogl").classList.add("on"); }

function canvasTex(w, h, draw, repeat){
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const wood = (base, dark, rep) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.strokeStyle = dark; g.globalAlpha = 0.05 + rnd() * 0.18; g.lineWidth = 0.5 + rnd() * 2.5; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / 60 + i) * 6 + (rnd() - .5) * 3, y); g.stroke(); }
  g.globalAlpha = 1;
}, rep);

const M = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o));
function add(geo, mat, x, y, z, parent, opts = {}){
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast !== false; m.receiveShadow = true;
  if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  (parent || scene).add(m); return m;
}
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const C = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);

function hotGroup(id){ const g = new THREE.Group(); g.userData.hot = id; scene.add(g); hotMeshes[id] = g; return g; }

async function build(){
  try { await Promise.all([document.fonts.load("64px Anton"), document.fonts.load("32px 'Special Elite'"), document.fonts.load("32px 'Permanent Marker'")]); } catch {}
  setLoad(0.15);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.background = new THREE.Color("#1a0f1f");
  scene.fog = new THREE.Fog("#2a1426", 9, 26);
  camera = new THREE.PerspectiveCamera(fovFor(), innerWidth / innerHeight, 0.05, 60);
  camera.position.set(0, 1.5, -10);

  /* textures */
  const walnut = wood("#5b3720", "#2b170b", [1, 1]);
  const panel = wood("#6a4226", "#2e190c", [4, 1]);
  const carpet = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#3a2a24"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? "255,220,190" : "0,0,0"},${rnd() * .07})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [6, 6]);
  const grass = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#cbb894"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(90,70,40,${0.05 + rnd() * .12})`; g.fillRect(0, y, w, 1); } }, [5, 2]);
  const sky = canvasTex(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#160b2b"); gr.addColorStop(.35, "#5e1d5a"); gr.addColorStop(.6, "#ff4f7b"); gr.addColorStop(.78, "#ffb347"); gr.addColorStop(1, "#ffd27a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,240,200,.95)"; g.beginPath(); g.arc(w * .62, h * .7, 70, 0, 7); g.fill();
    g.globalAlpha = .35; g.fillStyle = "#ff8fb0"; for (let i = 0; i < 9; i++) { g.fillRect(rnd() * w, h * (.3 + rnd() * .3), 200 + rnd() * 500, 6 + rnd() * 10); } g.globalAlpha = 1;
    const layer = (col, minH, maxH, wmin, wmax, lit) => { let x = 0; while (x < w) { const bw = wmin + rnd() * (wmax - wmin), bh = minH + rnd() * (maxH - minH); g.fillStyle = col; g.fillRect(x, h - bh, bw, bh); if (rnd() > .7) { g.beginPath(); g.moveTo(x, h - bh); g.lineTo(x + bw / 2, h - bh - 40 - rnd() * 60); g.lineTo(x + bw, h - bh); g.fill(); }
      if (lit) for (let yy = h - bh + 14; yy < h - 10; yy += 18) for (let xx = x + 8; xx < x + bw - 8; xx += 14) if (rnd() > .62) { g.fillStyle = rnd() > .85 ? "#7ff2ff" : "#ffcf7a"; g.globalAlpha = .55 + rnd() * .45; g.fillRect(xx, yy, 6, 9); g.globalAlpha = 1; g.fillStyle = col; }
      x += bw + 4; } };
    layer("#4a1f4d", 260, 480, 60, 140, false); layer("#2a1230", 200, 560, 70, 160, true); layer("#140a18", 120, 360, 90, 200, true);
    const board = (x, y, bw, bh, big, small) => { g.fillStyle = "#0b0b0d"; g.fillRect(x - 6, y - 6, bw + 12, bh + 12); g.fillStyle = "#ffe9c2"; g.fillRect(x, y, bw, bh); g.fillStyle = "#ff3d7f"; g.fillRect(x, y, 18, bh); g.fillStyle = "#1a0b10"; g.font = `${bh * .5}px Anton`; g.textBaseline = "top"; g.fillText(big, x + 34, y + bh * .1); g.font = `${bh * .17}px Helvetica, Arial`; g.fillText(small, x + 36, y + bh * .68); g.fillStyle = "#0b0b0d"; g.fillRect(x + bw * .3, y + bh + 6, 10, 120); g.fillRect(x + bw * .7, y + bh + 6, 10, 120); };
    board(260, 560, 360, 150, "900K+", "SENDS A MONTH · REBAG"); board(1360, 500, 400, 160, "+39%", "BFCM ORDERS YOY · REBAG"); board(860, 640, 300, 120, "~10 MIN", "FROM 3–4 HOURS · RCG");
  });
  setLoad(0.35);

  /* room */
  const Wd = 10, D = 9, H = 3.2, wx = 3.6, wy0 = 0.85, wy1 = 2.85;
  add(new THREE.PlaneGeometry(Wd, D), M({ map: carpet, roughness: 1 }), 0, 0, 0, null, { rx: -Math.PI / 2, cast: false });
  add(new THREE.PlaneGeometry(Wd, D), M({ color: "#e8dfcf", roughness: 1 }), 0, H, 0, null, { rx: Math.PI / 2, cast: false });
  const backMat = M({ map: panel, roughness: .55 });
  add(B(Wd, wy0, .12), backMat, 0, wy0 / 2, -D / 2);
  add(B(Wd, H - wy1, .12), backMat, 0, (H + wy1) / 2, -D / 2);
  add(B(5 - wx, wy1 - wy0, .12), backMat, -(5 + wx) / 2, (wy0 + wy1) / 2, -D / 2);
  add(B(5 - wx, wy1 - wy0, .12), backMat, (5 + wx) / 2, (wy0 + wy1) / 2, -D / 2);
  const metal = M({ color: "#222", metalness: .6, roughness: .4 });
  [-wx, -1.2, 1.2, wx].forEach(x => add(B(.06, wy1 - wy0, .1), metal, x, (wy0 + wy1) / 2, -D / 2 + .02));
  add(B(wx * 2 + .1, .06, .25), M({ color: "#3b2414" }), 0, wy0, -D / 2 + .08);
  const slat = new THREE.InstancedMesh(B(wx * 2, .006, .06), M({ color: "#efe7d6", roughness: .8 }), 15);
  const dm = new THREE.Object3D(); for (let i = 0; i < 15; i++) { dm.position.set(0, wy1 - .04 - i * .065, -D / 2 + .1); dm.rotation.set(.75, 0, 0); dm.updateMatrix(); slat.setMatrixAt(i, dm.matrix); } slat.castShadow = true; scene.add(slat);
  add(B(wx * 2, .05, .08), M({ color: "#efe7d6" }), 0, wy1 - .03 - 15 * .065, -D / 2 + .1);
  const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(38, 19), new THREE.MeshBasicMaterial({ map: sky, fog: false, toneMapped: false }));
  skyMesh.position.set(1.5, 3.2, -14); scene.add(skyMesh);
  const sideMat = M({ map: grass, roughness: 1 }), wain = M({ map: wood("#64401f", "#2b170b", [6, 1]) });
  [[-Wd / 2, Math.PI / 2], [Wd / 2, -Math.PI / 2]].forEach(([x, r]) => { add(new THREE.PlaneGeometry(D, H), sideMat, x, H / 2, 0, null, { ry: r, cast: false }); add(B(D, 1.0, .04), wain, x + (x < 0 ? .02 : -.02), .5, 0, null, { ry: r }); });
  add(new THREE.PlaneGeometry(Wd, H), sideMat, 0, H / 2, D / 2, null, { ry: Math.PI, cast: false });
  add(B(1.0, 2.2, .06), M({ map: walnut }), -3.2, 1.1, D / 2 - .03);
  add(B(.08, .08, .08), M({ color: "#c9a46a", metalness: .8, roughness: .3 }), -2.82, 1.05, D / 2 - .08);
  // rug
  add(new THREE.PlaneGeometry(4.6, 3.4), M({ map: canvasTex(512, 384, (g, w, h) => { g.fillStyle = "#7a3b22"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e4c48c"; g.lineWidth = 10; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 4; g.strokeRect(50, 50, w - 100, h - 100); g.fillStyle = "rgba(228,196,140,.35)"; for (let x = 80; x < w - 80; x += 46) for (let y = 80; y < h - 80; y += 46) { g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 10, y); g.lineTo(x, y + 10); g.lineTo(x - 10, y); g.fill(); } }), roughness: 1 }), 0, .006, -1.0, null, { rx: -Math.PI / 2, cast: false });
  setLoad(0.5);

  /* desk + chairs */
  const deskMat = M({ map: walnut, roughness: .45 });
  add(B(2.5, .07, 1.05), deskMat, 0, .76, -1.6);
  add(B(.6, .66, .95), deskMat, -.88, .39, -1.62);
  for (let i = 0; i < 3; i++) add(B(.02, .02, .14), M({ color: "#c9a46a", metalness: .8, roughness: .3 }), -.88, .58 - i * .2, -1.13, null, { ry: Math.PI / 2 });
  [[1.1, -1.2], [1.1, -2.0]].forEach(([x, z]) => add(C(.025, .015, .73), M({ color: "#2a1a10" }), x, .37, z));
  add(B(2.3, .3, .02), deskMat, 0, .58, -2.08);
  const leather = M({ color: "#1d1513", roughness: .5 });
  const chair = new THREE.Group(); chair.position.set(0, 0, -2.45); scene.add(chair);
  add(B(.6, .1, .55), leather, 0, .5, 0, chair); add(B(.6, .62, .1), leather, 0, .86, .26, chair, { rx: -.12 });
  add(C(.03, .03, .4), metal, 0, .27, 0, chair); for (let i = 0; i < 5; i++) add(B(.04, .03, .32), metal, Math.sin(i * 1.256) * .14, .06, Math.cos(i * 1.256) * .14, chair, { ry: i * 1.256 });
  [[-.8, "#c8642b"], [.8, "#2f6f73"]].forEach(([x, col]) => { const g = new THREE.Group(); g.position.set(x, 0, -.35); g.rotation.y = x < 0 ? .35 : -.35; scene.add(g); const f = M({ color: col, roughness: .8 }); add(B(.55, .09, .5), f, 0, .45, 0, g); add(B(.55, .45, .07), f, 0, .72, -.26, g, { rx: .18 }); [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]].forEach(([a, b]) => add(C(.012, .012, .42), metal, a, .21, b, g)); });
  // nameplate, lamp, ashtray-free desk props
  add(B(.36, .07, .05), M({ map: canvasTex(256, 52, (g, w, h) => { g.fillStyle = "#c9a46a"; g.fillRect(0, 0, w, h); g.fillStyle = "#21160a"; g.font = "26px Anton"; g.textBaseline = "middle"; g.fillText("G. BALÃO · LIFECYCLE", 12, h / 2 + 2); }), metalness: .5, roughness: .35 }), 0, .83, -1.16, null, { rx: -.35 });
  // framed portrait on the desk
  { const fr = new THREE.Group(); fr.position.set(-.62, .795, -1.3); fr.rotation.set(-.12, .45, 0); scene.add(fr);
    add(B(.17, .215, .015), M({ color: "#c9a46a", metalness: .8, roughness: .3 }), 0, .108, 0, fr);
    add(B(.02, .12, .015), M({ color: "#2a1a10" }), 0, .06, -.05, fr, { rx: .5 });
    const photoTex = new THREE.TextureLoader().load("../assets/img/gabrielly-balao.jpg", t => { t.colorSpace = THREE.SRGBColorSpace; });
    add(new THREE.PlaneGeometry(.14, .175), M({ map: photoTex, roughness: .5 }), 0, .108, .009, fr, { cast: false }); }
  const lamp = new THREE.Group(); lamp.position.set(1.0, .795, -1.95); scene.add(lamp);
  add(C(.09, .1, .03), M({ color: "#c9a46a", metalness: .8, roughness: .3 }), 0, 0, 0, lamp); add(C(.012, .012, .42), M({ color: "#c9a46a", metalness: .8, roughness: .3 }), 0, .21, 0, lamp);
  add(C(.09, .17, .2, 24), M({ color: "#2f6f73", roughness: .5, side: THREE.DoubleSide }), 0, .46, 0, lamp, { cast: false });
  const lampLight = new THREE.PointLight("#ffd59a", 3.2, 4.5, 1.6); lampLight.position.set(1.0, 1.15, -1.95); scene.add(lampLight);

  /* hotspot: binder */
  const bg = hotGroup("binder");
  const cover = M({ map: canvasTex(256, 320, (g, w, h) => { g.fillStyle = "#6b1f1c"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9dcbc"; g.fillRect(36, 70, w - 72, 110); g.fillStyle = "#2a2118"; g.font = "30px Anton"; g.fillText("G. BALÃO", 56, 118); g.font = "18px 'Special Elite'"; g.fillText("Onboarding · day one", 56, 152); g.fillStyle = "#c9a46a"; g.fillRect(0, 0, 18, h); }), roughness: .55 });
  add(B(.34, .05, .43), cover, .1, .815, -1.6, bg, { ry: -.12 });
  add(B(.32, .035, .41), M({ color: "#f4ecd8", roughness: .9 }), .11, .81, -1.6, bg, { ry: -.12 });

  /* hotspot: phone */
  const pg = hotGroup("phone"); const red = M({ color: "#b3261e", roughness: .35 });
  add(B(.2, .07, .22), red, .85, .83, -1.58, pg, { ry: -.3 });
  add(C(.055, .055, .015, 24), M({ color: "#f2ead8" }), .86, .872, -1.55, pg, { rx: .3 });
  add(new THREE.CapsuleGeometry(.025, .18, 6, 12), red, .82, .9, -1.6, pg, { rz: Math.PI / 2, ry: -.3 });

  /* hotspot: typewriter on a typing table */
  add(B(.8, .05, .5), deskMat, -2.3, .66, -2.1); [[-.35, -.2], [.35, -.2], [-.35, .2], [.35, .2]].forEach(([a, b]) => add(C(.015, .01, .64), M({ color: "#2a1a10" }), -2.3 + a, .32, -2.1 + b));
  const tg = hotGroup("typewriter"); const tm = M({ color: "#2b3a36", roughness: .4, metalness: .2 });
  add(B(.42, .1, .3), tm, -2.3, .735, -2.08, tg); add(B(.42, .08, .14), tm, -2.3, .82, -2.18, tg, { rx: -.3 });
  add(C(.03, .03, .5, 16), M({ color: "#111" }), -2.3, .86, -2.24, tg, { rz: Math.PI / 2 });
  add(new THREE.PlaneGeometry(.26, .22), M({ color: "#f8f2e2", side: THREE.DoubleSide }), -2.3, .96, -2.27, tg, { rx: -.15, cast: false });
  const keyGeo = C(.012, .012, .01, 10), keyMat = M({ color: "#f0e6d0" }); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) add(keyGeo, keyMat, -2.46 + k * .04, .79 + r * .012, -1.97 + r * .035, tg, { cast: false });

  /* hotspot: credenza + awards */
  const cg = hotGroup("credenza");
  add(B(3.6, .62, .5), M({ map: walnut, roughness: .45 }), 0, .4, -4.16, cg);
  for (let i = -1; i <= 1; i++) add(B(.01, .5, .01), M({ color: "#2a170b" }), i * 1.2, .4, -3.9, cg);
  [[-1.6, -1.5], [1.6, -1.5]].forEach(([x]) => add(C(.02, .012, .1), M({ color: "#2a1a10" }), x, .05, -4.16, cg));
  const gold = () => M({ color: "#c9a046", metalness: .85, roughness: .28 });
  [-1.3, -.9, -.5].forEach((x, i) => add(B(.28, .36, .03), gold(), x, .9, -4.3 + i * .02, cg, { rx: -.1 }));
  add(C(.05, .07, .05), gold(), .3, .74, -4.15, cg); add(C(.015, .015, .2), gold(), .3, .87, -4.15, cg); add(new THREE.SphereGeometry(.07, 20, 16), gold(), .3, 1.02, -4.15, cg);
  add(new THREE.TorusKnotGeometry(.07, .022, 64, 8), M({ color: "#e9e2d0", roughness: .3 }), 1.1, .86, -4.15, cg);

  /* hotspot: bar cart */
  const barg = hotGroup("bar"); const brass = M({ color: "#c9a46a", metalness: .85, roughness: .3 });
  [[-.35, -.22], [.35, -.22], [-.35, .22], [.35, .22]].forEach(([a, b]) => add(C(.012, .012, .8), brass, -4.2 + a, .45, -3.4 + b, barg));
  const glass = M({ color: "#cfe9e6", transparent: true, opacity: .35, roughness: .05 });
  add(B(.76, .015, .5), glass, -4.2, .3, -3.4, barg); add(B(.76, .015, .5), glass, -4.2, .78, -3.4, barg);
  [[0.08, "#7a3b14"], [0.06, "#2f6b3a"], [0.07, "#d8c9a0"], [0.065, "#5a1f3d"], [0.06, "#c9a46a"]].forEach(([r, col], i) => { const bm = M({ color: col, transparent: true, opacity: .85, roughness: .1 }); const x = -4.45 + i * .13; add(C(r * .6, r * .6, .22), bm, x, .9, -3.45, barg); add(C(r * .2, r * .25, .09), bm, x, 1.05, -3.45, barg); });
  for (let i = 0; i < 3; i++) add(C(.03, .025, .07), glass, -4.3 + i * .1, .82, -3.25, barg);
  add(new THREE.TorusGeometry(.18, .012, 8, 24), brass, -4.2, .45, -3.65, barg, { ry: Math.PI / 2 });

  /* hotspot: projector + screen */
  const prg = hotGroup("projector");
  add(B(.5, .03, .45), deskMat, 2.6, .78, .4, prg); [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]].forEach(([a, b]) => add(C(.012, .012, .77), M({ color: "#2a1a10" }), 2.6 + a, .39, .4 + b, prg));
  const pm = M({ color: "#8b8f8a", metalness: .4, roughness: .45 });
  add(B(.32, .14, .26), pm, 2.6, .87, .4, prg); add(C(.04, .045, .12, 20), M({ color: "#222", metalness: .5, roughness: .3 }), 2.79, .89, .4, prg, { rz: Math.PI / 2 });
  add(C(.12, .12, .05, 32), M({ color: "#3a3a3a", roughness: .5 }), 2.56, .97, .4, prg);
  add(C(.03, .03, 2.4, 12), M({ color: "#1d1d1d" }), 4.92, 2.55, -.5, null, { rx: Math.PI / 2 });
  screenOff = canvasTex(512, 320, (g, w, h) => { g.fillStyle = "#e9e6de"; g.fillRect(0, 0, w, h); });
  const mkScreen = (title, sub) => canvasTex(1024, 640, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * .7); gr.addColorStop(0, "#fffaf0"); gr.addColorStop(1, "#d8cba8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#221a12"; g.font = "92px Anton"; g.textAlign = "center"; g.fillText(title, w / 2, h / 2); g.fillStyle = "#c2185b"; g.font = "38px Helvetica, Arial"; g.fillText(sub, w / 2, h / 2 + 70); });
  screenTexOn = [mkScreen("DYNAMIC EMAIL", "AMPscript · Data Extensions · Litmus"), mkScreen("CREATIVE TOOL", "AMPscript · Claude · Playwright"), mkScreen("MATRIX UPDATER", "TypeScript · Office Scripts · Claude")];
  screenMat = new THREE.MeshStandardMaterial({ map: screenOff, roughness: .9, emissive: "#ffffff", emissiveMap: screenOff, emissiveIntensity: .05 });
  add(new THREE.PlaneGeometry(2.2, 1.4), screenMat, 4.94, 1.75, -.5, prg, { ry: -Math.PI / 2, cast: false });
  const beamGeo = new THREE.CylinderGeometry(.04, .95, 2.15, 32, 1, true); beamGeo.rotateZ(Math.PI / 2); beamGeo.translate(1.075, 0, 0);
  beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: "#fff3d6", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(2.85, .89, .4); beam.lookAt(4.94, 1.75, -.5); beam.rotateY(Math.PI / 2); scene.add(beam);
  // aim beam: rebuild via quaternion from +x to target direction
  { const dir = new THREE.Vector3(4.94 - 2.85, 1.75 - .89, -.5 - .4); const len = dir.length(); dir.normalize(); beam.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); beam.scale.set(len / 2.15, 1, 1); }

  /* hotspot: easel + flip chart */
  const eg = hotGroup("easel"); eg.position.set(3.6, 0, 2.3); eg.rotation.y = -0.9;
  const ew = M({ color: "#7a5230", roughness: .6 });
  add(B(.04, 2.0, .04), ew, -.45, 1.0, 0, eg, { rz: .08 }); add(B(.04, 2.0, .04), ew, .45, 1.0, 0, eg, { rz: -.08 }); add(B(.04, 2.0, .04), ew, 0, 1.0, -.35, eg, { rx: -.2 });
  add(B(1.0, .04, .08), ew, 0, .95, .03, eg);
  const chart = canvasTex(512, 640, (g, w, h) => { g.fillStyle = "#fbfbf7"; g.fillRect(0, 0, w, h); g.strokeStyle = "#dfe7f2"; for (let y = 30; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#0d47a1"; g.font = "46px 'Permanent Marker'"; g.fillText("CRM PLAN", 40, 80); g.fillStyle = "#c62828"; g.font = "28px 'Permanent Marker'"; g.fillText("data before tactics", 40, 125);
    g.strokeStyle = "#1d1d1d"; g.lineWidth = 5; g.font = "26px 'Permanent Marker'"; g.fillStyle = "#1d1d1d";
    ["1 audit data", "2 offer + journey", "3 segments", "4 first tests", "5 adjust monthly"].forEach((t, i) => { const y = 180 + i * 86; g.strokeRect(40, y, 300, 60); g.fillText(t, 58, y + 40); if (i < 4) { g.beginPath(); g.moveTo(190, y + 62); g.lineTo(190, y + 84); g.stroke(); } });
    g.fillStyle = "#c62828"; g.font = "30px 'Permanent Marker'"; g.save(); g.translate(380, 300); g.rotate(-.2); g.fillText("clicks +", 0, 0); g.fillText("conversion!", 0, 40); g.restore(); });
  add(B(.95, 1.25, .02), M({ map: chart, roughness: .9 }), 0, 1.62, .05, eg, { rx: -.06 });
  add(B(1.0, .06, .06), M({ color: "#1d1d1d" }), 0, 2.27, .02, eg);

  /* decor: sofa, coffee table, painting, clock, plant, neon, floor lamp */
  const sofa = new THREE.Group(); sofa.position.set(-4.45, 0, .7); sofa.rotation.y = Math.PI / 2; scene.add(sofa); const sf = M({ color: "#1f4f57", roughness: .85 });
  add(B(2.3, .2, .85), sf, 0, .32, 0, sofa); add(B(2.3, .5, .18), sf, 0, .62, -.36, sofa, { rx: -.08 }); add(B(.16, .32, .85), sf, -1.1, .5, 0, sofa); add(B(.16, .32, .85), sf, 1.1, .5, 0, sofa);
  for (let i = -1; i <= 1; i += 2) add(B(1.0, .12, .7), sf, i * .52, .48, .05, sofa); [[-1, -.3], [1, -.3], [-1, .3], [1, .3]].forEach(([a, b]) => add(C(.02, .012, .22), M({ color: "#2a1a10" }), a, .11, b, sofa));
  const ct = add(C(.5, .5, .04, 40), M({ map: walnut, roughness: .4 }), -3.35, .42, .7); ct.scale.set(1, 1, .6); [[-.3, -.15], [.3, -.15], [-.3, .15], [.3, .15]].forEach(([a, b]) => add(C(.015, .01, .4), M({ color: "#2a1a10" }), -3.35 + a, .2, .7 + b));
  add(C(.06, .05, .12, 20), M({ color: "#ff7a59", roughness: .3 }), -3.2, .5, .62);
  const art = canvasTex(512, 320, (g, w, h) => { g.fillStyle = "#e9dcc2"; g.fillRect(0, 0, w, h); [["#d9542b", 30, 30, 200, 260], ["#1f4f57", 250, 30, 230, 150], ["#ffb347", 250, 200, 140, 90], ["#2a1a10", 410, 200, 70, 90]].forEach(([c, x, y, ww, hh]) => { g.fillStyle = c; g.globalAlpha = .92; g.fillRect(x + rnd() * 4, y + rnd() * 4, ww, hh); }); g.globalAlpha = 1; g.strokeStyle = "#e9dcc2"; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.globalAlpha = .1; g.beginPath(); g.moveTo(rnd() * w, rnd() * h); g.lineTo(rnd() * w, rnd() * h); g.stroke(); } g.globalAlpha = 1; });
  add(B(1.7, 1.05, .04), M({ color: "#1a1008" }), -4.97, 1.95, .7, null, { ry: Math.PI / 2 }); add(new THREE.PlaneGeometry(1.6, .95), M({ map: art, roughness: .9 }), -4.94, 1.95, .7, null, { ry: Math.PI / 2, cast: false });
  const clock = new THREE.Group(); clock.position.set(-4.95, 2.45, -2.3); clock.rotation.y = Math.PI / 2; scene.add(clock);
  add(C(.12, .12, .03, 32), gold(), 0, 0, 0, clock, { rx: Math.PI / 2 }); for (let i = 0; i < 16; i++) { const r = add(B(.01, .24, .01), gold(), 0, 0, .0, clock, { cast: false }); r.rotation.z = i * Math.PI / 8; r.geometry = B(.012, .5, .012); }
  add(C(.09, .09, .035, 32), M({ color: "#f4ecd8" }), 0, 0, .01, clock, { rx: Math.PI / 2 });
  const plant = new THREE.Group(); plant.position.set(4.35, 0, -3.9); scene.add(plant); add(C(.2, .15, .4, 24), M({ color: "#e9e2d0", roughness: .4 }), 0, .2, 0, plant);
  const leaf = M({ color: "#2f6b3a", roughness: .7, side: THREE.DoubleSide }); for (let i = 0; i < 18; i++) { const l = add(new THREE.SphereGeometry(.12, 10, 8), leaf, Math.sin(i * 2.1) * .2, .55 + i * .06, Math.cos(i * 2.1) * .2, plant); l.scale.set(1, .25, .6); l.rotation.set(rnd(), i * 2.1, rnd() * .6); }
  const neon = canvasTex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "italic 150px 'Permanent Marker'"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ff3d7f"; g.shadowBlur = 40; g.fillStyle = "#ff9cc0"; for (let i = 0; i < 3; i++) g.fillText("day one", w / 2, h / 2); g.shadowBlur = 0; g.fillStyle = "#fff0f6"; g.fillText("day one", w / 2, h / 2); });
  const neonMesh = add(new THREE.PlaneGeometry(1.8, .45), new THREE.MeshBasicMaterial({ map: neon, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 4.95, 2.82, -.5, null, { ry: -Math.PI / 2, cast: false });
  const neonLight = new THREE.PointLight("#ff3d7f", 2.2, 3.5, 2); neonLight.position.set(4.6, 2.8, -.5); scene.add(neonLight);
  const fl = new THREE.Group(); fl.position.set(-4.35, 0, 2.3); scene.add(fl); add(C(.12, .14, .03), brass, 0, .015, 0, fl); add(C(.012, .012, 1.5), brass, 0, .76, 0, fl); add(C(.12, .2, .28, 24), M({ color: "#efe3c8", roughness: .9, side: THREE.DoubleSide, emissive: "#ffd59a", emissiveIntensity: .4 }), 0, 1.55, 0, fl, { cast: false });
  const floorLight = new THREE.PointLight("#ffcf8f", 2.0, 4, 1.8); floorLight.position.set(-4.3, 1.5, 2.3); scene.add(floorLight);
  setLoad(0.8);

  /* lights */
  scene.add(new THREE.HemisphereLight("#ff9d7a", "#3a2430", .9));
  // soft pools of light so every clickable prop reads against the walls
  [[-4.0, 1.6, -2.9, 1.6], [-2.2, 1.5, -1.6, 1.3], [3.2, 2.3, 1.6, 1.4], [0, 1.4, -3.5, 1.1]].forEach(([x, y, z, i]) => { const l = new THREE.PointLight("#ffd9a8", i, 2.6, 1.8); l.position.set(x, y, z); scene.add(l); });
  const sun = new THREE.DirectionalLight("#ffae6b", 3.0); sun.position.set(2.5, 3.4, -10); sun.target.position.set(-.8, 0, 1.5); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(innerWidth < 700 ? 1024 : 2048, innerWidth < 700 ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3, near: 1, far: 22 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  const pink = new THREE.PointLight("#ff4f8f", 5, 8, 1.6); pink.position.set(0, 2.2, -3.9); scene.add(pink);
  const fill = new THREE.PointLight("#6fb7ff", 1.2, 10, 1.5); fill.position.set(0, 2.8, 3.5); scene.add(fill);
  // light shafts through the window
  const shaftTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,200,140,.9)"); gr.addColorStop(1, "rgba(255,200,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  [-2.4, -.6, 1.4, 2.9].forEach((x, i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.9 + i * .1, 4.4), shaftMat); s.position.set(x - .6, 1.3, -2.6); s.rotation.set(-1.0, .25, 0); scene.add(s); });
  // dust
  const dust = new THREE.BufferGeometry(); const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - .5) * 7; pos[i * 3 + 1] = rnd() * 2.6 + .2; pos[i * 3 + 2] = -4.2 + rnd() * 4; } dust.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dustPts = new THREE.Points(dust, new THREE.PointsMaterial({ color: "#ffd9a8", size: .012, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(dustPts);

  /* markers + pickables */
  for (const id of ORDER) {
    const g = hotMeshes[id]; g.traverse(o => { if (o.isMesh) { o.userData.hot = id; pickables.push(o); } });
    const m = new THREE.Group(); m.position.fromArray(HOT[id].marker);
    const onTop = { toneMapped: false, depthTest: false, transparent: true };
    const dia = new THREE.Mesh(new THREE.OctahedronGeometry(.075), new THREE.MeshBasicMaterial({ color: "#ff3d7f", ...onTop })); dia.scale.y = 1.5;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.11, .01, 8, 32), new THREE.MeshBasicMaterial({ color: "#ffb347", ...onTop })); ring.rotation.x = Math.PI / 2;
    dia.renderOrder = ring.renderOrder = 10;
    m.add(dia, ring); m.userData = { dia, ring, base: m.position.y, phase: rnd() * 6 }; scene.add(m); markers[id] = m;
    dia.userData.hot = id; pickables.push(dia);
  }

  /* controls */
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.rotateSpeed = .5;
  controls.minDistance = 1.2; controls.maxDistance = 5.6; controls.minPolarAngle = .55; controls.maxPolarAngle = 1.62;
  controls.minAzimuthAngle = -.85; controls.maxAzimuthAngle = .85;
  controls.target.set(0, 1.2, -1); controls.enabled = false;

  setLoad(1);
  animate.dust = dustPts; animate.neon = neonMesh; animate.neonLight = neonLight;
  renderer.setAnimationLoop(animate);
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
  if (current) { current = null; $("ov").classList.remove("on"); document.querySelectorAll(".panel").forEach(p => p.classList.remove("on")); }
  hideTip();
  await flyTo(...HOT[id].focus, 1.1);
  openPanel(id);
}
function projectorOn(on){ if (!gl || !beam) return; beam.material.opacity = on ? .12 : 0; setScreen(slideI); }
function setScreen(i){ if (!gl || !screenMat) return; const t = beam && beam.material.opacity > 0 ? screenTexOn[i] : screenOff; screenMat.map = t; screenMat.emissiveMap = t; screenMat.emissiveIntensity = t === screenOff ? .05 : .9; screenMat.needsUpdate = true; }
function ringPhone(){
  return new Promise(res => {
    const g = hotMeshes.phone; if (!gl || !g || reduce) return setTimeout(res, 900);
    const t0 = performance.now(); animate.ring = () => { const k = (performance.now() - t0) / 1400; g.rotation.z = k < 1 ? Math.sin(k * 60) * .02 : 0; g.position.y = k < 1 ? Math.abs(Math.sin(k * 30)) * .01 : 0; if (k >= 1) { animate.ring = null; res(); } };
  });
}
function markVisited(id){ const m = markers[id]; if (!m) return; m.userData.dia.material.color.set("#9a9a9a"); m.userData.ring.material.color.set("#5a5a5a"); m.scale.setScalar(.7); }

function animate(t){
  if (fly) {
    const k = Math.min(1, (performance.now() - fly.start) / fly.dur), e = ease(k);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(controls.target);
    if (k >= 1) { const r = fly.res; fly = null; r(); }
  } else controls.update();
  const s = t / 1000;
  if (animate.ring) animate.ring();
  placeLabels();
  for (const id in markers) { const m = markers[id]; m.position.y = m.userData.base + Math.sin(s * 2 + m.userData.phase) * .03; m.userData.dia.rotation.y = s * 1.6; const sc = 1 + Math.sin(s * 3 + m.userData.phase) * .12; m.userData.ring.scale.set(sc, sc, sc); }
  if (animate.dust && !reduce) { animate.dust.rotation.y = Math.sin(s * .05) * .05; animate.dust.position.y = Math.sin(s * .3) * .03; }
  if (animate.neonLight && !reduce) { const f = .9 + Math.sin(s * 17) * .03 + (Math.random() < .004 ? -.5 : 0); animate.neonLight.intensity = 2.2 * f; animate.neon.material.opacity = Math.min(1, f); }
  renderer.render(scene, camera);
}

/* ---------------- marker labels ---------------- */
const labelsEl = $("labels"); const labelEls = {};
for (const id of ORDER) { const b = document.createElement("button"); b.className = "lbl"; b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.innerHTML = `<i></i><span>${HOT[id].label}</span>`; b.addEventListener("click", () => go(id)); labelsEl.appendChild(b); labelEls[id] = b; }
const _v = new THREE.Vector3(), _c = new THREE.Vector3();
function placeLabels(){
  const show = !current && !fly && labelsEl.dataset.on === "1";
  labelsEl.classList.toggle("on", show); if (!show) return;
  const W = innerWidth, H = innerHeight, objR = $("obj").getBoundingClientRect();
  const top = 104, right = W - 14, bottom = H - (W < 640 ? 24 : 56);
  const placed = [];
  for (const id of ORDER) {
    const el = labelEls[id]; _v.fromArray(HOT[id].marker); _v.y += .14;
    _c.copy(_v).applyMatrix4(camera.matrixWorldInverse); const behind = _c.z > 0;
    _v.project(camera); let x = (_v.x * .5 + .5) * W, y = (-_v.y * .5 + .5) * H;
    if (behind) { x = W - x; y = H - y; }
    let edge = behind ? (x < W / 2 ? "l" : "r") : "";
    if (y < top) y = top; if (y > bottom) y = bottom;
    const left = y - 34 < objR.bottom + 8 ? Math.min(W * .45, objR.right + 14) : 14;
    if (x < left) { x = left; edge = "l"; } if (x > right) { x = right; edge = "r"; }
    if (behind) x = edge === "l" ? left : right;
    if (y < top) y = top; if (y > bottom) y = bottom;
    if (edge) for (const p of placed) if (p.edge === edge && Math.abs(p.y - y) < 34) y = p.y + 34;
    placed.push({ edge, y });
    el.dataset.edge = edge; el.classList.toggle("seen", done.has(id));
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(${edge === "r" ? "-100%" : edge === "l" ? "0" : "-50%"}, -100%)`;
  }
}

/* ---------------- picking ---------------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let hover = null, downAt = null;
function pick(e){ const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(pickables, false)[0]; return hit ? hit.object.userData.hot : null; }
function setGlow(id, on){ const g = hotMeshes[id]; if (!g) return; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.material !== screenMat) { o.material.emissive.set(on ? "#ff3d7f" : "#000000"); o.material.emissiveIntensity = on ? .28 : 1; } }); }
function hideTip(){ $("tip").style.display = "none"; if (hover) { setGlow(hover, false); hover = null; } document.body.style.cursor = ""; }
function onMove(e){
  if (!gl || current || fly || e.pointerType === "touch") return;
  const id = pick(e); const tip = $("tip");
  if (id !== hover) { if (hover) setGlow(hover, false); hover = id; if (id) setGlow(id, true); }
  if (id) { tip.innerHTML = `${HOT[id].label}<small>${HOT[id].sub}${done.has(id) ? " · seen" : ""}</small>`; tip.style.display = "block"; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; document.body.style.cursor = "pointer"; }
  else { tip.style.display = "none"; document.body.style.cursor = ""; }
}

/* ---------------- start ---------------- */
let ready = false, wantEnter = false;
const startId = HOT[location.hash.slice(1)] ? location.hash.slice(1) : null;
if (startId) { history.replaceState(null, "", location.pathname + location.search); history.pushState({ panel: startId }, "", "#" + startId); }
async function enter(){
  $("intro").classList.add("gone"); ["hudL", "hudR", "hint"].forEach(id => $(id).hidden = false);
  if (!gl) { if (startId) openPanel(startId); return; }
  camera.position.set(0, 1.45, -11); controls.target.set(0, 1.25, -1); camera.lookAt(controls.target);
  await flyTo(HOME.pos.toArray(), HOME.target.toArray(), reduce || startId ? .01 : 3.2);
  controls.enabled = true; labelsEl.dataset.on = "1";
  if (startId) go(startId);
  else toast("New objective", "Explore the office. Start with the binder on the desk.");
}
$("enter").addEventListener("click", () => { if (ready || !gl) enter(); else { wantEnter = true; $("enter").textContent = "Loading…"; } });

if (gl) {
  build().then(() => {
    ready = true; $("load").textContent = "Office ready";
    if (wantEnter || startId) enter();
    renderer.render(scene, camera);
  }).catch(err => { console.error(err); gl = false; $("nogl").classList.add("on"); });
  const cv = renderer.domElement;
  cv.addEventListener("pointermove", onMove);
  cv.addEventListener("pointerdown", e => { downAt = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", e => { if (!downAt || current || fly) return; const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (moved > 6) return; const id = pick(e); if (id) go(id); });
  addEventListener("resize", () => { if (!camera) return; camera.aspect = innerWidth / innerHeight; camera.fov = fovFor(); camera.updateProjectionMatrix(); setHome(); renderer.setSize(innerWidth, innerHeight, false); });
} else { $("load").textContent = ""; if (startId) enter(); }
