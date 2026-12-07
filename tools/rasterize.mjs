import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { createCanvas } = require("@napi-rs/canvas");
const pdfjs = await import(pathToFileURL(require.resolve("pdfjs-dist/legacy/build/pdf.mjs")).href);

const OUT = path.join(import.meta.dirname, "pages");
await fs.mkdir(OUT, { recursive: true });

for (const file of process.argv.slice(2)) {
  const data = new Uint8Array(await fs.readFile(file));
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  const base = path.basename(file).match(/Challenge (\d)/)?.[1] || "x";
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const vp = page.getViewport({ scale: 2.0 });
    const canvas = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp, canvasFactory: { create: (w, h) => { const c = createCanvas(w, h); return { canvas: c, context: c.getContext("2d") }; }, reset: () => {}, destroy: () => {} } }).promise;
    const out = path.join(OUT, `c${base}-p${String(p).padStart(2, "0")}.png`);
    await fs.writeFile(out, await canvas.encode("png"));
    console.log(path.basename(out));
  }
}
