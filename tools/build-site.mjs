/* Build local HTML from the Markdown docs, plus a start-here landing page.
   No dependencies: a small converter that covers what these documents actually use
   (headings, lists, tables, bold, inline code, links, rules, blockquotes).
     node tools/build-site.mjs                                                  */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS = path.join(ROOT, "docs");

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

function mdToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let i = 0;
  let inList = false;

  const closeList = () => {
    if (inList) { out.push("</ul>"); inList = false; }
  };

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trimEnd();

    // table: header row followed by a separator row
    if (/^\|/.test(line) && /^\|[\s:|-]+\|$/.test((lines[i + 1] || "").trim())) {
      closeList();
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(line);
      out.push("<table><thead><tr>" + head.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>");
      i += 2;
      while (i < lines.length && /^\|/.test(lines[i].trim())) {
        out.push("<tr>" + cells(lines[i]).map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>");
        i++;
      }
      out.push("</tbody></table>");
      continue;
    }

    if (/^-{3,}$/.test(line.trim())) { closeList(); out.push("<hr />"); i++; continue; }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      closeList();
      const n = h[1].length;
      out.push(`<h${n}>${inline(h[2])}</h${n}>`);
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      closeList();
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, "")); i++; }
      out.push(`<blockquote>${inline(buf.join(" "))}</blockquote>`);
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inline(line.replace(/^\s*[-*]\s+/, ""))}</li>`);
      i++;
      continue;
    }

    if (line.trim() === "") { closeList(); i++; continue; }

    // paragraph: gather until blank / block start
    closeList();
    const buf = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,4}\s|\||>|\s*[-*]\s)/.test(lines[i])) {
      buf.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  closeList();
  return out.join("\n");
}

const page = (title, body, { home = false } = {}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' class='x' fill='%231b1f24'/%3E%3Cpath d='M8 22V10h10M8 16h8' stroke='%23c4571c' stroke-width='2.5' fill='none'/%3E%3C/svg%3E" />
<link rel="stylesheet" href="${home ? "" : "../"}assets/site.css" />
</head>
<body>
<header class="bar">
  <a class="brand" href="${home ? "./index.html" : "../index.html"}">MEC 404 · FIXTURES &amp; WORKFLOW</a>
  <nav>
    <a href="${home ? "./index.html" : "../index.html"}">Start</a>
    <a href="${home ? "./docs/SIX-DIVISIONS.html" : "./SIX-DIVISIONS.html"}">Six divisions</a>
    <a href="${home ? "./docs/POC_DESIGN.html" : "./POC_DESIGN.html"}">Design</a>
    <a href="${home ? "./docs/ACCEPTANCE_TEST.html" : "./ACCEPTANCE_TEST.html"}">Test</a>
    <a href="${home ? "./docs/ASSEMBLY_FLOW.html" : "./ASSEMBLY_FLOW.html"}">Line</a>
    <a href="${home ? "./video/out/fixture-poc.mp4" : "../video/out/fixture-poc.mp4"}">Video</a>
  </nav>
</header>
<main>
${body}
</main>
<footer class="foot">
  Original work · MIT © David Sitthideth · built from the MEC 404 challenge briefings and the BAS-META development plan
</footer>
</body>
</html>
`;

await fs.mkdir(path.join(ROOT, "assets"), { recursive: true });

const CSS = `:root{--paper:#f1f2ef;--ink:#1b1f24;--muted:#6b7480;--rule:#c9ced6;--accent:#c4571c;--card:#fff}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.6 "Segoe UI",Inter,system-ui,sans-serif}
header.bar{position:sticky;top:0;z-index:9;display:flex;gap:16px;align-items:center;justify-content:space-between;
  padding:12px 20px;background:rgba(241,242,239,.94);border-bottom:1px solid var(--rule);backdrop-filter:blur(6px)}
.brand{font:700 12px/1 ui-monospace,Consolas,monospace;letter-spacing:.16em;color:var(--ink);text-decoration:none}
header nav{display:flex;gap:14px;flex-wrap:wrap}
header nav a{font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.08em;color:var(--muted);text-decoration:none;text-transform:uppercase}
header nav a:hover{color:var(--accent)}
main{max-width:980px;margin:0 auto;padding:34px 22px 80px}
h1{font:700 30px/1.15 ui-monospace,Consolas,monospace;letter-spacing:-.01em;margin:0 0 6px}
h2{font:700 20px/1.25 ui-monospace,Consolas,monospace;margin:34px 0 8px;padding-top:10px;border-top:1px solid var(--rule)}
h3{font:700 15px/1.3 ui-monospace,Consolas,monospace;margin:22px 0 6px}
h4{font:700 13px/1.3 ui-monospace,Consolas,monospace;margin:16px 0 4px;color:var(--muted)}
p{margin:8px 0}
ul{margin:8px 0 8px 22px;padding:0}
li{margin:4px 0}
table{border-collapse:collapse;width:100%;margin:14px 0;font-size:14px;background:var(--card)}
th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--rule)}
th{font:700 10px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);background:#fafaf7}
tr:hover td{background:#fbfaf6}
code{font:12.5px/1.4 ui-monospace,Consolas,monospace;background:#e9ebe5;padding:1px 5px;border-radius:3px}
a{color:var(--accent)}
hr{border:0;border-top:1px solid var(--rule);margin:26px 0}
blockquote{margin:14px 0;padding:10px 14px;border-left:3px solid var(--accent);background:#faf8f3;color:#3c3a35}
.hero{border:1px solid var(--ink);padding:20px 22px;margin:0 0 26px;background:var(--card)}
.hero .kicker{font:700 10px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:var(--muted);text-transform:uppercase}
.hero h1{margin:10px 0 8px}
.hero p{margin:0;color:#3c3a35;max-width:62ch}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:18px 0 0}
.card{display:block;padding:14px 16px;border:1px solid var(--rule);border-left:4px solid var(--accent);background:var(--card);
  text-decoration:none;color:var(--ink);border-radius:4px}
.card:hover{border-color:var(--ink)}
.card b{display:block;font:700 13px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.04em;margin-bottom:4px}
.card span{font-size:13px;color:var(--muted)}
.video{width:100%;border:1px solid var(--ink);background:#000;margin:14px 0 6px}
.tip{border:1px solid var(--rule);background:#faf8f3;padding:12px 14px;margin:14px 0;font-size:14px}
.foot{max-width:980px;margin:0 auto;padding:20px 22px 40px;border-top:1px solid var(--rule);
  font:11px/1.5 ui-monospace,Consolas,monospace;color:var(--muted)}
pre{background:#101619;color:#cfd8d0;padding:12px;border-radius:6px;overflow:auto;font:12px/1.5 ui-monospace,Consolas,monospace}
`;
await fs.writeFile(path.join(ROOT, "assets", "site.css"), CSS);

const files = (await fs.readdir(DOCS)).filter((f) => f.endsWith(".md"));
for (const f of files) {
  const md = await fs.readFile(path.join(DOCS, f), "utf8");
  const title = (md.match(/^#\s+(.*)$/m) || [, f])[1];
  await fs.writeFile(
    path.join(DOCS, f.replace(/\.md$/, ".html")),
    page(title, mdToHtml(md)),
    "utf8",
  );
  console.log(`docs/${f.replace(/\.md$/, ".html")}`);
}

const index = `<section class="hero">
  <div class="kicker">MEC 404 · Fixtures and Workflow</div>
  <h1>Challenges 1–4 — proof of concept</h1>
  <p>Three fixtures on one base plate, an automated Lego-car line, and the tests that prove they
  repeat. Everything here runs offline. No install, no account.</p>
</section>

<h2>Start here</h2>
<div class="tip">
  <b>If you just cloned this:</b>
  <ol>
    <li>Open <code>index.html</code> (this page) in your browser.</li>
    <li>Press play on the video below. It is 11 minutes and it walks the whole process.</li>
    <li>Read <a href="./docs/SIX-DIVISIONS.html">Six divisions</a> first. It is written in plain words.</li>
    <li>Then open whichever document you need. They are all HTML — no app required.</li>
  </ol>
</div>

<div class="tip" style="border-left:4px solid var(--accent)">
  <b>Two versions of the same project.</b>
  This is the full one. There are also
  <a href="./ages/index.html">five age levels</a> — 5, 10, 12, 15 and 18 — same project, different depth.
</div>

<h2>The film</h2>
<video class="video" controls preload="metadata" poster="./video/out/poster-platform.jpg">
  <source src="./video/out/fixture-poc.mp4" type="video/mp4" />
  Your browser cannot play MP4. Open <code>video/out/fixture-poc.mp4</code> in a player instead.
</video>
<p style="font-size:13px;color:#6b7480">11:34 · 1280×720 · narrated · 37 chapters. Stills are in
<code>video/out/poster-*.jpg</code>.</p>

<h2>Documents</h2>
<div class="grid">
  <a class="card" href="./ages/index.html"><b>FIVE LEVELS</b><span>The same project told for ages 5, 10, 12, 15 and 18 — five films, one spine.</span></a>
  <a class="card" href="./kids/index.html"><b>AGE 5</b><span>1:37. Brick figures, six big ideas, very short sentences.</span></a>
  <a class="card" href="./docs/SIX-DIVISIONS.html"><b>SIX DIVISIONS</b><span>Plain words. Six parts, each with workflow, debris plan, and tidiness check.</span></a>
  <a class="card" href="./docs/POC_DESIGN.html"><b>DESIGN</b><span>The development plan: eight steps, locating, clamping, support, guidance, debris.</span></a>
  <a class="card" href="./docs/ACCEPTANCE_TEST.html"><b>ACCEPTANCE TEST</b><span>Ten parts. What to measure, with what, and what counts as pass.</span></a>
  <a class="card" href="./docs/ASSEMBLY_FLOW.html"><b>ASSEMBLY LINE</b><span>The automated Lego-car line: flow, eight steps per station, PLC, jam recovery.</span></a>
  <a class="card" href="./data/bom.csv"><b>BILL OF MATERIALS</b><span>20 line items, with a plain-language column for each part.</span></a>
  <a class="card" href="./README.md"><b>README (raw)</b><span>The project overview as Markdown, for the repo page.</span></a>
</div>

<h2>Rebuild the video</h2>
<pre>npm i -g edge-tts        # or: pip install edge-tts
node video/render.mjs    # needs ffmpeg, plus Edge on port 9334</pre>
<p style="font-size:13px;color:#6b7480">Narration lives in <code>video/script.json</code>; drawings in
<code>video/scene.js</code>. Change a line, re-render, and the chapters re-time themselves.</p>`;

await fs.writeFile(path.join(ROOT, "index.html"), page("MEC 404 — Challenges 1–4", index, { home: true }), "utf8");
console.log("index.html");
