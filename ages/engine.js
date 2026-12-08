/* Age-tier renderer. One engine, two visual modes:
     play  — rounded cards, brick mascot, big sans type (ages 10 and 12)
     sheet — engineering drawing, monospace, dimension lines (ages 15 and 18)
   Scene content comes from ages/<tier>/script.json. Frame N of scene i is a pure
   function of (i, p), so every film re-renders identically. */

const W = 1280;
const H = 720;

const PALETTES = {
  play: { paper: "#fdf8ec", ink: "#22262b", muted: "#7c8794", rule: "#e3ddd0", accent: "#2f6fd0", accent2: "#d7482f", good: "#3aa657", card: "#ffffff" },
  sheet: { paper: "#f1f2ef", ink: "#1b1f24", muted: "#6b7480", rule: "#c9ced6", accent: "#c4571c", accent2: "#1f5f8b", good: "#2f6f4f", card: "#ffffff" },
};

let P = PALETTES.play;
let MODE = "play";
let SCENES = [];

const cv = document.getElementById("stage");
const ctx = cv.getContext("2d");

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => 1 - Math.pow(1 - clamp01(v), 3);
const ph = (p, a, b) => ease((p - a) / Math.max(1e-6, b - a));
const sans = (s) => `"Comic Sans MS", "Segoe UI", system-ui, sans-serif`;
const mono = (s) => `ui-monospace, "SF Mono", Consolas, monospace`;

function text(str, x, y, size, color = P.ink, { weight = 700, align = "left", alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${MODE === "play" ? sans() : mono()}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
  ctx.restore();
  ctx.textAlign = "left";
}

function wrap(str, x, y, maxW, size, lead, color = P.ink, alpha = 1, weight = 400) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${MODE === "play" ? sans() : mono()}`;
  const words = String(str).split(" ");
  let row = "";
  let yy = y;
  for (const w of words) {
    const test = row ? row + " " + w : w;
    if (ctx.measureText(test).width > maxW && row) { ctx.fillText(row, x, yy); row = w; yy += lead; }
    else row = test;
  }
  if (row) ctx.fillText(row, x, yy);
  ctx.restore();
  return yy;
}

function rr(x, y, w, h, r, fill, stroke = null, lw = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, w = 2) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function dot(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function arrow(x1, y1, x2, y2, color, w = 2.5) {
  line(x1, y1, x2, y2, color, w);
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(a - 0.4), y2 - 10 * Math.sin(a - 0.4));
  ctx.lineTo(x2 - 10 * Math.cos(a + 0.4), y2 - 10 * Math.sin(a + 0.4));
  ctx.closePath();
  ctx.fill();
}
function chip(str, x, y, fg, bg) {
  ctx.font = `700 13px ${MODE === "play" ? sans() : mono()}`;
  const w = ctx.measureText(str).width + 20;
  rr(x, y - 16, w, 26, 6, bg, null, 0);
  text(str, x + 10, y + 2, 13, fg);
  return w;
}
function dim(x1, y1, x2, y2, label, off = 14) {
  line(x1, y1, x2, y2, P.accent2, 1.4);
  line(x1, y1 - 6, x1, y1 + 6, P.accent2, 1.4);
  line(x2, y2 - 6, x2, y2 + 6, P.accent2, 1.4);
  text(label, (x1 + x2) / 2, (y1 + y2) / 2 + off, 12, P.accent2, { align: "center", weight: 700 });
}

/* ---------- frame ---------- */
function base(kicker, title) {
  ctx.fillStyle = P.paper;
  ctx.fillRect(0, 0, W, H);

  if (MODE === "sheet") {
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = "#dfe2dd";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
    rr(24, 20, W - 48, H - 40, 0, null, P.ink, 1.2);
    line(24, 84, W - 24, 84, P.ink, 1.2);
    line(24, H - 52, W - 24, H - 52, P.ink, 1.2);
    text((kicker || "").toUpperCase(), 40, 58, 11, P.muted, { weight: 700 });
    text((title || "").toUpperCase(), W - 40, 58, 11, P.ink, { align: "right", weight: 700 });
    text("MEC 404 · FIXTURES AND WORKFLOW", 40, H - 26, 10, P.muted, { weight: 600 });
    text("AGE-TIER EDITION", W - 40, H - 26, 10, P.muted, { align: "right" });
  } else {
    rr(3, 3, W - 6, H - 6, 0, null, "rgba(34,38,43,0.18)", 6);
  }
}

/* ---------- brick mascot (play mode) ---------- */
const SKIN = "#f7c948";
function brick(bx, by, h, opt = {}) {
  const s = h;
  const shirt = opt.shirt || P.accent2;
  const pants = opt.pants || P.accent;
  const hipY = by - s * 0.30;
  const shoulderY = by - s * 0.74;
  const headC = by - s * 0.86;
  const wave = opt.wave ?? 0.15;

  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(bx, hipY);
    ctx.rotate(side * (opt.legs ?? 0.05) * 0.4);
    rr(side < 0 ? -s * 0.13 : s * 0.025, 0, s * 0.105, s * 0.30, s * 0.03, pants, P.ink, 3);
    ctx.restore();
  });
  rr(bx - s * 0.135, hipY - s * 0.02, s * 0.27, s * 0.07, s * 0.02, pants, P.ink, 3);

  ctx.beginPath();
  ctx.moveTo(bx - s * 0.155, shoulderY);
  ctx.lineTo(bx + s * 0.155, shoulderY);
  ctx.lineTo(bx + s * 0.135, hipY);
  ctx.lineTo(bx - s * 0.135, hipY);
  ctx.closePath();
  ctx.fillStyle = shirt;
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.stroke();

  [-1, 1].forEach((side) => {
    const angle = side < 0 ? wave : (opt.waveR ?? 0.15);
    ctx.save();
    ctx.translate(bx + side * s * 0.155, shoulderY + s * 0.03);
    ctx.rotate(-side * angle);
    rr(-s * 0.032, 0, s * 0.064, s * 0.24, s * 0.03, shirt, P.ink, 3);
    ctx.beginPath();
    ctx.arc(side * s * 0.012, s * 0.265, s * 0.045, 0, Math.PI * 2);
    ctx.fillStyle = SKIN;
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  });

  const hw = s * 0.145;
  const hh = s * 0.125;
  rr(bx - hw, headC - hh, hw * 2, hh * 2, s * 0.05, SKIN, P.ink, 3);
  rr(bx - s * 0.045, headC - hh - s * 0.035, s * 0.09, s * 0.04, s * 0.015, SKIN, P.ink, 2.5);
  dot(bx - hw * 0.38, headC - hh * 0.22, s * 0.019, P.ink);
  dot(bx + hw * 0.38, headC - hh * 0.22, s * 0.019, P.ink);
  ctx.beginPath();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.arc(bx, headC + hh * 0.12, s * 0.05, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

/* ---------- figures ---------- */
const FIG = {
  platform(x, y, w, h, p) {
    const cx = x + w / 2, cy = y + h * 0.55;
    const pw = Math.min(w * 0.8, 380), phh = pw * 0.62;
    ctx.save(); ctx.globalAlpha = ph(p, 0.05, 0.25);
    rr(cx - pw * 0.33, cy - phh * 0.92, pw * 0.66, phh * 0.32, 6, "#dfe2dd", P.ink, 2.5);
    text("module", cx, cy - phh * 0.99, 11, P.muted, { align: "center" });
    ctx.restore();
    rr(cx - pw / 2, cy - phh / 2, pw, phh, 4, null, P.ink, 2.5);
    for (let i = 1; i < 6; i++) line(cx - pw / 2 + i * pw / 6, cy - phh / 2, cx - pw / 2 + i * pw / 6, cy + phh / 2, P.rule, 1);
    for (let i = 1; i < 4; i++) line(cx - pw / 2, cy - phh / 2 + i * phh / 4, cx + pw / 2, cy - phh / 2 + i * phh / 4, P.rule, 1);
    ctx.save(); ctx.globalAlpha = ph(p, 0.2, 0.4);
    dot(cx - pw * 0.3, cy + phh / 2 - 14, 5, P.accent2);
    dot(cx + pw * 0.3, cy + phh / 2 - 14, 5, P.accent2);
    dot(cx - pw * 0.42, cy, 4, P.accent);
    dot(cx + pw * 0.42, cy, 4, P.accent);
    ctx.restore();
    text("dowels = same spot", cx - pw * 0.3, cy + phh / 2 + 6, 10, P.accent2, { align: "center" });
    dim(cx - pw / 2, cy + phh / 2 + 30, cx + pw / 2, cy + phh / 2 + 30, "300 mm");
  },

  board(x, y, w, h) {
    const bx = x + w * 0.1, by = y + h * 0.45, bw = w * 0.8, bh = Math.max(26, h * 0.13);
    rr(bx, by, bw, bh, 3, "#e7c89a", P.ink, 2.5);
    for (let i = 0; i < 6; i++) line(bx + 6, by + 5 + i * (bh / 7), bx + bw - 6, by + 5 + i * (bh / 7), "#cba97c", 1.5);
    dim(bx, by + bh + 26, bx + bw, by + bh + 26, "305 mm");
    line(bx + bw + 24, by, bx + bw + 24, by + bh, P.accent2, 1.4);
    text("17", bx + bw + 32, by + bh / 2 + 4, 12, P.accent2, { weight: 700 });
    text("59 wide · 17 thick", x + w / 2, y + h * 0.24, 12, P.muted, { align: "center" });
    ctx.save(); ctx.globalAlpha = 1;
    dot(bx + bw * 0.24, by + bh / 2, 5, P.paper);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(bx + bw * 0.24, by + bh / 2, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  },

  tube(x, y, w, h) {
    const cx = x + w / 2, cy = y + h * 0.55, R = Math.min(w, h) * 0.235;
    dot(cx, cy, R, "#cfd3cd");
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    dot(cx, cy, R * 0.78, P.paper);
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.setLineDash([6, 4]);
    line(cx - R - 24, cy, cx + R + 24, cy, P.accent, 1.6);
    ctx.restore();
    line(cx, cy - R - 16, cx, cy + R + 16, P.accent2, 2.5);
    text("split here", cx + 10, cy - R - 22, 11, P.accent2);
    dim(cx - R, cy + R + 34, cx + R, cy + R + 34, "48.3 OD");
    text("wall 5.1", cx, cy + 6, 11, P.muted, { align: "center" });
  },

  sheet(x, y, w, h) {
    const s = Math.min(w * 0.5, h * 0.4), cx = x + w / 2, cy = y + h * 0.54;
    rr(cx - s / 2, cy - s / 2, s, s, 3, "#cfd3cd", P.ink, 2.5);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(cx - s * 0.3 + i * s * 0.2, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = P.paper; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; ctx.stroke();
    }
    dim(cx - s / 2, cy + s / 2 + 24, cx + s / 2, cy + s / 2 + 24, "59 mm");
    text("1.0 mm thick", cx, cy - s / 2 - 14, 12, P.muted, { align: "center" });
  },

  line(x, y, w, h, p) {
    const y0 = y + h * 0.52;
    rr(x + w * 0.04, y0, w * 0.9, 22, 8, "#8d959d", P.ink, 2.5);
    for (let i = 0; i < 12; i++) dot(x + w * 0.07 + i * (w * 0.073), y0 + 11, 5, "#5c646b");
    const names = ["S0", "S1", "S2", "S3", "S4", "S5", "S6", "S7"];
    names.forEach((n, i) => {
      const sx = x + w * 0.07 + i * (w * 0.115);
      const a = ph(p, 0.05 + i * 0.05, 0.2 + i * 0.05);
      ctx.save(); ctx.globalAlpha = a;
      rr(sx, y0 - 66, w * 0.09, 52, 6, i === 0 || i === 7 ? "#dfe2dd" : P.card, P.ink, 2);
      text(n, sx + w * 0.045, y0 - 40, 12, P.ink, { align: "center" });
      if (i >= 1 && i <= 5) {
        rr(sx + w * 0.03, y0 - 96, w * 0.03, 26, 3, "#9aa1a9", P.ink, 2);
        dot(sx + w * 0.085, y0 - 22, 4, P.good);
      }
      ctx.restore();
    });
  },

  ten(x, y, w, h, p) {
    const n = Math.min(10, 1 + Math.floor(p * 12));
    const bw = Math.min(70, (w - 40) / 10 - 10);
    for (let i = 0; i < 10; i++) {
      const bx = x + 20 + i * (bw + 10);
      const on = i < n;
      rr(bx, y + h * 0.35, bw, bw, 8, on ? P.accent : "#dfe3e6", P.ink, 2.5);
      text(String(i + 1), bx + bw / 2, y + h * 0.35 + bw * 0.7, 22, on ? "#fff" : "#b9c1c7", { align: "center" });
    }
    text("1 good part can be luck", x + 20, y + h * 0.24, 14, P.muted);
    text("10 parts show the truth", x + w - 20, y + h * 0.24, 14, P.good, { align: "right" });
  },

  bins(x, y, w, h) {
    const bw = Math.min(180, w / 3 - 20);
    [["chips", P.good], ["plastic", P.accent], ["paper", P.muted]].forEach(([label, c], i) => {
      const bx = x + 20 + i * (bw + 26);
      ctx.beginPath();
      ctx.moveTo(bx, y + h * 0.4);
      ctx.lineTo(bx + bw, y + h * 0.4);
      ctx.lineTo(bx + bw - 12, y + h * 0.8);
      ctx.lineTo(bx + 12, y + h * 0.8);
      ctx.closePath();
      ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.stroke();
      text(label, bx + bw / 2, y + h * 0.65, 14, "#fff", { align: "center" });
    });
  },

  plc(x, y, w, h) {
    const cols = [["INPUTS", ["X0 start", "X1 e-stop", "X2 home", "X3-X8 part present", "X9 pass"]],
                  ["OUTPUTS", ["Y0 index", "Y1-Y5 press", "Y6 pass gate", "Y7 reject", "Y8 light"]]];
    cols.forEach(([title, rows], i) => {
      const cx = x + 20 + i * (w * 0.46);
      text(title, cx, y + h * 0.14, 11, P.muted, { weight: 700 });
      rows.forEach((r, k) => text(r, cx, y + h * 0.24 + k * 26, 13, P.ink, { alpha: ph(0, 0, 1) }));
    });
    text("no part present → no press", x + w * 0.06, y + h * 0.88, 13, P.good, { weight: 700 });
  },
};

/* ---------- scene kinds ---------- */
const area = () => ({ x: 48, y: 104, w: W - 96, h: H - 176 });

function kindTitle(sc, p) {
  ctx.fillStyle = P.paper;
  ctx.fillRect(0, 0, W, H);
  if (MODE === "play") {
    for (let i = 0; i < 24; i++) {
      const bx = 50 + (i % 12) * 100, by = 80 + Math.floor(i / 12) * 110;
      ctx.save();
      ctx.globalAlpha = 0.1;
      rr(bx, by, 52, 52, 8, [P.accent, P.accent2, P.good, "#f2b134"][i % 4]);
      ctx.restore();
    }
    brick(W * 0.5, 640, 300, { shirt: P.accent2, wave: 0.9 + 0.1 * Math.sin(p * 30) });
  }
  const a = ph(p, 0.05, 0.35);
  text(sc.title, W / 2, 200, MODE === "play" ? 54 : 46, P.ink, { align: "center", alpha: a });
  text(sc.subtitle || "", W / 2, 250, MODE === "play" ? 26 : 20, P.muted, { align: "center", alpha: ph(p, 0.2, 0.5) });
  text(sc.kicker || "", W / 2, 130, 14, P.accent, { align: "center", alpha: ph(p, 0.1, 0.3) });
}

function kindIdea(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x, A.y + 40, MODE === "play" ? 40 : 30, P.ink, { alpha: ph(p, 0.02, 0.2) });

  const hasFig = !!sc.figure;
  const colW = hasFig ? A.w * 0.5 : A.w;
  (sc.points || []).forEach((pt, i) => {
    const a = ph(p, 0.1 + i * 0.12, 0.3 + i * 0.12);
    const y = A.y + 100 + i * (MODE === "play" ? 74 : 64);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    if (MODE === "play") {
      rr(A.x, y - 34, 42, 42, 10, P.accent, P.ink, 2.5);
      text(String(i + 1), A.x + 21, y - 4, 20, "#fff", { align: "center" });
      wrap(pt, A.x + 58, y - 6, colW - 70, 22, 28, P.ink, 1, 700);
    } else {
      text("▸", A.x, y, 14, P.accent, { weight: 700 });
      wrap(pt, A.x + 20, y, colW - 40, 16, 22, P.ink);
    }
    ctx.restore();
  });

  if (hasFig && FIG[sc.figure]) {
    const fx = A.x + A.w * 0.55, fw = A.w * 0.42, fy = A.y + 10, fh = A.h - 30;
    ctx.save();
    ctx.globalAlpha = ph(p, 0.2, 0.45);
    rr(fx, fy, fw, fh, MODE === "play" ? 16 : 0, "rgba(255,255,255,0.6)", MODE === "play" ? P.ink : P.rule, 2);
    ctx.restore();
    FIG[sc.figure](fx + 14, fy + 18, fw - 28, fh - 36, p);
  }
  if (sc.caption) text(sc.caption, A.x, H - 74, MODE === "play" ? 18 : 12, P.muted, { alpha: ph(p, 0.7, 0.9) });
}

function kindFigure(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x, A.y + 34, MODE === "play" ? 34 : 26, P.ink, { alpha: ph(p, 0.02, 0.2) });
  const fx = A.x, fy = A.y + 56, fw = A.w, fh = A.h - 100;
  if (FIG[sc.figure]) FIG[sc.figure](fx, fy, fw, fh, p);
  if (sc.caption) text(sc.caption, A.x + A.w / 2, H - 86, MODE === "play" ? 20 : 13, P.muted, { align: "center", alpha: ph(p, 0.6, 0.85) });
}

function kindSteps(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x, A.y + 34, MODE === "play" ? 36 : 28, P.ink, { alpha: ph(p, 0.02, 0.2) });
  const steps = sc.steps || [];
  const colW = steps.length > 4 ? (A.w - 30) / 2 : A.w;
  steps.forEach((s, i) => {
    const a = ph(p, 0.08 + i * 0.1, 0.26 + i * 0.1);
    const col = steps.length > 4 ? i % 2 : 0;
    const row = steps.length > 4 ? Math.floor(i / 2) : i;
    const x = A.x + col * (colW + 30);
    const y = A.y + 96 + row * (MODE === "play" ? 76 : 62);
    ctx.save();
    ctx.globalAlpha = a;
    rr(x, y - 30, 36, 36, 8, MODE === "play" ? P.accent2 : P.accent, null, 0);
    text(String(i + 1), x + 18, y - 5, 17, "#fff", { align: "center" });
    text(s, x + 50, y - 2, MODE === "play" ? 20 : 15, P.ink, { weight: MODE === "play" ? 700 : 400 });
    ctx.restore();
  });
  if (sc.caption) text(sc.caption, A.x, H - 74, MODE === "play" ? 18 : 12, P.muted, { alpha: ph(p, 0.7, 0.9) });
}

function kindTable(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x, A.y + 34, MODE === "play" ? 30 : 24, P.ink, { alpha: ph(p, 0.02, 0.2) });
  const cols = sc.cols || [];
  const colX = (i) => A.x + (i / cols.length) * A.w;
  text(cols[0], A.x, A.y + 74, 10, P.muted, { weight: 700 });
  cols.slice(1).forEach((c, i) => text(c, colX(i + 1), A.y + 74, 10, P.muted, { weight: 700 }));
  line(A.x, A.y + 84, A.x + A.w, A.y + 84, P.ink, 1.2);
  (sc.rows || []).forEach((r, k) => {
    const a = ph(p, 0.1 + k * 0.09, 0.28 + k * 0.09);
    if (a <= 0) return;
    const y = A.y + 118 + k * (MODE === "play" ? 52 : 42);
    ctx.save();
    ctx.globalAlpha = a;
    r.forEach((cell, i) => text(cell, colX(i) + (i ? 6 : 0), y, MODE === "play" ? 17 : 14,
      i === 0 ? P.ink : P.ink, { weight: i === r.length - 1 ? 700 : 400 }));
    line(A.x, y + 14, A.x + A.w, y + 14, P.rule, 1);
    ctx.restore();
  });
}

function kindSplit(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x, A.y + 34, MODE === "play" ? 32 : 24, P.ink, { alpha: ph(p, 0.02, 0.2) });
  const half = (A.w - 26) / 2;
  [sc.left, sc.right].forEach((panel, i) => {
    const a = ph(p, 0.1 + i * 0.18, 0.32 + i * 0.18);
    if (!panel) return;
    const x = A.x + i * (half + 26);
    ctx.save();
    ctx.globalAlpha = a;
    const bad = i === 0;
    rr(x, A.y + 56, half, A.h - 90, MODE === "play" ? 14 : 0, "rgba(255,255,255,0.65)", bad ? P.accent2 : P.good, 2.2);
    text(panel.label, x + 16, A.y + 92, MODE === "play" ? 18 : 13, bad ? P.accent2 : P.good, { weight: 700 });
    (panel.lines || []).forEach((l, k) => {
      const la = ph(p, 0.26 + i * 0.18 + k * 0.05, 0.4 + i * 0.18 + k * 0.05);
      text((bad ? "✕ " : "✓ ") + l, x + 16, A.y + 126 + k * (MODE === "play" ? 40 : 32), MODE === "play" ? 18 : 13, P.ink, { alpha: la });
    });
    ctx.restore();
  });
}

function kindChart(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x, A.y + 34, MODE === "play" ? 32 : 24, P.ink, { alpha: ph(p, 0.02, 0.2) });
  const values = sc.values || [];
  const cx = A.x + 70, cy = A.y + A.h * 0.66, cw = A.w - 140, chh = A.h * 0.44;
  rr(cx, cy - chh, cw, chh, 0, null, P.ink, 1.6);
  const scale = (chh / 2) / 0.1, zero = cy - chh / 2;
  ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = P.good;
  ctx.fillRect(cx, zero - 0.1 * scale, cw, 0.2 * scale); ctx.restore();
  ctx.save(); ctx.setLineDash([6, 4]);
  line(cx, zero - 0.1 * scale, cx + cw, zero - 0.1 * scale, P.good, 1.4);
  line(cx, zero + 0.1 * scale, cx + cw, zero + 0.1 * scale, P.good, 1.4);
  ctx.restore();
  line(cx, zero, cx + cw, zero, P.ink, 1.2);
  text("+0.10", cx - 8, zero - 0.1 * scale, 10, P.good, { align: "right" });
  text("−0.10", cx - 8, zero + 0.1 * scale + 4, 10, P.good, { align: "right" });
  const bw = Math.min(30, (cw - 80) / values.length - 12);
  values.forEach((v, i) => {
    const a = ph(p, 0.15 + i * 0.05, 0.35 + i * 0.05);
    if (a <= 0) return;
    const x = cx + 50 + i * (bw + 14), hh = Math.abs(v) * scale;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = P.accent2;
    if (v >= 0) ctx.fillRect(x, zero - hh, bw, Math.max(1.5, hh));
    else ctx.fillRect(x, zero, bw, Math.max(1.5, hh));
    text(String(i + 1), x + bw / 2, cy + 18, 10, P.muted, { align: "center" });
    ctx.restore();
  });
  text("position error, 10 parts (mm)", cx + cw / 2, cy - chh - 16, MODE === "play" ? 16 : 11, P.muted, { align: "center" });
  if (sc.spread) chip(sc.spread, cx, cy + 54, "#fff", P.good);
}

function kindClose(sc, p) {
  base(sc.kicker, sc.title);
  const A = area();
  text(sc.title, A.x + A.w / 2, A.y + 60, MODE === "play" ? 44 : 34, P.ink, { align: "center", alpha: ph(p, 0.02, 0.25) });
  (sc.points || []).forEach((pt, i) => {
    const a = ph(p, 0.2 + i * 0.12, 0.4 + i * 0.12);
    text(pt, A.x + A.w / 2, A.y + 130 + i * (MODE === "play" ? 46 : 38), MODE === "play" ? 22 : 16, P.ink, { align: "center", alpha: a });
  });
  if (MODE === "play") brick(A.x + A.w / 2, 640, 220, { shirt: P.accent, wave: 0.9 + 0.1 * Math.sin(p * 20) });
}

const KINDS = { title: kindTitle, idea: kindIdea, figure: kindFigure, steps: kindSteps, table: kindTable, split: kindSplit, chart: kindChart, close: kindClose };

window.R = {
  W,
  H,
  load(meta, list) {
    MODE = meta.mode === "sheet" ? "sheet" : "play";
    P = PALETTES[MODE];
    SCENES = list;
    return SCENES.length;
  },
  frame(index, p) {
    const sc = SCENES[index] || { kind: "title", title: "" };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    (KINDS[sc.kind] || kindIdea)(sc, clamp01(p));
  },
  ready: true,
};
