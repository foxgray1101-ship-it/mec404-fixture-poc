#!/usr/bin/env node
/* Generate the age-version pages from the scripts and timelines.  node ages/build-pages.mjs */
import fs from "node:fs/promises";
import path from "node:path";

const HERE = path.resolve(import.meta.dirname);
const TIERS = [
  { id: "kids", label: "5", dir: "../kids", title: "How we make things", mode: "play", note: "Very short sentences. Brick figures. 1 minute 37." },
  { id: "10", label: "10", dir: ".", title: "How we hold things still", mode: "play", note: "One idea at a time, with brick figures. No maths." },
  { id: "12", label: "12", dir: ".", title: "Making the same part twice", mode: "play", note: "Adds tolerances, 3-2-1 locating and a ten-part check." },
  { id: "15", label: "15", dir: ".", title: "Fixtures: locate, clamp, support, guide", mode: "sheet", note: "Engineering drawing. Introduces repeatability and capability." },
  { id: "18", label: "18", dir: ".", title: "Fixture design and work flow", mode: "sheet", note: "Full technical framing: force loops, PLC interlocks, documentation." },
];

const readJson = async (p, d) => { try { return JSON.parse(await fs.readFile(p, "utf8")); } catch { return d; } };
const mm = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

const meta = [];
for (const t of TIERS) {
  if (t.id === "kids") {
    const script = await readJson(path.join(HERE, "../kids/script.json"), {});
    const tl = await readJson(path.join(HERE, "../kids/video/timeline.json"), []);
    const total = tl.reduce((a, b) => Math.max(a, b.start + b.dur), 0);
    meta.push({ ...t, script, tl, total, video: "../kids/video/how-we-make-things.mp4", poster: "../kids/video/poster-title.jpg" });
    continue;
  }
  const script = await readJson(path.join(HERE, t.id, "script.json"), {});
  const tl = await readJson(path.join(HERE, t.id, "video", "timeline.json"), []);
  const total = tl.reduce((a, b) => Math.max(a, b.start + b.dur), 0);
  meta.push({ ...t, script, tl, total, video: `./video/age-${t.id}.mp4`, poster: `./video/poster-${script.scenes?.[0]?.id || "t"}.jpg` });
}

const CSS = await fs.readFile(path.join(HERE, "style.css"), "utf8").catch(() => "");

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} — MEC 404</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%232f6fd0'/%3E%3Crect x='9' y='20' width='14' height='6' rx='2' fill='%23f7c948'/%3E%3Crect x='11' y='9' width='10' height='8' rx='3' fill='%23f7c948'/%3E%3C/svg%3E" />
<link rel="stylesheet" href="./style.css" />
</head>
<body>
<header><a href="./index.html">← all ages</a><span>MEC 404 · fixtures &amp; work flow</span><a href="../index.html">full project</a></header>
${body}
<footer>Same project, different depth · MIT © David Sitthideth</footer>
</body>
</html>
`;

if (!CSS) throw new Error("ages/style.css missing");

await fs.writeFile(path.join(HERE, "style.css"), CSS);

// hub
const cards = meta.map((m) => `<a class="card tier-${m.id}" href="${m.id === "kids" ? "../kids/index.html" : `./${m.id}/index.html`}">
  <span class="age">AGE ${m.label}</span>
  <b>${m.title}</b>
  <span class="note">${m.note}</span>
  <span class="dur">${mm(m.total)} · ${m.script.scenes.length} chapters</span>
</a>`).join("\n");

await fs.writeFile(path.join(HERE, "index.html"), page("Five levels", `
<main>
  <h1>One project, five levels</h1>
  <p class="lede">The same three fixtures and one automated line, told five ways. Pick the level that fits
  the reader. Every version is a real film, not a summary of another one.</p>
  <div class="cards">${cards}</div>
  <p class="tip">All five come from one script spine and one renderer, so nothing contradicts anything:
  only the wording, the pace, and how much maths is on screen changes.</p>
</main>`), "utf8");

// tier pages
for (const m of meta) {
  if (m.id === "kids") continue;
  const chapters = (m.tl || []).map((c) => {
    const sc = m.script.scenes.find((s) => s.id === c.id) || {};
    return `<li><span class="t">${mm(c.start)}</span><span>${sc.title || c.id}</span></li>`;
  }).join("\n");
  const idx = TIERS.findIndex((t) => t.id === m.id);
  const prev = TIERS[idx - 1], next = TIERS[idx + 1];
  const nav = [
    prev ? `<a class="pill" href="${prev.id === "kids" ? "../kids/index.html" : `../${prev.id}/index.html`}">← age ${prev.label}</a>` : "",
    next ? `<a class="pill" href="${next.id === "kids" ? "../kids/index.html" : `../${next.id}/index.html`}">age ${next.label} →</a>` : "",
  ].join(" ");

  await fs.writeFile(path.join(HERE, m.id, "index.html"), page(`Age ${m.label}`, `
<main>
  <div class="head">
    <span class="age big">AGE ${m.label}</span>
    <h1>${m.title}</h1>
    <p class="lede">${m.note}</p>
  </div>
  <video class="film" controls preload="metadata" poster="${m.poster}">
    <source src="${m.video}" type="video/mp4" />
    Open <code>video/age-${m.id}.mp4</code> in a player instead.
  </video>
  <div class="row"><span class="mono">${mm(m.total)} · ${m.script.scenes.length} chapters · ${m.script.mode === "sheet" ? "engineering-drawing style" : "brick-figure style"} · voice ${m.script.voice.replace("en-US-", "")}</span><span>${nav}</span></div>
  <h2>Chapters</h2>
  <ul class="chapters">${chapters}</ul>
  <p class="tip">This film is generated from <code>ages/${m.id}/script.json</code>. Change a narration line and
  re-render with <code>node ages/render.mjs ${m.id}</code>; the chapter timings re-time themselves.</p>
</main>`), "utf8");
  console.log(`ages/${m.id}/index.html`);
}
console.log("ages/index.html");
