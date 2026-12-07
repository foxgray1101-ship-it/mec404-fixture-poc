/* Kid version — big shapes, brick figures, one idea per scene.
   Drawings are original blocky brick people, not licensed toy art. */

const W = 1280;
const H = 720;
const PAPER = "#fdf8ec";
const INK = "#22262b";
const MUTED = "#7c8794";
const SKIN = "#f7c948";
const SKIN_D = "#e0ac2a";
const RED = "#d7482f";
const BLUE = "#2f6fd0";
const GREEN = "#3aa657";
const YELLOW = "#f2b134";
const PURPLE = "#8a5cd1";
const GRAY = "#a7b0b8";

const cv = document.getElementById("stage");
const ctx = cv.getContext("2d");

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => 1 - Math.pow(1 - clamp01(v), 3);
const ph = (p, a, b) => ease((p - a) / Math.max(1e-6, b - a));

function text(str, x, y, size, color = INK, { weight = 700, align = "left", alpha = 1, round = false } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${round ? '"Comic Sans MS", "Segoe UI", system-ui, sans-serif' : '"Comic Sans MS", "Segoe UI", system-ui, sans-serif'}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
  ctx.restore();
  ctx.textAlign = "left";
}

function rr(x, y, w, h, r, fill, stroke = null, lw = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function dot(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(x1, y1, x2, y2, color, w = 3) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/* ---------- a brick person ----------
   (bx,by) = feet centre. h = total height. */
function brick(bx, by, h, opt = {}) {
  const s = h;
  const shirt = opt.shirt || RED;
  const pants = opt.pants || BLUE;
  const skin = opt.skin || SKIN;
  const armL = opt.armL ?? 0.15;      // radians, positive raises the arm
  const armR = opt.armR ?? 0.15;
  const legs = opt.legs ?? 0.06;      // stride
  const smile = opt.smile ?? 1;
  const hat = opt.hat || null;
  const tool = opt.tool || null;

  const hipY = by - s * 0.30;
  const shoulderY = by - s * 0.74;
  const headC = by - s * 0.86;

  // legs
  ctx.save();
  ctx.translate(bx, hipY);
  ctx.rotate(legs * 0.35);
  rr(-s * 0.13, 0, s * 0.105, s * 0.30, s * 0.03, pants, INK, 3);
  ctx.restore();
  ctx.save();
  ctx.translate(bx, hipY);
  ctx.rotate(-legs * 0.35);
  rr(s * 0.025, 0, s * 0.105, s * 0.30, s * 0.03, pants, INK, 3);
  ctx.restore();

  // hips
  rr(bx - s * 0.135, hipY - s * 0.02, s * 0.27, s * 0.07, s * 0.02, pants, INK, 3);

  // torso (slightly wider at the shoulders)
  ctx.beginPath();
  ctx.moveTo(bx - s * 0.155, shoulderY);
  ctx.lineTo(bx + s * 0.155, shoulderY);
  ctx.lineTo(bx + s * 0.135, hipY);
  ctx.lineTo(bx - s * 0.135, hipY);
  ctx.closePath();
  ctx.fillStyle = shirt;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // collar
  rr(bx - s * 0.075, shoulderY - s * 0.005, s * 0.15, s * 0.035, s * 0.015, opt.collar || "#ffffff", INK, 2.5);

  // arms
  const arm = (side, angle) => {
    const sx = bx + side * s * 0.155;
    const sy = shoulderY + s * 0.03;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-side * angle);
    rr(-s * 0.032, 0, s * 0.064, s * 0.24, s * 0.03, shirt, INK, 3);
    // C-shaped hand
    ctx.beginPath();
    ctx.arc(side * s * 0.012, s * 0.265, s * 0.045, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(side * s * 0.012, s * 0.265, s * 0.045, Math.PI * 1.15, Math.PI * 1.85);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.restore();
  };
  arm(-1, armL);
  arm(1, armR);

  // head
  const hw = s * 0.145;
  const hh = s * 0.125;
  rr(bx - hw, headC - hh, hw * 2, hh * 2, s * 0.05, skin, INK, 3);

  // stud on top
  const studW = s * 0.09;
  rr(bx - studW / 2, headC - hh - s * 0.035, studW, s * 0.04, s * 0.015, hat ? hat : skin, INK, 2.5);

  if (hat) rr(bx - hw * 1.05, headC - hh - s * 0.06, hw * 2.1, s * 0.06, s * 0.02, hat, INK, 2.5);

  // face
  dot(bx - hw * 0.38, headC - hh * 0.22, s * 0.019, INK);
  dot(bx + hw * 0.38, headC - hh * 0.22, s * 0.019, INK);
  ctx.beginPath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.arc(bx, headC + hh * 0.12, s * 0.05, 0.15 * Math.PI, (0.85 - 0.3 * (1 - smile)) * Math.PI);
  ctx.stroke();

  // side shading on the head
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.roundRect(bx + hw * 0.45, headC - hh, hw * 0.55, hh * 2, s * 0.04);
  ctx.fillStyle = SKIN_D;
  ctx.fill();
  ctx.restore();

  if (tool === "drill") {
    line(bx, by - s * 0.4, bx, by - s * 0.2, GRAY, 8);
  }
}

/* ---------- props ---------- */
function bench(x, y, w) {
  rr(x, y, w, 26, 6, "#d9b98a", INK, 3);
  line(x + 20, y + 26, x + 20, y + 96, "#b98f5f", 10);
  line(x + w - 20, y + 26, x + w - 20, y + 96, "#b98f5f", 10);
}

function board(x, y, w) {
  rr(x, y - 18, w, 18, 4, "#e7c89a", INK, 3);
  for (let i = 0; i < 5; i++) line(x + 12, y - 14 + i * 3, x + w - 12, y - 14 + i * 3, "#cba97c", 1.5);
}

function drillPress(x, y, p) {
  // column + base + head
  rr(x - 12, y - 210, 24, 210, 6, GRAY, INK, 3);
  rr(x - 46, y - 250, 92, 54, 8, "#8d959d", INK, 3);
  // chuck and bit
  const down = ph(p, 0.35, 0.65);
  const bitY = y - 196 + down * 120;
  rr(x - 9, bitY - 60, 18, 60, 3, "#cfd5da", INK, 3);
  line(x, bitY, x, bitY + 34, "#7c8794", 9);
  // handle
  dot(x + 58, y - 236, 14, RED);
  return bitY + 34;
}

function bin(x, y, w, h, color, label) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 10, y + h);
  ctx.lineTo(x + 10, y + h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (label) text(label, x + w / 2, y + h * 0.62, 18, "#ffffff", { align: "center" });
}

function bubbles(x, y) {
  dot(x, y, 6, INK);
  dot(x + 16, y - 14, 8, INK);
  dot(x + 34, y - 32, 11, INK);
}

/* ---------- scenes ---------- */
const SCENES = {
  title(p) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const bx = 60 + (i % 13) * 96;
      const by = 90 + Math.floor(i / 13) * 110;
      const c = [RED, BLUE, YELLOW, GREEN, PURPLE][i % 5];
      ctx.save();
      ctx.globalAlpha = 0.12 + 0.1 * ((i % 3) / 2);
      rr(bx, by, 56, 56, 8, c);
      ctx.restore();
    }
    // three brick people
    brick(360, 560, 300, { shirt: RED, armL: 0.9 + 0.12 * Math.sin(p * 40), smile: 1 });
    brick(640, 570, 330, { shirt: BLUE, armL: 0.15, armR: 0.15 + 0.12 * Math.sin(p * 40 + 1) });
    brick(920, 560, 300, { shirt: GREEN, armR: 0.9 + 0.12 * Math.sin(p * 40 + 2) });

    const a = ph(p, 0.05, 0.35);
    text("HOW WE MAKE THINGS", W / 2, 150, 64, INK, { align: "center", alpha: a });
    text("a little book about holders and tools", W / 2, 200, 26, MUTED, { align: "center", alpha: ph(p, 0.2, 0.5) });
  },

  plan(p) {
    brick(320, 600, 360, { shirt: RED, armL: 0.5, armR: 1.1 });
    const cx = 720;
    // big paper
    rr(cx - 190, 190, 380, 300, 10, "#ffffff", INK, 5);
    text("OUR PLAN", cx, 240, 30, INK, { align: "center" });
    const rows = [["1", "look"], ["2", "draw"], ["3", "make"], ["4", "check"]];
    rows.forEach((r, i) => {
      const a = ph(p, 0.2 + i * 0.1, 0.35 + i * 0.1);
      ctx.save();
      ctx.globalAlpha = a;
      dot(cx - 150, 290 + i * 46, 14, BLUE);
      text(r[0], cx - 150, 296 + i * 46, 18, "#ffffff", { align: "center" });
      text(r[1], cx - 120, 296 + i * 46, 24, INK);
      ctx.restore();
    });
    bubbles(500, 260 + 10 * Math.sin(p * 20));
    const a = ph(p, 0.55, 0.8);
    text("First, we make a plan.", W / 2, 660, 34, INK, { align: "center", alpha: a });
  },

  wood(p) {
    bench(200, 430, 880);
    board(300, 430, 640);
    // clamp comes down
    const c = ph(p, 0.2, 0.45);
    rr(700, 430 - 90 - c * 20, 90, 70, 8, GRAY, INK, 3);
    line(745, 430 - 20 - c * 20, 745, 430, GRAY, 10);
    brick(250, 600, 340, { shirt: BLUE, armL: 0.3 + 0.4 * c });
    const a = ph(p, 0.5, 0.75);
    text("We hold the wood.", W / 2, 660, 34, INK, { align: "center", alpha: a });
    text("It cannot move.", W / 2, 700, 26, MUTED, { align: "center", alpha: ph(p, 0.65, 0.9) });
  },

  drill(p) {
    bench(180, 470, 900);
    board(320, 470, 620);
    const tip = drillPress(640, 470, p);
    // shavings fall into a bin
    const b = ph(p, 0.5, 0.8);
    for (let i = 0; i < 8; i++) {
      const t = ((p * 2 + i * 0.13) % 1);
      ctx.save();
      ctx.globalAlpha = b * 0.9;
      dot(640 - 30 + (i % 4) * 20, tip + t * 90, 5, "#e2b978");
      ctx.restore();
    }
    bin(760, 600, 150, 90, GREEN, "bits");
    brick(300, 640, 320, { shirt: YELLOW, armL: 0.2 });
    const a = ph(p, 0.55, 0.8);
    text("The drill goes down.", W / 2, 60, 34, INK, { align: "center", alpha: a });
    text("Slow and straight.", W / 2, 104, 26, MUTED, { align: "center", alpha: ph(p, 0.7, 0.95) });
  },

  pipe(p) {
    // cradle + pipe
    ctx.beginPath();
    ctx.arc(640, 420, 120, Math.PI, 0);
    ctx.lineTo(760, 500);
    ctx.lineTo(520, 500);
    ctx.closePath();
    ctx.fillStyle = "#d9dee3";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(640, 420, 96, Math.PI, 0);
    ctx.lineTo(736, 440);
    ctx.lineTo(544, 440);
    ctx.closePath();
    ctx.fillStyle = "#eef2f4";
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // saw comes down into the slot
    const c = ph(p, 0.25, 0.6);
    const y = 180 + c * 170;
    rr(640 - 120, y, 240, 38, 6, "#b6bec6", INK, 4);
    for (let i = 0; i < 12; i++) line(640 - 110 + i * 18, y + 34, 640 - 100 + i * 18, y + 44, INK, 3);

    // halves split
    const s = ph(p, 0.6, 0.85) * 40;
    ctx.save();
    ctx.globalAlpha = ph(p, 0.6, 0.8);
    line(640 - s - 60, 400, 640 - s - 60, 440, RED, 5);
    line(640 + s + 60, 400, 640 + s + 60, 440, RED, 5);
    ctx.restore();

    brick(280, 640, 320, { shirt: PURPLE, armR: 0.7 });
    const a = ph(p, 0.55, 0.8);
    text("We cut the pipe in half.", W / 2, 60, 34, INK, { align: "center", alpha: a });
    text("The holder keeps it still.", W / 2, 104, 26, MUTED, { align: "center", alpha: ph(p, 0.7, 0.95) });
  },

  sheet(p) {
    // soft board, thin sheet, plate, drill
    rr(420, 430, 520, 40, 6, "#e2b978", INK, 4);
    text("soft board", 680, 520, 22, MUTED, { align: "center" });
    rr(440, 410, 480, 20, 3, "#dfe6ea", INK, 4);
    const c = ph(p, 0.15, 0.4);
    rr(440, 360 - c * 10, 480, 26, 5, "#bfe0ef", INK, 4);
    rr(640 - 24, 360 - c * 10, 48, 26, 4, PAPER, INK, 3);
    drillPress(640, 410, p);
    brick(300, 640, 330, { shirt: GREEN, armL: 0.3 });
    const a = ph(p, 0.55, 0.8);
    text("Thin sheet? Soft bed under it.", W / 2, 60, 32, INK, { align: "center", alpha: a });
    text("No rips.", W / 2, 104, 28, GREEN, { align: "center", alpha: ph(p, 0.7, 0.95) });
  },

  line(p) {
    // conveyor with cars
    rr(180, 470, 920, 26, 8, "#8d959d", INK, 4);
    for (let i = 0; i < 10; i++) dot(220 + i * 90, 483, 6, "#5c646b");
    const cars = [0, 1, 2, 3];
    cars.forEach((i) => {
      const x = 250 + i * 210 + ((p * 220) % 210);
      if (x > 1080) return;
      rr(x, 430, 110, 40, 8, [RED, BLUE, YELLOW, GREEN][i % 4], INK, 4);
      rr(x + 10, 400, 90, 32, 6, "#ffffff", INK, 4);
      dot(x + 26, 476, 12, INK);
      dot(x + 86, 476, 12, INK);
    });
    // robot arm presses
    const press = Math.abs(Math.sin(p * 8));
    rr(560, 300 - press * 30, 34, 90, 6, GRAY, INK, 4);
    rr(520, 390 - press * 30, 114, 26, 6, "#8d959d", INK, 4);
    brick(200, 660, 300, { shirt: BLUE, armL: 0.2 });
    brick(1080, 660, 300, { shirt: RED, armR: 0.2 });
    const a = ph(p, 0.4, 0.7);
    text("The cars go click, click, click.", W / 2, 60, 32, INK, { align: "center", alpha: a });
  },

  ten(p) {
    const n = Math.min(10, 1 + Math.floor(p * 12));
    for (let i = 0; i < 10; i++) {
      const x = 160 + i * 96;
      const on = i < n;
      rr(x, 380, 70, 70, 8, on ? BLUE : "#dfe3e6", INK, 4);
      text(String(i + 1), x + 35, 430, 28, on ? "#ffffff" : "#b9c1c7", { align: "center" });
    }
    // one lucky part crossed out
    const a = ph(p, 0.5, 0.7);
    ctx.save();
    ctx.globalAlpha = a;
    text("ONE IS LUCKY", 300, 300, 24, MUTED, { align: "center" });
    line(210, 292, 392, 292, RED, 6);
    text("TEN IS TRUE", 900, 300, 24, GREEN, { align: "center" });
    ctx.restore();
    brick(1120, 660, 300, { shirt: PURPLE, armR: 0.6 });
    const c = ph(p, 0.65, 0.9);
    text("Ten parts show the truth.", W / 2, 640, 32, INK, { align: "center", alpha: c });
  },

  mess(p) {
    bin(220, 430, 180, 150, GREEN, "bits");
    bin(540, 430, 180, 150, BLUE, "paper");
    bin(860, 430, 180, 150, GRAY, "spare");
    const t = (p * 1.6) % 1;
    for (let i = 0; i < 12; i++) {
      const x = 300 + (i % 4) * 260;
      const y = 240 + t * 170 + (i % 3) * 20;
      ctx.save();
      ctx.globalAlpha = 0.85;
      rr(x, y, 16, 10, 3, [GREEN, BLUE, GRAY][i % 3], INK, 2);
      ctx.restore();
    }
    brick(640, 660, 320, { shirt: YELLOW, armL: 0.9, armR: 0.9 });
    const a = ph(p, 0.5, 0.8);
    text("Little bits go in a bin.", W / 2, 60, 32, INK, { align: "center", alpha: a });
    text("Not on the floor.", W / 2, 104, 26, MUTED, { align: "center", alpha: ph(p, 0.7, 0.95) });
  },

  tidy(p) {
    bench(200, 430, 880);
    // broom sweep
    const x = 380 + Math.sin(p * 12) * 90;
    line(x, 300, x + 70, 430, "#b98f5f", 10);
    rr(x + 40, 420, 90, 30, 6, "#e2b978", INK, 3);
    // a wiped table shine
    const a = ph(p, 0.2, 0.6);
    ctx.save();
    ctx.globalAlpha = a * 0.5;
    rr(260, 424, 760, 8, 4, "#ffffff");
    ctx.restore();
    brick(980, 640, 320, { shirt: GREEN, armL: 0.9, armR: 0.2, smile: 1 });
    const c = ph(p, 0.5, 0.8);
    text("Then we clean up.", W / 2, 660, 32, INK, { align: "center", alpha: c });
  },

  done(p) {
    brick(640, 620, 400, {
      shirt: RED,
      armL: 1.1,
      armR: 0.15,
      smile: 1,
      hat: null,
    });
    const a = ph(p, 0.05, 0.4);
    text("All done!", W / 2, 130, 64, GREEN, { align: "center", alpha: a });
    const b = ph(p, 0.4, 0.7);
    text("Tools away. Table clean.", W / 2, 190, 30, INK, { align: "center", alpha: b });
    text("Bye bye!", W / 2, 236, 30, MUTED, { align: "center", alpha: ph(p, 0.6, 0.85) });
    // thumbs up
    const t = ph(p, 0.7, 0.95);
    ctx.save();
    ctx.globalAlpha = t;
    rr(900, 380 - 20 * Math.sin(p * 6), 60, 60, 14, SKIN, INK, 4);
    rr(912, 340 - 20 * Math.sin(p * 6), 26, 46, 13, SKIN, INK, 4);
    ctx.restore();
  },
};

window.R = {
  W,
  H,
  load(list) { SCENS = list; return list.length; },
  frame(index, p) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
    const sc = SCENS[index] || { id: "title" };
    (SCENES[sc.id] || SCENES.title)(clamp01(p));
    // gentle frame
    ctx.strokeStyle = "rgba(34,38,43,0.25)";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);
  },
  ready: true,
};

let SCENS = [];
