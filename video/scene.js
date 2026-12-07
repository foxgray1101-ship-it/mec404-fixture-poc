/* Deterministic, data-driven renderer for the MEC 404 PoC film.
   Scenes come from video/script.json; each declares a `kind` and its content.
   Frame N of scene i is a pure function of (i, p) — so the film re-renders identically. */

const W = 1280;
const H = 720;
const INK = "#1b1f24";
const MUTED = "#6b7480";
const RULE = "#c9ced6";
const PAPER = "#f1f2ef";
const PAPER2 = "#e6e8e3";
const ORANGE = "#c4571c";
const BLUE = "#1f5f8b";
const GREEN = "#2f6f4f";
const RED = "#9c3b2e";

const cv = document.getElementById("stage");
const ctx = cv.getContext("2d");

let SCENES = [];
let CUR = null;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => 1 - Math.pow(1 - clamp01(v), 3);
const phase = (p, a, b) => ease((p - a) / Math.max(1e-6, b - a));

function font(size, weight = 400) {
  ctx.font = `${weight} ${size}px ui-monospace, "SF Mono", Consolas, monospace`;
  ctx.textBaseline = "alphabetic";
}
function text(str, x, y, size, color = INK, { weight = 400, align = "left", alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
  ctx.restore();
  ctx.textAlign = "left";
}
function line(x1, y1, x2, y2, color = RULE, w = 1, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}
function rect(x, y, w, h, fill, stroke = null, r = 0, lw = 1.4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function circle(x, y, r, fill, stroke = null, w = 1.4) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
function arrow(x1, y1, x2, y2, color = ORANGE, w = 2, head = 9) {
  line(x1, y1, x2, y2, color, w);
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a - 0.4), y2 - head * Math.sin(a - 0.4));
  ctx.lineTo(x2 - head * Math.cos(a + 0.4), y2 - head * Math.sin(a + 0.4));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function chip(str, x, y, fg = PAPER, bg = GREEN) {
  font(12, 700);
  const w = ctx.measureText(str).width + 18;
  rect(x, y - 15, w, 24, bg, null, 3);
  text(str, x + 9, y + 1, 12, fg, { weight: 700 });
  return w;
}
function dim(x1, y1, x2, y2, label, off = 0, vertical = false) {
  line(x1, y1, x2, y2, BLUE, 1.2);
  line(x1 - 5, y1 - 5, x1 + 5, y1 + 5, BLUE, 1.2);
  line(x2 - 5, y2 - 5, x2 + 5, y2 + 5, BLUE, 1.2);
  text(label, (x1 + x2) / 2, (y1 + y2) / 2 + off, 12, BLUE, { align: "center", weight: 700 });
  void vertical;
}

/* ---------- sheet frame ---------- */
function sheet(chapter, title) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = "#dfe2dd";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();

  rect(24, 20, W - 48, H - 40, null, INK, 0, 1.2);
  line(24, 84, W - 24, 84, INK, 1.2);
  line(24, H - 52, W - 24, H - 52, INK, 1.2);

  text(chapter || "", 40, 58, 11, MUTED, { weight: 700 });
  text((title || "").toUpperCase(), W - 40, 58, 11, INK, { align: "right", weight: 700 });
  text("MEC 404 · FIXTURES AND WORKFLOW · PROOF OF CONCEPT", 40, H - 26, 10, MUTED, { weight: 600 });
  text("REV C · FULL WALKTHROUGH", W - 40, H - 26, 10, MUTED, { align: "right" });
}

/* ---------- figures ---------- */
const FIG = {
  platform(x, y, w, h, p) {
    const cx = x + w / 2;
    const cy = y + h / 2 + 10;
    const pw = Math.min(w * 0.82, 420);
    const ph = pw * 0.62;

    ctx.save();
    ctx.globalAlpha = phase(p, 0.05, 0.25);
    rect(cx - pw * 0.34, cy - ph * 0.85, pw * 0.68, ph * 0.34, "#dfe2dd", INK, 2);
    text("MODULE", cx, cy - ph * 0.92, 10, MUTED, { align: "center", weight: 700 });
    ctx.restore();

    rect(cx - pw / 2, cy - ph / 2, pw, ph, null, INK, 2);
    for (let i = 1; i < 6; i++) line(cx - pw / 2 + i * (pw / 6), cy - ph / 2, cx - pw / 2 + i * (pw / 6), cy + ph / 2, RULE);
    for (let i = 1; i < 4; i++) line(cx - pw / 2, cy - ph / 2 + i * (ph / 4), cx + pw / 2, cy - ph / 2 + i * (ph / 4), RULE);

    ctx.save(); ctx.globalAlpha = phase(p, 0.2, 0.4);
    circle(cx - pw * 0.3, cy + ph / 2 - 16, 5, BLUE);
    circle(cx + pw * 0.3, cy + ph / 2 - 16, 5, BLUE);
    circle(cx - pw * 0.42, cy, 4, ORANGE);
    circle(cx + pw * 0.42, cy, 4, ORANGE);
    ctx.restore();

    text("Ø8 DOWELS", cx - pw * 0.3, cy + ph / 2 + 4, 9, BLUE, { align: "center", weight: 700 });
    text("M6 THUMBSCREWS", cx + pw * 0.42, cy - 12, 9, ORANGE, { align: "right", weight: 700 });
    dim(cx - pw / 2, cy + ph / 2 + 26, cx + pw / 2, cy + ph / 2 + 26, "300", 14);
  },

  "321"(x, y, w, h, p) {
    const cx = x + w / 2;
    const cy = y + h * 0.62;
    const s = Math.min(w, h) * 0.26;

    // primary plane
    ctx.save(); ctx.globalAlpha = phase(p, 0.05, 0.25);
    ctx.beginPath();
    ctx.moveTo(cx - s, cy);
    ctx.lineTo(cx - s * 0.4, cy + s * 0.34);
    ctx.lineTo(cx + s * 1.1, cy + s * 0.34);
    ctx.lineTo(cx + s * 0.5, cy);
    ctx.closePath();
    ctx.fillStyle = "#dfe2dd";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text("3 DOF", cx - s * 0.1, cy + s * 0.62, 11, INK, { align: "center", weight: 700 });
    ctx.restore();

    // secondary plane (back wall)
    ctx.save(); ctx.globalAlpha = phase(p, 0.2, 0.4);
    ctx.beginPath();
    ctx.moveTo(cx - s, cy);
    ctx.lineTo(cx - s * 0.4, cy + s * 0.34);
    ctx.lineTo(cx - s * 0.4, cy - s * 0.5);
    ctx.lineTo(cx - s, cy - s * 0.9);
    ctx.closePath();
    ctx.fillStyle = "#e8eae6";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text("2 DOF", cx - s * 0.86, cy - s * 0.1, 11, INK, { align: "center", weight: 700 });
    ctx.restore();

    // tertiary stop
    ctx.save(); ctx.globalAlpha = phase(p, 0.35, 0.55);
    rect(cx + s * 0.5, cy - s * 0.3, 10, s * 0.64, BLUE, INK, 1);
    text("1 DOF", cx + s * 0.62, cy + 4, 11, BLUE, { weight: 700 });
    ctx.restore();

    // part
    ctx.save(); ctx.globalAlpha = phase(p, 0.5, 0.7);
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.62, cy - s * 0.1);
    ctx.lineTo(cx - s * 0.3, cy + s * 0.08);
    ctx.lineTo(cx + s * 0.42, cy + s * 0.08);
    ctx.lineTo(cx + s * 0.14, cy - s * 0.1);
    ctx.closePath();
    ctx.fillStyle = "#cbb08c";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  },

  clamp(x, y, w, h, p) {
    const cx = x + w / 2;
    const cy = y + h * 0.58;
    const bw = Math.min(w * 0.7, 340);

    rect(cx - bw / 2, cy, bw, 14, "#dfe2dd", INK, 1);
    rect(cx - bw / 2, cy - 26, bw, 26, "#cbb08c", INK, 1);

    // hole
    circle(cx, cy - 13, 7, PAPER, INK, 1.4);
    text("HOLE", cx, cy - 30, 9, MUTED, { align: "center" });

    // clamp arrows either side
    ctx.save(); ctx.globalAlpha = phase(p, 0.1, 0.4);
    arrow(cx - bw * 0.28, cy - 84, cx - bw * 0.28, cy - 34, ORANGE, 2);
    arrow(cx + bw * 0.28, cy - 84, cx + bw * 0.28, cy - 34, ORANGE, 2);
    text("CLAMP", cx - bw * 0.28, cy - 92, 10, ORANGE, { align: "center", weight: 700 });
    ctx.restore();

    // distorted clamp (bad)
    ctx.save(); ctx.globalAlpha = phase(p, 0.45, 0.7);
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(cx - bw / 2, cy - 8);
    ctx.quadraticCurveTo(cx, cy - 60, cx + bw / 2, cy - 8);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    text("BAD: CLAMP ON THE HOLE → DISHING", cx, cy + 34, 10, RED, { align: "center", weight: 700 });
    ctx.restore();
  },

  board(x, y, w, h, p) {
    const bx = x + w * 0.1;
    const by = y + h * 0.45;
    const bw = w * 0.8;
    const bh = Math.max(26, h * 0.13);
    rect(bx, by, bw, bh, "#cbb08c", INK, 1.6);
    // end grain
    for (let i = 0; i < 8; i++) line(bx + 4, by + 6 + i * (bh / 9), bx + 16, by + 6 + i * (bh / 9), "#a98c66", 1);
    dim(bx, by + bh + 22, bx + bw, by + bh + 22, "305 mm", 14);
    // thickness
    line(bx + bw + 26, by, bx + bw + 26, by + bh, BLUE, 1.2);
    text("17", bx + bw + 34, by + bh / 2 + 4, 11, BLUE, { weight: 700 });
    text("59 wide × 17 thick · 305 long", x + w / 2, y + h * 0.24, 12, MUTED, { align: "center", weight: 600 });
    // hole
    ctx.save(); ctx.globalAlpha = phase(p, 0.35, 0.6);
    circle(bx + bw * 0.22, by + bh / 2, 6, PAPER, INK, 1.4);
    arrow(bx + bw * 0.22, by - 26, bx + bw * 0.22, by - 4, ORANGE, 2);
    text("Ø6–10 THROUGH 17", bx + bw * 0.22, by - 34, 10, ORANGE, { align: "center", weight: 700 });
    ctx.restore();
  },

  channel(x, y, w, h, p) {
    const cx = x + w * 0.12;
    const cw = w * 0.76;
    const cy = y + h * 0.6;
    // channel walls
    rect(cx - 12, cy - 70, 12, 96, "#d8dbd6", INK, 1);
    rect(cx + cw, cy - 70, 12, 96, "#d8dbd6", INK, 1);
    rect(cx - 12, cy + 18, cw + 24, 12, "#d8dbd6", INK, 1);
    // backing
    rect(cx, cy + 8, cw, 10, "#c2a888", INK, 1);
    // board
    rect(cx + 6, cy - 14, cw - 20, 22, "#cbb08c", INK, 1);
    // stop
    rect(cx + cw - 8, cy - 40, 12, 58, BLUE, INK, 1);
    text("STOP", cx + cw - 2, cy - 48, 9, BLUE, { align: "center", weight: 700 });
    // clamp
    ctx.save(); ctx.globalAlpha = phase(p, 0.15, 0.4);
    rect(cx + 90, cy - 26, 8, 14, "#8d949c", INK, 1);
    arrow(cx + 94, cy - 74, cx + 94, cy - 30, ORANGE, 2);
    text("CLAMP 25 mm FROM HOLE", cx + 94, cy - 82, 9, ORANGE, { align: "center", weight: 700 });
    ctx.restore();
    // bushing + drill
    rect(cx + 118, cy - 108, 64, 12, "#b7bcc3", INK, 1);
    rect(cx + 142, cy - 108, 14, 20, "#9aa1a9", INK, 1);
    if (p > 0.3) {
      const d = phase(p, 0.3, 0.55);
      rect(cx + 145, cy - 108 - 70 + d * 48, 8, 70, "#9aa1a9", INK, 1);
      circle(cx + 149, cy - 38 + d * 24, 4, "#c8ccd2", INK, 1);
    }
    text("BACKING 6 mm MDF", cx + cw / 2, cy + 44, 10, ORANGE, { align: "center", weight: 700 });
  },

  tube(x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h * 0.56;
    const R = Math.min(w, h) * 0.24;
    circle(cx, cy, R, "#cfd3cd", INK, 2);
    circle(cx, cy, R * 0.78, PAPER, INK, 2);
    // centreline
    ctx.save();
    ctx.setLineDash([6, 4]);
    line(cx - R - 24, cy, cx + R + 24, cy, ORANGE, 1.4);
    ctx.restore();
    // split line
    line(cx, cy - R - 16, cx, cy + R + 16, BLUE, 2);
    text("CUT PLANE", cx + 8, cy - R - 22, 10, BLUE, { weight: 700 });
    dim(cx - R, cy + R + 34, cx + R, cy + R + 34, "OD 48.3", 14);
    text("ID 38.1 · WALL 5.1", cx, cy - 8, 10, MUTED, { align: "center" });
  },

  cradle(x, y, w, h, p) {
    const cx = x + w / 2;
    const cy = y + h * 0.56;
    const R = Math.min(w, h) * 0.23;

    ctx.beginPath();
    ctx.arc(cx, cy, R + 10, Math.PI, 0, false);
    ctx.lineTo(cx + R + 10, cy + 44);
    ctx.lineTo(cx - R - 10, cy + 44);
    ctx.closePath();
    ctx.fillStyle = "#dfe2dd";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, R, Math.PI, 0, false);
    ctx.lineTo(cx + R, cy + 6);
    ctx.lineTo(cx - R, cy + 6);
    ctx.closePath();
    ctx.fillStyle = "#cfd3cd";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    rect(cx - 6, cy - R - 10, 12, 26, PAPER, INK, 1);
    text("KERF SLOT", cx, cy - R - 20, 9, ORANGE, { align: "center", weight: 700 });

    const cut = phase(p, 0.2, 0.55);
    rect(cx - 84, cy - R - 150 + cut * 140, 168, 40, "#9aa1a9", INK, 1.4);
    if (cut > 0.5) {
      const gap = phase(p, 0.6, 0.85) * 20;
      line(cx - gap, cy - 4, cx - gap, cy + 10, ORANGE, 2);
      line(cx + gap, cy - 4, cx + gap, cy + 10, ORANGE, 2);
    }
    [[-96, -1], [96, 1]].forEach(([dx, dir]) => {
      ctx.save(); ctx.globalAlpha = phase(p, 0.1, 0.3);
      rect(cx + dx - 20, cy - R - 2, 40, 12, "#8d949c", INK, 1);
      arrow(cx + dx + dir * 14, cy - R - 22, cx + dx + dir * 5, cy - R - 6, ORANGE, 2);
      ctx.restore();
    });
    text("CLAMPS EITHER SIDE", cx, cy + 66, 10, ORANGE, { align: "center", weight: 700 });
  },

  sheet(x, y, w, h) {
    const s = Math.min(w * 0.5, h * 0.42);
    const cx = x + w / 2;
    const cy = y + h * 0.54;
    rect(cx - s / 2, cy - s / 2, s, s, "#cfd3cd", INK, 2);
    for (let i = 0; i < 4; i++) circle(cx - s * 0.3 + i * s * 0.2, cy, 5, PAPER, INK, 1);
    dim(cx - s / 2, cy + s / 2 + 24, cx + s / 2, cy + s / 2 + 24, "59 mm", 14);
    text("1.0 mm THICK", cx, cy - s / 2 - 14, 11, MUTED, { align: "center", weight: 600 });
  },

  sheetfix(x, y, w, h, p) {
    const bx = x + w * 0.1;
    const bw = w * 0.8;
    const cy = y + h * 0.6;
    rect(bx - 16, cy + 16, bw + 32, 30, "#c2a888", INK, 1);
    text("6 mm MDF BACKING", bx + bw / 2, cy + 64, 10, ORANGE, { align: "center", weight: 700 });
    rect(bx, cy, bw, 12, "#cfd3cd", INK, 1.4);
    const cl = phase(p, 0.1, 0.35);
    rect(bx - 8, cy - 40 - cl * 6, bw + 16, 22, "#b9d2dd", INK, 1.4);
    rect(bx + bw * 0.56, cy - 40 - cl * 6, 42, 22, PAPER, INK, 1);
    text("PRESSURE PLATE", bx + bw * 0.24, cy - 48 - cl * 6, 10, MUTED, { weight: 700 });
    rect(bx + bw * 0.585, cy - 74 - cl * 6, 28, 20, "#9aa1a9", INK, 1);
    if (p > 0.3) {
      const d = phase(p, 0.3, 0.6);
      rect(bx + bw * 0.6, cy - 74 - cl * 6 - 60 + d * 40, 10, 60, "#9aa1a9", INK, 1);
    }
    arrow(bx + 30, cy - 82, bx + 30, cy - 46, ORANGE, 2);
    arrow(bx + bw - 30, cy - 82, bx + bw - 30, cy - 46, ORANGE, 2);
    text("CLAMP AROUND THE HOLE", bx + bw / 2, cy - 92, 10, ORANGE, { align: "center", weight: 700 });
  },
};

/* ---------- scene kinds ---------- */
function bodyArea() {
  return { x: 40, y: 104, w: W - 80, h: H - 176 };
}

function drawBullets(sc, p) {
  const area = bodyArea();
  const hasFig = !!sc.figure;
  const colW = hasFig ? area.w * 0.5 : area.w;
  const items = sc.items || [];
  const startY = area.y + 26;
  const rowH = Math.min(84, (area.h - 40) / Math.max(1, items.length));

  items.forEach((it, i) => {
    const a = phase(p, 0.05 + i * 0.06, 0.22 + i * 0.06);
    const y = startY + i * rowH;
    ctx.save();
    ctx.globalAlpha = a;
    text("▸", area.x, y, 14, ORANGE, { weight: 700 });
    text(it[0], area.x + 22, y, 13, INK, { weight: 700 });
    wrap(it[1], area.x + 22, y + 20, colW * 0.28, 13, 12, MUTED);
    ctx.restore();
  });

  if (hasFig && FIG[sc.figure]) {
    const fx = area.x + area.w * 0.54;
    const fw = area.w * 0.44;
    const fy = area.y + 8;
    const fh = area.h - 20;
    ctx.save();
    ctx.globalAlpha = phase(p, 0.25, 0.5);
    rect(fx, fy, fw, fh, "rgba(255,255,255,0.55)", RULE, 4, 1);
    ctx.restore();
    FIG[sc.figure](fx + 12, fy + 16, fw - 24, fh - 32, p);
  }
}

function wrap(str, x, y, maxW, size, lead, color) {
  font(size, 400);
  const words = String(str).split(" ");
  let row = "";
  let yy = y;
  for (const w of words) {
    const test = row ? row + " " + w : w;
    if (ctx.measureText(test).width > maxW && row) {
      text(row, x, yy, size, color);
      row = w;
      yy += lead;
    } else row = test;
  }
  if (row) text(row, x, yy, size, color);
  return yy;
}

function drawSteps8(sc, p) {
  const area = bodyArea();
  const rows = sc.stationRows
    ? [
        ["1 REQUIREMENT", "shell seated flat, square to nest, ready for axle"],
        ["2 LOCATING", "4-wall nest + centre boss; 3-2-1 underside and two edges"],
        ["3 CLAMPING", "vacuum cup / spring finger holds shell against press force"],
        ["4 SUPPORT", "nest floor fully backs the shell; reaction into the nest"],
        ["5 GUIDANCE", "nest walls 0.2 mm clearance — cannot enter rotated"],
        ["6 CLEARANCE/SAFETY", "press guard interlocked; open front for index"],
        ["7 BUILD", "MDF / printed nest on the index table"],
        ["8 MEASURE", "nest repeatability ≤ 0.2 mm; part-present before press"],
      ]
    : [
        ["1 REQUIREMENT", "part, operation, tolerance, quantity"],
        ["2 LOCATING", "datums and degrees of freedom (3-2-1)"],
        ["3 CLAMPING", "force into the locators, beside the feature"],
        ["4 SUPPORT", "back the part against tool force and exit"],
        ["5 GUIDANCE", "bushings, stops, kerf slot — tool finds position"],
        ["6 CLEARANCE/SAFETY", "chips, dust, offcut, guards"],
        ["7 BUILD", "the cheapest prototype that proves the concept"],
        ["8 MEASURE", "ten parts, spread recorded, then revise"],
      ];

  const rowH = (area.h - 20) / 8;
  rows.forEach((r, i) => {
    const a = phase(p, 0.04 + i * 0.07, 0.18 + i * 0.07);
    const y = area.y + 18 + i * rowH;
    ctx.save();
    ctx.globalAlpha = a;
    rect(area.x, y - 18, area.w * 0.16, rowH - 10, i === 1 ? ORANGE : PAPER2, null, 3);
    text(r[0], area.x + 10, y, 12, i === 1 ? PAPER : INK, { weight: 700 });
    wrap(r[1], area.x + area.w * 0.18, y, area.w * 0.5, 13, 14, INK);
    line(area.x, y + rowH - 14, area.x + area.w, y + rowH - 14, RULE, 1);
    ctx.restore();
  });

  if (sc.stationRows) {
    const noteA = phase(p, 0.7, 0.9);
    text("S4 BODY: A REVERSED SHELL CANNOT SEAT — THE ERROR IS IMPOSSIBLE, NOT INSPECTED",
      area.x, area.y + area.h - 4, 11, ORANGE, { weight: 700, alpha: noteA });
  }
}

function drawFailure(sc, p) {
  const area = bodyArea();
  const half = (area.w - 24) / 2;
  [sc.left, sc.right].forEach((panel, i) => {
    const x = area.x + i * (half + 24);
    const a = phase(p, 0.08 + i * 0.18, 0.3 + i * 0.18);
    ctx.save();
    ctx.globalAlpha = a;
    const bad = i === 0;
    rect(x, area.y + 10, half, area.h - 40, "rgba(255,255,255,0.55)", bad ? RED : GREEN, 4, 1.2);
    text(panel.label, x + 16, area.y + 44, 13, bad ? RED : GREEN, { weight: 700 });
    panel.lines.forEach((l, k) => {
      const la = phase(p, 0.24 + i * 0.18 + k * 0.05, 0.36 + i * 0.18 + k * 0.05);
      text("· " + l, x + 16, area.y + 78 + k * 30, 13, INK, { alpha: la });
    });
    ctx.restore();
  });
  const badge = phase(p, 0.7, 0.9);
  ctx.save();
  ctx.globalAlpha = badge;
  arrow(area.x + half - 6, area.y + area.h / 2, area.x + half + 30, area.y + area.h / 2, ORANGE, 2.5, 12);
  ctx.restore();
}

function drawSequence(sc, p) {
  const area = bodyArea();
  const fx = area.x;
  const fw = area.w * 0.55;
  FIG[sc.figure || "channel"](fx, area.y + 10, fw, area.h - 120, p);

  const stages = sc.stages || [];
  const baseY = area.y + area.h - 84;
  const boxW = Math.min(150, (area.w * 0.42) / stages.length);
  const active = Math.min(stages.length - 1, Math.floor(clamp01((p - 0.05) / 0.75) * stages.length));

  stages.forEach((s, i) => {
    const x = area.x + area.w * 0.58 + i * (boxW + 8);
    const on = i <= active;
    rect(x, baseY, boxW, 46, on ? ORANGE : PAPER2, INK, 3, 1);
    text(s, x + boxW / 2, baseY + 28, 11, on ? PAPER : MUTED, { align: "center", weight: 700 });
    if (i < stages.length - 1) arrow(x + boxW + 1, baseY + 23, x + boxW + 7, baseY + 23, MUTED, 1.5, 6);
  });

  if (sc.footer) chip(sc.footer, area.x + area.w * 0.58, baseY + 76, PAPER, BLUE);
}

function drawMeasure(sc, p) {
  const area = bodyArea();
  const rows = sc.rows || [];
  const rowH = Math.min(64, (area.h - 30) / Math.max(1, rows.length));

  text("MEASUREMENT", area.x, area.y + 16, 10, MUTED, { weight: 700 });
  text("INSTRUMENT", area.x + area.w * 0.36, area.y + 16, 10, MUTED, { weight: 700 });
  text("PASS", area.x + area.w * 0.72, area.y + 16, 10, MUTED, { weight: 700 });
  line(area.x, area.y + 26, area.x + area.w, area.y + 26, INK, 1.2);

  rows.forEach((r, i) => {
    const a = phase(p, 0.05 + i * 0.08, 0.2 + i * 0.08);
    const y = area.y + 56 + i * rowH;
    ctx.save();
    ctx.globalAlpha = a;
    text(r[0], area.x, y, 13, INK, { weight: 700 });
    text(r[1], area.x + area.w * 0.36, y, 13, INK);
    text(r[2], area.x + area.w * 0.72, y, 13, GREEN, { weight: 700 });
    line(area.x, y + 18, area.x + area.w, y + 18, RULE, 1);
    ctx.restore();
  });

  const n = phase(p, 0.75, 0.92);
  text("TEN PARTS · RECORD MEAN AND MAX − MIN · THE SPREAD IS THE EVIDENCE", area.x, area.y + area.h - 6, 11, ORANGE, { weight: 700, alpha: n });
}

function drawFlow(sc, p) {
  const area = bodyArea();
  const st = sc.stations || [];
  const bw = Math.min(126, (area.w - (st.length - 1) * 12) / st.length);
  const y = area.y + area.h * 0.34;

  st.forEach((s, i) => {
    const a = phase(p, 0.04 + i * 0.06, 0.18 + i * 0.06);
    const x = area.x + i * (bw + 12);
    ctx.save();
    ctx.globalAlpha = a;
    rect(x, y, bw, 74, i === 0 || i === st.length - 1 ? "#dfe2dd" : PAPER2, INK, 4, 1.2);
    text(s, x + bw / 2, y + 30, 11, INK, { align: "center", weight: 700 });
    if (i >= 1 && i <= 5) {
      rect(x + bw / 2 - 12, y + 42, 24, 14, "#9aa1a9", INK, 2, 1);
      circle(x + bw - 12, y + 48, 3, GREEN);
    }
    if (i === 6) text("PASS", x + bw / 2, y + 54, 9, GREEN, { align: "center", weight: 700 });
    if (i < st.length - 1) arrow(x + bw + 1, y + 36, x + bw + 11, y + 36, ORANGE, 1.6, 7);
    ctx.restore();
  });

  const notes = [
    "8 nests, one index pulse per car",
    "every press has its own part-present sensor",
    "S6 gauge: pass → chute, fail → reject bin",
    "takt set by S4 body press — 12 s",
  ];
  notes.forEach((n, i) => {
    const a = phase(p, 0.45 + i * 0.09, 0.6 + i * 0.09);
    text("· " + n, area.x, y + 130 + i * 28, 13, INK, { alpha: a });
  });
}

function drawPlc(sc, p) {
  const area = bodyArea();
  const colW = (area.w - 40) / 3;

  const table = (title, rows, x, color) => {
    text(title, x, area.y + 16, 10, MUTED, { weight: 700 });
    rows.forEach((r, i) => {
      const a = phase(p, 0.05 + i * 0.05, 0.2 + i * 0.05);
      text(r[0], x, area.y + 48 + i * 28, 12, color, { weight: 700, alpha: a });
      text(r[1], x + 56, area.y + 48 + i * 28, 12, INK, { alpha: a });
    });
  };

  table("INPUTS", sc.inputs || [], area.x, BLUE);
  table("OUTPUTS", sc.outputs || [], area.x + colW + 20, ORANGE);

  const logicX = area.x + (colW + 20) * 2;
  text("CYCLE LOGIC", logicX, area.y + 16, 10, MUTED, { weight: 700 });
  const logic = [
    "IF start AND all part-present AND NOT estop:",
    "   index one station (Y0 pulse)",
    "   at each station: IF part → fire press",
    "   at S6: IF pass → Y6 ELSE → Y7",
    "   press timeout → halt, light, wait X10",
  ];
  logic.forEach((l, i) => {
    const a = phase(p, 0.35 + i * 0.08, 0.5 + i * 0.08);
    text(l, logicX, area.y + 48 + i * 24, 11, i === 0 ? INK : MUTED, { alpha: a, weight: i === 0 ? 700 : 400 });
  });

  const rule = phase(p, 0.8, 0.95);
  ctx.save();
  ctx.globalAlpha = rule;
  chip("NO PART-PRESENT → NO PRESS", logicX, area.y + 210, PAPER, GREEN);
  ctx.restore();
}

function drawChart(sc, p) {
  const area = bodyArea();
  const values = sc.values || [];
  const cx = area.x + 40;
  const cy = area.y + area.h * 0.62;
  const cw = area.w - 80;
  const chh = area.h * 0.48;

  rect(cx, cy - chh, cw, chh, null, INK, 1.4);
  const scale = (chh / 2) / 0.1;
  const zero = cy - chh / 2;

  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = GREEN;
  ctx.fillRect(cx, zero - 0.1 * scale, cw, 0.2 * scale);
  ctx.restore();
  ctx.save();
  ctx.setLineDash([6, 4]);
  line(cx, zero - 0.1 * scale, cx + cw, zero - 0.1 * scale, GREEN, 1.2);
  line(cx, zero + 0.1 * scale, cx + cw, zero + 0.1 * scale, GREEN, 1.2);
  ctx.restore();
  line(cx, zero, cx + cw, zero, INK, 1);
  text("+0.10", cx - 8, zero - 0.1 * scale, 10, GREEN, { align: "right" });
  text("−0.10", cx - 8, zero + 0.1 * scale + 4, 10, GREEN, { align: "right" });
  text("0", cx - 8, zero + 4, 10, MUTED, { align: "right" });

  const bw = Math.min(30, (cw - 60) / values.length - 10);
  values.forEach((v, i) => {
    const a = phase(p, 0.15 + i * 0.05, 0.35 + i * 0.05);
    const x = cx + 40 + i * (bw + 14);
    const h = Math.abs(v) * scale;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = BLUE;
    if (v >= 0) ctx.fillRect(x, zero - h, bw, Math.max(1.5, h));
    else ctx.fillRect(x, zero, bw, Math.max(1.5, h));
    text(String(i + 1), x + bw / 2, cy + 18, 10, MUTED, { align: "center" });
    ctx.restore();
  });

  text("POSITION DEVIATION, 10 PARTS (mm)", cx + cw / 2, cy - chh - 14, 11, MUTED, { align: "center", weight: 700 });

  const a = phase(p, 0.7, 0.9);
  ctx.save();
  ctx.globalAlpha = a;
  chip(sc.spread || "PASS", cx, cy + 56, PAPER, GREEN);
  text("max − min across ten parts", cx + 230, cy + 60, 11, MUTED);
  ctx.restore();
}

function drawChecklist(sc, p) {
  const area = bodyArea();
  const items = sc.items || [];
  const rowH = Math.min(46, (area.h - 20) / Math.max(1, items.length));
  items.forEach((it, i) => {
    const a = phase(p, 0.04 + i * 0.06, 0.18 + i * 0.06);
    const y = area.y + 34 + i * rowH;
    ctx.save();
    ctx.globalAlpha = a;
    const ch4 = it.startsWith("CH 4");
    ctx.strokeStyle = ch4 ? ORANGE : GREEN;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(area.x, y - 5);
    ctx.lineTo(area.x + 7, y + 2);
    ctx.lineTo(area.x + 18, y - 12);
    ctx.stroke();
    text(it, area.x + 30, y, 13, ch4 ? ORANGE : INK, { weight: ch4 ? 700 : 400 });
    ctx.restore();
  });
}

function drawTitle(sc, p) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.5, H * 0.4, 40, W * 0.5, H * 0.5, W * 0.8);
  g.addColorStop(0, "rgba(196,87,28,0.10)");
  g.addColorStop(1, "rgba(241,242,239,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  text("MEC 404 · FIXTURES AND WORKFLOW", W / 2, 160, 18, MUTED, { align: "center", weight: 700, alpha: phase(p, 0.05, 0.3) });
  text("CHALLENGES 1–4", W / 2, 240, 64, INK, { align: "center", weight: 700, alpha: phase(p, 0.1, 0.35) });
  text("THE FULL WALKTHROUGH", W / 2, 284, 22, ORANGE, { align: "center", weight: 700, alpha: phase(p, 0.2, 0.45) });

  const items = ["DRILL WOOD · 17 × 59 × 305", "SPLIT ABS · Ø48.3", "DRILL SHEET · 59 × 59 × 1", "AUTOMATE · LEGO LINE"];
  items.forEach((s, i) => {
    const a = phase(p, 0.4 + i * 0.1, 0.62 + i * 0.1);
    text(s, 130 + (i % 2) * 560, 470 + Math.floor(i / 2) * 36, 14, INK, { alpha: a, weight: 600 });
  });

  const a = phase(p, 0.75, 0.95);
  text("method · locating · clamping · support · guidance · build · measure", W / 2, 610, 13, MUTED, { align: "center", alpha: a });
}

function drawClose(sc, p) {
  const stats = [
    ["3", "fixturing challenges, one platform"],
    ["10", "parts per acceptance run"],
    ["8", "nests in the automated line"],
  ];
  stats.forEach((s, i) => {
    const a = phase(p, 0.1 + i * 0.12, 0.32 + i * 0.12);
    ctx.save();
    ctx.globalAlpha = a;
    text(s[0], 210 + i * 350, 300, 56, i === 0 ? ORANGE : INK, { weight: 700 });
    text(s[1], 210 + i * 350, 336, 12, MUTED);
    ctx.restore();
  });

  line(160, 384, W - 160, 384, RULE, 1.5);
  const lines = [
    "locate on the fixture, never on the operator",
    "support the part where the tool exits",
    "guide the tool so position is not a decision",
    "measure ten, report the spread",
  ];
  lines.forEach((l, i) => {
    const a = phase(p, 0.42 + i * 0.1, 0.6 + i * 0.1);
    text("— " + l, W / 2, 440 + i * 34, 16, INK, { align: "center", alpha: a });
  });
}

function drawTidy(sc, p) {
  const area = bodyArea();
  const half = (area.w - 30) / 2;

  // left: what gets messy -> where it goes
  text("WHAT GETS MESSY", area.x, area.y + 16, 10, MUTED, { weight: 700 });
  (sc.debris || []).forEach((d, i) => {
    const a = phase(p, 0.05 + i * 0.08, 0.2 + i * 0.08);
    const y = area.y + 50 + i * 36;
    ctx.save();
    ctx.globalAlpha = a;
    text(d[0], area.x, y, 13, INK);
    arrow(area.x + half * 0.56, y - 4, area.x + half * 0.66, y - 4, MUTED, 1.4, 6);
    text(d[1], area.x + half * 0.7, y, 13, ORANGE, { weight: 700 });
    line(area.x, y + 14, area.x + half - 20, y + 14, RULE, 1);
    ctx.restore();
  });

  // right: before you leave
  const rx = area.x + half + 30;
  text("BEFORE YOU LEAVE", rx, area.y + 16, 10, MUTED, { weight: 700 });
  (sc.checks || []).forEach((c, i) => {
    const a = phase(p, 0.3 + i * 0.08, 0.45 + i * 0.08);
    const y = area.y + 50 + i * 36;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rx, y - 4);
    ctx.lineTo(rx + 7, y + 3);
    ctx.lineTo(rx + 18, y - 12);
    ctx.stroke();
    text(c, rx + 30, y, 13, INK);
    line(rx, y + 14, rx + half - 20, y + 14, RULE, 1);
    ctx.restore();
  });

  if (sc.rule) {
    const a = phase(p, 0.72, 0.9);
    ctx.save();
    ctx.globalAlpha = a;
    chip(sc.rule, area.x, area.y + area.h - 6, PAPER, BLUE);
    ctx.restore();
  }
}

/* ---------- dispatch ---------- */
const KINDS = {
  title: (sc, p) => drawTitle(sc, p),
  bullets: (sc, p) => drawBullets(sc, p),
  steps8: (sc, p) => drawSteps8(sc, p),
  failure: (sc, p) => drawFailure(sc, p),
  sequence: (sc, p) => drawSequence(sc, p),
  measure: (sc, p) => drawMeasure(sc, p),
  flow: (sc, p) => drawFlow(sc, p),
  plc: (sc, p) => drawPlc(sc, p),
  chart: (sc, p) => drawChart(sc, p),
  checklist: (sc, p) => drawChecklist(sc, p),
  tidy: (sc, p) => drawTidy(sc, p),
  close: (sc, p) => drawClose(sc, p),
};

window.R = {
  W,
  H,
  load(list) { SCENES = list; return SCENES.length; },
  frame(index, p) {
    CUR = SCENES[index];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!CUR) { drawTitle({}, 1); return; }
    if (CUR.kind !== "title" && CUR.kind !== "close") sheet(CUR.chapter, CUR.title);
    (KINDS[CUR.kind] || drawBullets)(CUR, clamp01(p));
  },
  ready: true,
};
