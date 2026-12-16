// Shared drawing helpers for every Lantern Bay scene.
// Scenes are painted procedurally on a 560x420 canvas; each helper draws
// one reusable prop so the two panels stay pixel-identical except where a
// difference deliberately changes something.

export const W = 560;
export const H = 420;

export function sky(ctx, top, bottom, horizon = H) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, horizon);
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

export function cloud(ctx, x, y, s, color = "rgba(255,255,255,0.92)") {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-26, 6, 19], [26, 6, 20], [-8, -10, 18], [12, -8, 16]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 42 * s, y, 84 * s, 14 * s);
}

export function bird(ctx, x, y, s, color = "#264653") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

export function pine(ctx, x, y, s, trunk = "#6b4226", leaf = "#1b6a4a") {
  rect(ctx, x - 4 * s, y - 18 * s, 8 * s, 20 * s, trunk);
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s;
    const base = y - 14 * s - i * 26 * s;
    tri(ctx, x - w / 2, base, x + w / 2, base, x, base - 34 * s, leaf);
  }
}

export function roundTree(ctx, x, y, s, leaf = "#2a9d5f") {
  rect(ctx, x - 5 * s, y - 34 * s, 10 * s, 36 * s, "#7a4a21");
  disc(ctx, x, y - 58 * s, 30 * s, leaf);
  disc(ctx, x - 24 * s, y - 40 * s, 20 * s, leaf);
  disc(ctx, x + 24 * s, y - 40 * s, 20 * s, leaf);
}

export function house(ctx, x, y, w, h, wall, roof, opts = {}) {
  rect(ctx, x, y - h, w, h, wall);
  tri(ctx, x - 8, y - h, x + w + 8, y - h, x + w / 2, y - h - h * 0.55, roof);
  const doorW = w * 0.22;
  rect(ctx, x + w / 2 - doorW / 2, y - h * 0.48, doorW, h * 0.48, opts.door || "#5b3a1e");
  disc(ctx, x + w / 2 + doorW * 0.3, y - h * 0.24, 2.6, "#f4d35e");
  const win = opts.window || "#ffe9a8";
  for (const wx of [x + w * 0.14, x + w * 0.68]) {
    rect(ctx, wx, y - h * 0.78, w * 0.18, h * 0.3, win);
    ctx.strokeStyle = "rgba(38,70,83,0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, y - h * 0.78, w * 0.18, h * 0.3);
    ctx.beginPath();
    ctx.moveTo(wx + w * 0.09, y - h * 0.78);
    ctx.lineTo(wx + w * 0.09, y - h * 0.48);
    ctx.stroke();
  }
  if (opts.chimney) {
    rect(ctx, x + w * 0.72, y - h - h * 0.52, w * 0.14, h * 0.4, "#9c6644");
  }
}

export function boat(ctx, x, y, s, hull, sail = "#fff8ec") {
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x - 46 * s, y);
  ctx.lineTo(x + 46 * s, y);
  ctx.lineTo(x + 32 * s, y + 20 * s);
  ctx.lineTo(x - 32 * s, y + 20 * s);
  ctx.closePath();
  ctx.fill();
  rect(ctx, x - 2 * s, y - 74 * s, 4 * s, 74 * s, "#5b3a1e");
  tri(ctx, x + 5 * s, y - 72 * s, x + 5 * s, y - 6 * s, x + 40 * s, y - 6 * s, sail);
  tri(ctx, x - 5 * s, y - 64 * s, x - 5 * s, y - 6 * s, x - 32 * s, y - 6 * s, sail);
}

export function lampPost(ctx, x, y, s, lit = true) {
  rect(ctx, x - 2.5 * s, y - 78 * s, 5 * s, 78 * s, "#264653");
  rect(ctx, x - 11 * s, y - 100 * s, 22 * s, 24 * s, lit ? "#ffe9a8" : "#8fa6b3");
  tri(ctx, x - 14 * s, y - 100 * s, x + 14 * s, y - 100 * s, x, y - 112 * s, "#264653");
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 88 * s, 2, x, y - 88 * s, 44 * s);
    g.addColorStop(0, "rgba(255,220,130,0.55)");
    g.addColorStop(1, "rgba(255,220,130,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 88 * s, 44 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function cat(ctx, x, y, s, color = "#33393f") {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y - 10 * s, 17 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, x + 15 * s, y - 20 * s, 9.5 * s, color);
  tri(ctx, x + 8 * s, y - 27 * s, x + 12 * s, y - 36 * s, x + 14 * s, y - 26 * s, color);
  tri(ctx, x + 17 * s, y - 28 * s, x + 22 * s, y - 36 * s, x + 23 * s, y - 25 * s, color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 16 * s, y - 12 * s);
  ctx.quadraticCurveTo(x - 30 * s, y - 26 * s, x - 24 * s, y - 38 * s);
  ctx.stroke();
  disc(ctx, x + 18 * s, y - 21 * s, 1.7 * s, "#f4d35e");
}

export function waves(ctx, y0, rows, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * 22;
    for (let x = 14 + (r % 2) * 34; x < W - 20; x += 72) {
      ctx.beginPath();
      ctx.arc(x, y, 15, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }
}

export function stars(ctx, count, seed, ymax = 210) {
  let s = seed;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  ctx.fillStyle = "rgba(255,246,214,0.9)";
  for (let i = 0; i < count; i++) {
    const x = rnd() * W;
    const y = rnd() * ymax;
    const r = 0.8 + rnd() * 1.7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function lantern(ctx, x, y, s, color) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, 30 * s);
  g.addColorStop(0, "rgba(255,214,140,0.65)");
  g.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 30 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 13 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,40,20,0.45)";
  ctx.lineWidth = 1.4;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, 13 * s * Math.abs(k) + 2), 16 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - 6 * s, y - 19 * s, 12 * s, 4 * s, "#7a4a21");
  rect(ctx, x - 6 * s, y + 15 * s, 12 * s, 4 * s, "#7a4a21");
  ctx.strokeStyle = "#e76f51";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y + 19 * s);
  ctx.lineTo(x, y + 30 * s);
  ctx.stroke();
}

export function snowman(ctx, x, y, s, opts = {}) {
  ctx.fillStyle = "rgba(120,150,180,0.35)";
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * s, 30 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [cy, r] of [[20, 24], [58, 17], [86, 12.5]]) {
    disc(ctx, x, y - cy * s, r * s, "#ffffff");
    ring(ctx, x, y - cy * s, r * s, "rgba(120,150,180,0.65)", 2.2);
  }
  if (opts.hat !== false) {
    rect(ctx, x - 13 * s, y - 102 * s, 26 * s, 5 * s, "#264653");
    rect(ctx, x - 8.5 * s, y - 118 * s, 17 * s, 17 * s, "#264653");
    rect(ctx, x - 8.5 * s, y - 106 * s, 17 * s, 5 * s, "#e76f51");
  }
  tri(ctx, x, y - 86 * s, x + 17 * s, y - 82 * s, x, y - 80 * s, "#f4842c");
  disc(ctx, x - 4.5 * s, y - 90 * s, 1.9 * s, "#222");
  disc(ctx, x + 4.5 * s, y - 90 * s, 1.9 * s, "#222");
  for (let i = 0; i < 3; i++) disc(ctx, x, y - 64 * s + i * 11 * s, 2.2 * s, "#222");
  ctx.strokeStyle = "#7a4a21";
  ctx.lineWidth = 3.4 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y - 62 * s);
  ctx.lineTo(x - 34 * s, y - 80 * s);
  ctx.moveTo(x + 15 * s, y - 62 * s);
  ctx.lineTo(x + 34 * s, y - (opts.armUp ? 88 : 76) * s);
  ctx.stroke();
  if (opts.scarf !== false) {
    rect(ctx, x - 11 * s, y - 76 * s, 22 * s, 7 * s, opts.scarfColor || "#c1121f");
    rect(ctx, x + 5 * s, y - 70 * s, 7 * s, 20 * s, opts.scarfColor || "#c1121f");
  }
}
