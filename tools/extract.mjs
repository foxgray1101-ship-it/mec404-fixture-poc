import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const pdfjs = await import(pathToFileURL(require.resolve("pdfjs-dist/legacy/build/pdf.mjs")).href);

const files = process.argv.slice(2);
for (const file of files) {
  const data = new Uint8Array(await fs.readFile(file));
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  const out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    // rebuild lines from positioned items
    const rows = new Map();
    for (const it of content.items) {
      if (!it.str) continue;
      const y = Math.round(it.transform[5] / 3) * 3;
      rows.set(y, (rows.get(y) || "") + it.str);
    }
    out.push([...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, s]) => s.trim()).filter(Boolean).join("\n"));
  }
  const name = path.basename(file).replace(/[^A-Za-z0-9]+/g, "-");
  const dest = path.join(import.meta.dirname, name + ".txt");
  await fs.writeFile(dest, out.join("\n\n=== PAGE ===\n\n"), "utf8");
  console.log(`${path.basename(file)}: ${doc.numPages} pages -> ${path.basename(dest)} (${out.join(" ").length} chars)`);
}
