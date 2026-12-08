#!/usr/bin/env node
/* Render one age-tier film:  node ages/render.mjs 10|12|15|18
   Voice, pace and visual mode come from ages/<tier>/script.json.
   Needs: python + edge-tts, ffmpeg, headless Edge on :9334.                     */
import fs from "node:fs/promises";
import fssync from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";

const TIER = String(process.argv[2] || "").trim();
if (!["10", "12", "15", "18"].includes(TIER)) { console.error("usage: node ages/render.mjs 10|12|15|18"); process.exit(1); }

const HERE = path.resolve(import.meta.dirname);
const DIR = path.join(HERE, TIER);
const OUT = path.join(DIR, "video");
const FRAMES = path.join(HERE, "frames", TIER);
const TMP = path.join(HERE, "tmp", TIER);
const PORT = 8921;
const DEBUG = "http://127.0.0.1:9334";

const FFMPEG = (() => {
  const win = path.join("C:", "Users", "Zeratul", "AppData", "Local", "Microsoft", "WinGet", "Packages",
    "Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe", "ffmpeg-9.1-full_build", "bin", "ffmpeg.exe");
  return fssync.existsSync(win) ? win : "ffmpeg";
})();
const FFPROBE = FFMPEG.replace(/ffmpeg\.exe$/i, "ffprobe.exe");
const PY = process.env.PY || "C:/Users/Zeratul/AppData/Local/Programs/Python/Python312/python.exe";

const script = JSON.parse(await fs.readFile(path.join(DIR, "script.json"), "utf8"));
const FPS = 18;
const VOICE = process.env.VOICE || script.voice || "en-US-EmmaNeural";
const RATE = process.env.RATE || script.rate || "-5%";

const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 32 * 1024 * 1024 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await fs.mkdir(TMP, { recursive: true });
await fs.mkdir(FRAMES, { recursive: true });
await fs.mkdir(OUT, { recursive: true });

const timeline = [];
let clock = 0;
for (let i = 0; i < script.scenes.length; i++) {
  const sc = script.scenes[i];
  const txt = path.join(TMP, `s${i}.txt`);
  const wav = path.join(TMP, `s${i}.wav`);
  const mp3 = path.join(TMP, `s${i}.mp3`);
  await fs.writeFile(txt, sc.narration, "utf8");
  sh(PY, ["-m", "edge_tts", "--voice", VOICE, "--rate=" + RATE, "--file", txt, "--write-media", mp3]);
  sh(FFMPEG, ["-y", "-loglevel", "error", "-i", mp3, "-ar", "44100", "-ac", "1", wav]);
  const audioDur = Number(sh(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nk=1:nw=1", wav]).trim());
  const dur = Math.max(6.5, Math.ceil((audioDur + 1.0) * 2) / 2);
  const frames = Math.round(dur * FPS);
  timeline.push({ index: i, id: sc.id, start: clock, dur, frames });
  clock += dur;
  console.log(`  ${sc.id.padEnd(8)} ${audioDur.toFixed(1)}s → ${dur.toFixed(1)}s`);
}
console.log(`tier ${TIER}: ${clock.toFixed(0)}s · ${Math.round(clock * FPS)} frames`);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = http.createServer(async (req, res) => {
  const p = new URL(req.url, "http://x").pathname === "/" ? "/frame-renderer.html" : new URL(req.url, "http://x").pathname;
  try {
    const body = await fs.readFile(path.join(HERE, p.replace(/^\/+/, "")));
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end("no"); }
});
await new Promise((r) => server.listen(PORT, r));

class CDP {
  constructor(ws) { this.ws = new WebSocket(ws); this.id = 0; this.p = new Map();
    this.ws.addEventListener("message", (e) => { const m = JSON.parse(e.data);
      if (m.id && this.p.has(m.id)) { const { res, rej } = this.p.get(m.id); this.p.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } }); }
  ready() { return new Promise((res, rej) => { this.ws.addEventListener("open", res, { once: true }); this.ws.addEventListener("error", rej, { once: true }); }); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((res, rej) => this.p.set(id, { res, rej })); }
  async eval(x) { const r = await this.send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "threw"); return r.result.value; }
}

let page = null;
for (let i = 0; i < 40 && !page; i++) {
  try { const r = await fetch(`${DEBUG}/json/new?${encodeURIComponent(`http://localhost:${PORT}/`)}`, { method: "PUT" }); if (r.ok) page = await r.json(); }
  catch { /* retry */ }
  if (!page) await sleep(400);
}
if (!page) throw new Error("no headless browser on " + DEBUG);

const cdp = new CDP(page.webSocketDebuggerUrl);
await cdp.ready();
await cdp.send("Runtime.enable");
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 50; i++) { if (await cdp.eval("!!(window.R && window.R.ready)").catch(() => false)) break; await sleep(150); }
await cdp.eval(`window.R.load(${JSON.stringify({ mode: script.mode })}, ${JSON.stringify(script.scenes.map((s, i) => ({ ...s, index: i })))})`);

let n = 0;
const t0 = Date.now();
for (const sc of timeline) {
  for (let f = 0; f < sc.frames; f++) {
    await cdp.eval(`window.R.frame(${sc.index}, ${(f / Math.max(1, sc.frames - 1)).toFixed(6)})`);
    const shot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true });
    await fs.writeFile(path.join(FRAMES, `f_${String(n).padStart(5, "0")}.jpg`), Buffer.from(shot.data, "base64"));
    n++;
  }
}
server.close();
console.log(`frames ${n} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);

const parts = [];
for (const sc of timeline) {
  const padded = path.join(TMP, `pad${sc.index}.wav`);
  sh(FFMPEG, ["-y", "-loglevel", "error", "-i", path.join(TMP, `s${sc.index}.wav`),
    "-af", `apad,atrim=0:${sc.dur.toFixed(3)}`, "-ar", "44100", "-ac", "1", padded]);
  parts.push(padded);
}
const list = path.join(TMP, "audio.txt");
await fs.writeFile(list, parts.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
const narration = path.join(TMP, "narration.wav");
sh(FFMPEG, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", narration]);

const mp4 = path.join(OUT, `age-${TIER}.mp4`);
sh(FFMPEG, ["-y", "-loglevel", "error", "-framerate", String(FPS),
  "-i", path.join(FRAMES, "f_%05d.jpg"), "-i", narration,
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium",
  "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", mp4]);

for (const sc of timeline) {
  const t = (sc.start + sc.dur * 0.7).toFixed(2);
  sh(FFMPEG, ["-y", "-loglevel", "error", "-ss", t, "-i", mp4, "-frames:v", "1", "-q:v", "4", path.join(OUT, `poster-${sc.id}.jpg`)]);
}
const probe = JSON.parse(sh(FFPROBE, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", mp4]));
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
console.log(`${mp4}\n  ${v.width}x${v.height} ${v.codec_name} ${Number(probe.format.duration).toFixed(1)}s · ${a ? a.codec_name : "no audio"} · ${(Number(probe.format.size) / 1e6).toFixed(1)} MB · ${timeline.length} scenes`);
await fs.writeFile(path.join(OUT, "timeline.json"), JSON.stringify(timeline, null, 2));
