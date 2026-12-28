{
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

// ---------- Drawings ----------
const leaf = (x, y, turn, size, fill, vein, spots) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><path d="M0 0C-26-12-30-44 0-70C30-44 26-12 0 0Z" fill="${fill}"/><path d="M0 0C26-12 30-44 0-70Z" fill="#0b2a1a" opacity=".16"/><path d="M0 0V-58M0-18L-13-30M0-18L13-30M0-34L-11-45M0-34L11-45" stroke="${vein}" stroke-width="2" fill="none"/>${spots ? `<g fill="#7a4218"><circle cx="-10" cy="-24" r="5"/><circle cx="9" cy="-40" r="6"/><circle cx="-5" cy="-50" r="3.5"/><circle cx="12" cy="-20" r="3"/></g>` : ""}</g>`;
function plant(kind) {
  const pot = `<path d="M52 158H148L138 222H62Z" fill="#c8643c"/><path d="M112 158H148L138 222H108Z" fill="#8f3f22" opacity=".45"/><rect x="46" y="148" width="108" height="16" rx="4" fill="#dd7a4e"/><ellipse cx="100" cy="149" rx="46" ry="5" fill="#432817"/>`;
  if (kind === "thirsty") return pot + `<path d="M100 148C98 110 104 82 128 74C146 70 154 82 156 96" stroke="#7d8f45" stroke-width="6" fill="none"/>` +
    [[100,112,-140,.8],[108,92,150,.85],[134,74,172,.9],[156,94,184,.85],[102,126,130,.65]].map(a => leaf(...a, "#93a04c", "#c3cb86")).join("");
  const s = kind === "spotted", c = s ? "#dcbf3a" : "#4fa35a", v = s ? "#f4e08a" : "#a5dba0";
  return pot + `<path d="M100 148C96 116 104 90 100 56" stroke="${s ? "#96a043" : "#357a43"}" stroke-width="6" fill="none"/>` +
    [[99,122,-68,.8],[99,116,66,.8],[100,92,-50,.9],[101,86,52,.9],[100,60,-14,.8],[100,62,28,.7]].map(a => leaf(...a, c, v, s)).join("");
}
$("hero").innerHTML = `<rect y="244" width="420" height="56" fill="#7a4a2b"/><rect y="244" width="420" height="8" fill="#9a6340"/><circle cx="330" cy="62" r="42" fill="#f6c94f"/><g transform="translate(0 6) scale(1.09)">${plant("healthy")}<g fill="#e8412f"><circle cx="86" cy="42" r="7"/><circle cx="96" cy="36" r="8"/></g></g><g transform="translate(200 6) scale(1.09)">${plant("thirsty")}</g>`;

// ---------- Pages ----------
const pages = ["home", "check", "results", "how"];
function show() {
  const id = pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  pages.forEach(p => { $(p).hidden = p !== id; });
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}
addEventListener("hashchange", show); show();

// ---------- The AI model ----------
let model = null, loading = null;
const names = { healthy: "Healthy", thirsty: "Thirsty", spotted: "Yellow or spotted" };
function toLabel(text) {
  const t = text.toLowerCase();
  if (/thirst|droop|dry/.test(t)) return "thirsty";
  if (/yellow|spot/.test(t)) return "spotted";
  if (/healthy/.test(t) && !/unhealthy|not/.test(t)) return "healthy";
  return null;
}
const addScript = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Could not load " + src)); document.head.append(s); });
async function library() { if (!window.tf) await addScript("lib/tf.min.js"); if (!window.tmImage) await addScript("lib/teachablemachine-image.min.js"); }
function accept(m) {
  const bad = m.getClassLabels().filter(l => !toLabel(l));
  if (bad.length) throw new Error("These labels need new names in Teachable Machine: " + bad.join(", ") + ". Use healthy, thirsty, and yellow or spotted.");
  model = m; help();
}
async function readPhoto(img) {
  const size = 224, c = document.createElement("canvas"), side = Math.min(img.naturalWidth, img.naturalHeight);
  c.width = c.height = size;
  c.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
  const top = (await model.predict(c)).sort((a, b) => b.probability - a.probability)[0];
  return { label: toLabel(top.className), confidence: Math.round(top.probability * 100) };
}
if (SETTINGS.model) loading = library().then(() => tmImage.load(SETTINGS.model + "model.json", SETTINGS.model + "metadata.json")).then(accept).catch(e => { $("photoHelp").textContent = "The AI model didn't load. " + e.message; });
$("modelFiles").onchange = async e => {
  const f = [...e.target.files], pick = re => f.find(x => re.test(x.name)), m = pick(/^model.*\.json$/i), w = pick(/\.bin$/i), d = pick(/^metadata.*\.json$/i);
  if (!m || !w || !d) { $("modelMsg").textContent = "Please choose all three files: model.json, weights.bin and metadata.json."; return; }
  $("modelMsg").textContent = "Loading the model…";
  try { await library(); accept(await tmImage.loadFromFiles(m, w, d)); $("modelMsg").textContent = "Your model is ready. Open Check and add a photo. It stays loaded until you close or reload this page."; }
  catch (err) { $("modelMsg").textContent = "That didn't work. " + err.message; }
};
function help() { $("photoHelp").textContent = model ? "Fill the picture with one plant or leaf." : SETTINGS.model ? "Loading the AI model…" : "Demo mode: tap a sample plant. The AI model isn't added yet, so your own photos can't be checked."; }

// ---------- Check my plant ----------
const samples = [
  { name: "Healthy", kind: "healthy", label: "healthy", confidence: 91, soil: [8, 7, 6] },
  { name: "Drooping", kind: "thirsty", label: "thirsty", confidence: 86, soil: [5, 3, 2] },
  { name: "Wet soil", kind: "thirsty", label: "thirsty", confidence: 82, soil: [9, 9, 9] },
  { name: "Spotted", kind: "spotted", label: "spotted", confidence: 58, soil: [6, 6, 5] }
];
let sample = 0, photoUrl = null;
const soil = [0, 1, 2].map(i => $("soil" + i));
$("plant").innerHTML = SETTINGS.plants.map((p, i) => `<option value="${i}">${esc(p.name)}</option>`).join("");
$("samples").innerHTML = samples.map((s, i) => `<button type="button" data-i="${i}"><svg viewBox="20 0 170 228" aria-hidden="true">${plant(s.kind)}</svg>${s.name}</button>`).join("");
const keep = () => { try { localStorage.setItem("plantReadings", JSON.stringify([$("plant").value, ...soil.map(s => s.value)])); } catch {} };
function mark() { [...$("samples").children].forEach((b, i) => b.setAttribute("aria-pressed", i === sample)); $("photo").style.display = photoUrl ? "block" : "none"; }
function dropPhoto() { if (photoUrl) URL.revokeObjectURL(photoUrl); photoUrl = null; }
function useSample(i) { dropPhoto(); sample = i; samples[i].soil.forEach((v, n) => { soil[n].value = v; }); mark(); check(); }
$("samples").onclick = e => { const b = e.target.closest("button"); if (b) useSample(+b.dataset.i); };
const waiting = text => { $("out").innerHTML = `<h2>Ready when you are</h2><p>${text}</p>`; };
for (const id of ["camera", "gallery"]) $(id).onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  dropPhoto(); photoUrl = URL.createObjectURL(f); $("photo").src = photoUrl;
  if (sample !== null) soil.forEach(s => { s.value = ""; });
  sample = null; $("err").textContent = ""; mark(); e.target.value = "";
  waiting("Add your soil readings if you have them, then press Check this plant.");
};
const wrong = text => { $("err").textContent = text; };
async function check() {
  wrong("");
  const readings = soil.map(s => s.value.trim() === "" && !s.validity.badInput ? null : s.valueAsNumber);
  if (readings.some(r => r !== null && !(r >= 1 && r <= 10))) return wrong("Soil readings must be from 1 to 10.");
  let answer;
  if (sample !== null) answer = samples[sample];
  else if (!photoUrl) return wrong("Add a photo or tap a sample plant first.");
  else {
    if (loading) { waiting("Loading the AI model…"); await loading; }
    if (!model) { waiting("The AI model isn't added yet, so this photo can't be checked. Tap a sample plant to see how the app will work."); return; }
    try { await $("photo").decode(); answer = await readPhoto($("photo")); } catch { waiting("Try a different picture."); return wrong("This photo couldn't be read."); }
  }
  const p = SETTINGS.plants[$("plant").value], droop = predictDroop(readings, p.droopLevel), r = suggest(answer.label, answer.confidence, readings[2], droop, SETTINGS);
  const soilText = { missing: "Add three daily readings to see a prediction.", noLevel: "No droop level measured for this plant yet, so there's no prediction.", now: "The soil is already at the droop level.", notFalling: "The soil isn't drying out, so there's no prediction.", falling: "Drooping likely in " + (droop.days === undefined ? "" : daysInWords(droop.days)) + ", if it keeps drying at the same speed." }[droop.state];
  $("out").innerHTML = `${sample !== null ? `<span class="mode">Demo: sample answer, not from the AI</span>` : ""}<h2>${esc(r.title)}</h2><p class="todo">${esc(r.todo)}</p><dl><div><dt>Photo</dt><dd>${names[answer.label]}, ${answer.confidence}% confident<div class="track"><i style="width:${answer.confidence}%"></i></div></dd></div><div><dt>Soil</dt><dd>${esc(soilText)}</dd></div></dl><p style="margin:18px 0 0"><small>${p.isExample && (droop.state === "falling" || droop.state === "now") ? "The droop level is an example until it has been measured. " : ""}Student project. It can make mistakes.</small></p>`;
}
$("form").onsubmit = async e => { e.preventDefault(); await check(); if (!$("err").textContent && innerWidth < 760) $("out").scrollIntoView({ block: "start" }); };
$("form").addEventListener("input", keep);
$("plant").onchange = () => { if (sample !== null) check(); };
$("reset").onclick = () => { try { localStorage.removeItem("plantReadings"); } catch {} dropPhoto(); sample = null; soil.forEach(s => { s.value = ""; }); $("plant").value = 0; wrong(""); mark(); waiting("Add a photo or tap a sample plant."); };
help(); useSample(0);
try { const old = JSON.parse(localStorage.getItem("plantReadings")); if (old) { if (SETTINGS.plants[old[0]]) $("plant").value = old[0]; soil.forEach((s, i) => { s.value = old[i + 1] || ""; }); check(); } } catch {}

// ---------- Results ----------
const bar = (name, value, max, unit, alt) => `<div class="bar ${alt ? "alt" : ""}"><b>${name}</b><div><i style="width:${value === null ? 0 : Math.max(0, Math.min(100, value / max * 100))}%"></i></div><span>${value === null ? "Not yet" : value + unit}</span></div>`;
const a = SETTINGS.accuracy, d = SETTINGS.daysGained;
$("acc").innerHTML = bar("Plain, Model A", a.plainA, 100, "%") + bar("Plain, Model B", a.plainB, 100, "%", 1) + bar("Real, Model A", a.realA, 100, "%") + bar("Real, Model B", a.realB, 100, "%", 1);
const most = Math.max(1, d.soil || 0, d.ai || 0);
$("days").innerHTML = bar("Soil readings", d.soil, most, " days") + bar("Photo AI", d.ai, most, " days", 1);
const all = [...Object.values(a), ...Object.values(d)];
$("status").textContent = all.every(v => v === null) ? "The experiment is still running. Results will appear here once they have been measured." : all.includes(null) ? "Some results are still being measured." : "Tested on plants the AI had never seen.";

// ---------- Offline use, once the site is on its own web address ----------
if ("serviceWorker" in navigator && location.protocol === "https:" && self === top) navigator.serviceWorker.register("sw.js").catch(() => {});
}
