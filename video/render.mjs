#!/usr/bin/env node
/* Render the PoC video: narration (Windows SAPI) → scene durations → deterministic
   canvas frames (headless Edge/CDP) → ffmpeg mux.

     node video/render.mjs            # full render
     node video/render.mjs --frames   # frames only (skip TTS/mux)

   Everything is reproducible: frame N is a pure function of the timeline in script.json.
*/
import fs from "node:fs/promises";
import fssync from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const HERE = path.resolve(import.meta.dirname);
const OUT = path.join(HERE, "out");
const FRAMES = path.join(HERE, "frames");
const TMP = path.join(HERE, "tmp");
const PORT = 8917;
const DEBUG = "http://127.0.0.1:9334";

const FFMPEG = findFfmpeg();
const FFPROBE = FFMPEG.replace(/ffmpeg\.exe$/i, "ffprobe.exe");
const PY = "C:/Users/Zeratul/AppData/Local/Programs/Python/Python312/python.exe";
const VOICE = process.env.VOICE || "en-US-BrianNeural";

function findFfmpeg() {
  const win = path.join(
    "C:", "Users", "Zeratul", "AppData", "Local", "Microsoft", "WinGet", "Packages",
    "Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe",
    "ffmpeg-9.1-full_build", "bin", "ffmpeg.exe",
  );
  if (fssync.existsSync(win)) return win;
  return "ffmpeg";
}

const script = JSON.parse(await fs.readFile(path.join(HERE, "script.json"), "utf8"));
const FPS = script.fps || 20;
const framesOnly = process.argv.includes("--frames");

const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 32 * 1024 * 1024 });

/* ---------- 1. narration + scene durations ---------- */
await fs.mkdir(TMP, { recursive: true });
await fs.mkdir(FRAMES, { recursive: true });
await fs.mkdir(OUT, { recursive: true });

const timeline = [];
let clock = 0;

for (let i = 0; i < script.scenes.length; i++) {
  const sc = script.scenes[i];
  const txt = path.join(TMP, `s${i}.txt`);
  const wav = path.join(TMP, `s${i}.wav`);
  await fs.writeFile(txt, sc.narration, "utf8");

  let audioDur = 0;
  if (!framesOnly) {
    // Neural TTS (edge-tts). Natural voice, no API key. Swap with VOICE=en-US-AndrewNeural.
    const mp3 = path.join(TMP, `s${i}.mp3`);
    sh(PY, ["-m", "edge_tts", "--voice", VOICE, "--rate=-4%", "--file", txt, "--write-media", mp3]);
    if (!fssync.existsSync(mp3)) throw new Error("TTS produced no audio for scene " + sc.id);
    sh(FFMPEG, ["-y", "-loglevel", "error", "-i", mp3, "-ar", "44100", "-ac", "1", wav]);
    audioDur = Number(sh(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nk=1:nw=1", wav]).trim());
  } else {
    const fallback = path.join(TMP, `s${i}.wav`);
    if (fssync.existsSync(fallback)) {
      audioDur = Number(sh(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nk=1:nw=1", fallback]).trim());
    }
  }

  const dur = Math.max(sc.min || 8, Math.ceil((audioDur + 1.0) * 2) / 2);
  const frames = Math.round(dur * FPS);
  timeline.push({ ...sc, index: i, wav: framesOnly ? null : wav, audioDur, start: clock, dur, frames });
  clock += dur;
  console.log(`  ${sc.id.padEnd(8)} audio ${audioDur.toFixed(2)}s → scene ${dur.toFixed(1)}s (${frames} frames)`);
}

const total = clock;
console.log(`timeline: ${total.toFixed(1)}s · ${Math.round(total * FPS)} frames at ${FPS} fps`);

/* ---------- 2. static server for the renderer ---------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = http.createServer(async (req, res) => {
  const p = new URL(req.url, "http://x").pathname === "/" ? "/index.html" : new URL(req.url, "http://x").pathname;
  try {
    const body = await fs.readFile(path.join(HERE, p.replace(/^\/+/, "")));
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("no");
  }
});
await new Promise((r) => server.listen(PORT, r));

/* ---------- 3. frames ---------- */
class CDP {
  constructor(ws) {
    this.ws = new WebSocket(ws);
    this.id = 0;
    this.p = new Map();
    this.ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.p.has(m.id)) {
        const { res, rej } = this.p.get(m.id);
        this.p.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      }
    });
  }
  ready() { return new Promise((res, rej) => { this.ws.addEventListener("open", res, { once: true }); this.ws.addEventListener("error", rej, { once: true }); }); }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.p.set(id, { res, rej }));
  }
  async eval(x) {
    const r = await this.send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "eval threw");
    return r.result.value;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page;
for (let i = 0; i < 40; i++) {
  try {
    const r = await fetch(`${DEBUG}/json/new?${encodeURIComponent(`http://localhost:${PORT}/`)}`, { method: "PUT" });
    if (r.ok) { page = await r.json(); break; }
  } catch {}
  await sleep(400);
}
if (!page) throw new Error("no headless browser on " + DEBUG);

const cdp = new CDP(page.webSocketDebuggerUrl);
await cdp.ready();
await cdp.send("Runtime.enable");
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

for (let i = 0; i < 50; i++) {
  if (await cdp.eval("!!(window.R && window.R.ready)").catch(() => false)) break;
  await sleep(150);
}
// hand the whole scene list to the renderer; it draws scene i at progress p
const loaded = await cdp.eval(`window.R.load(${JSON.stringify(timeline.map(({ wav, audioDur, ...sc }) => sc))})`);
console.log(`  renderer loaded ${loaded} scenes`);

let written = 0;
const t0 = Date.now();
for (const sc of timeline) {
  for (let f = 0; f < sc.frames; f++) {
    const p = f / Math.max(1, sc.frames - 1);
    await cdp.eval(`window.R.frame(${sc.index}, ${p.toFixed(6)})`);
    const shot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true });
    const file = path.join(FRAMES, `f_${String(written).padStart(5, "0")}.jpg`);
    await fs.writeFile(file, Buffer.from(shot.data, "base64"));
    written++;
    if (written % 200 === 0) {
      const rate = written / ((Date.now() - t0) / 1000);
      console.log(`  frames ${written}/${Math.round(total * FPS)} (${rate.toFixed(1)}/s)`);
    }
  }
  // poster frame from the middle of each scene, for the README
  const mid = Math.floor(sc.frames / 2);
  await fs.copyFile(path.join(FRAMES, `f_${String(written - sc.frames + mid).padStart(5, "0")}.jpg`), path.join(TMP, `poster-${sc.id}.jpg`)).catch(() => {});
  console.log(`  ${sc.id} rendered (${sc.frames} frames)`);
}

server.close();
console.log(`frames: ${written} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

if (framesOnly) process.exit(0);

/* ---------- 4. audio bed, padded to exact scene length ---------- */
const parts = [];
for (const sc of timeline) {
  const padded = path.join(TMP, `pad${sc.index}.wav`);
  sh(FFMPEG, ["-y", "-loglevel", "error", "-i", sc.wav, "-af", `apad,atrim=0:${sc.dur.toFixed(3)}`, "-ar", "44100", "-ac", "1", padded]);
  parts.push(padded);
}
const listFile = path.join(TMP, "audio.txt");
await fs.writeFile(listFile, parts.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
const narration = path.join(TMP, "narration.wav");
sh(FFMPEG, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", narration]);

/* ---------- 5. mux ---------- */
const mp4 = path.join(OUT, "fixture-poc.mp4");
sh(FFMPEG, [
  "-y", "-loglevel", "error",
  "-framerate", String(FPS),
  "-i", path.join(FRAMES, "f_%05d.jpg"),
  "-i", narration,
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium",
  "-c:a", "aac", "-b:a", "128k",
  "-movflags", "+faststart",
  "-shortest",
  mp4,
]);

const probe = JSON.parse(sh(FFPROBE, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", mp4]));
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
console.log(`\noutput: ${mp4}`);
console.log(`  ${v.width}x${v.height} ${v.codec_name} ${Number(probe.format.duration).toFixed(1)}s · audio ${a ? a.codec_name : "none"} · ${(Number(probe.format.size) / 1e6).toFixed(1)} MB`);

// poster
await fs.copyFile(path.join(TMP, "poster-anatomy.jpg"), path.join(OUT, "poster-anatomy.jpg")).catch(() => {});
await fs.copyFile(path.join(TMP, "poster-title.jpg"), path.join(OUT, "poster-title.jpg")).catch(() => {});
await fs.writeFile(path.join(OUT, "timeline.json"), JSON.stringify(timeline.map(({ wav, ...r }) => r), null, 2));
