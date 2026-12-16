// The six Lantern Bay scenes. Each scene paints itself twice: once plain
// (left panel) and once with a set of difference indexes applied (right
// panel). A difference is one deliberate lie — a colour swapped, a prop
// vanished, a lamp gone dark — and `diffs` records where it lives so the
// game can judge clicks. Early scenes lie loudly; later ones whisper.

import {
  W, H, sky, disc, ring, rect, tri, cloud, bird, pine, roundTree,
  house, boat, lampPost, cat, waves, stars, lantern, snowman,
} from "./painter.js";

function lighthouse(ctx, x, y, lit) {
  tri(ctx, x - 26, y, x + 26, y, x + 15, y - 128, "#f6f1e7");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x + 26, y);
  ctx.lineTo(x + 15, y - 128);
  ctx.lineTo(x - 15, y - 128);
  ctx.closePath();
  ctx.clip();
  rect(ctx, x - 26, y - 96, 52, 22, "#d64541");
  rect(ctx, x - 26, y - 52, 52, 22, "#d64541");
  ctx.restore();
  rect(ctx, x - 15, y - 150, 30, 22, lit ? "#ffe9a8" : "#7d8b96");
  tri(ctx, x - 19, y - 150, x + 19, y - 150, x, y - 168, "#264653");
  rect(ctx, x - 7, y - 34, 14, 34, "#5b3a1e");
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 139, 2, x, y - 139, 70);
    g.addColorStop(0, "rgba(255,226,150,0.65)");
    g.addColorStop(1, "rgba(255,226,150,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 139, 70, 0, Math.PI * 2);
    ctx.fill();
  }
}

const dawnHarbor = {
  name: "Dawn Harbor",
  blurb: "First light, fishing boats, and five cheerful lies.",
  time: 120,
  diffs: [
    { x: 150, y: 330, r: 44, label: "the red boat turned teal" },
    { x: 478, y: 183, r: 40, label: "the lighthouse lamp went dark" },
    { x: 118, y: 66, r: 46, label: "a cloud drifted away" },
    { x: 336, y: 380, r: 34, label: "the dock cat slipped off" },
    { x: 84, y: 212, r: 42, label: "a cottage roof changed colour" },
  ],
  paint(ctx, alt) {
    const d = (i) => alt.has(i);
    sky(ctx, "#7fb2d9", "#fde3b8", 300);
    disc(ctx, 448, 86, 34, "#ffd166");
    ring(ctx, 448, 86, 46, "rgba(255,209,102,0.5)", 5);
    if (!d(2)) cloud(ctx, 118, 66, 1);
    cloud(ctx, 300, 48, 0.8);
    cloud(ctx, 512, 150, 0.65, "rgba(255,244,224,0.9)");
    bird(ctx, 210, 92, 1);
    bird(ctx, 248, 76, 0.8);
    bird(ctx, 368, 118, 0.9);
    // far shore + cottages
    rect(ctx, 0, 262, 300, 40, "#5d8a66");
    house(ctx, 36, 286, 96, 62, "#fdf0d5", d(4) ? "#2a9d8f" : "#c8553d", { chimney: true });
    house(ctx, 158, 290, 78, 52, "#f7dcc4", "#8a5a44");
    roundTree(ctx, 268, 292, 0.85);
    // sea
    const sea = ctx.createLinearGradient(0, 300, 0, H);
    sea.addColorStop(0, "#3d8fa8");
    sea.addColorStop(1, "#1d5f7a");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 300, W, H - 300);
    waves(ctx, 322, 4, "rgba(255,255,255,0.4)");
    rect(ctx, 428, 300, 42, 8, "rgba(255,209,102,0.55)");
    rect(ctx, 436, 318, 28, 6, "rgba(255,209,102,0.45)");
    rect(ctx, 442, 334, 18, 5, "rgba(255,209,102,0.4)");
    boat(ctx, 150, 332, 1, d(0) ? "#1d8a99" : "#c0392b");
    boat(ctx, 392, 356, 0.72, "#e9c46a", "#fdf0d5");
    // rocky point + lighthouse
    tri(ctx, 420, 420, 560, 420, 540, 316, "#6c7a89");
    tri(ctx, 452, 420, 560, 420, 512, 330, "#7e8fa3");
    lighthouse(ctx, 478, 322, !d(1));
    // dock
    rect(ctx, 238, 388, 190, 12, "#8a5a44");
    for (const px of [252, 318, 402]) rect(ctx, px, 398, 10, 22, "#6e4630");
    rect(ctx, 262, 366, 30, 22, "#a9714b");
    rect(ctx, 266, 344, 24, 22, "#c08a5c");
    if (!d(3)) cat(ctx, 336, 390, 0.95, "#3a3f44");
    lampPost(ctx, 416, 390, 0.8, false);
  },
};

function marketStall(ctx, x, y, awning, goods) {
  rect(ctx, x, y - 86, 8, 86, "#7a4a21");
  rect(ctx, x + 112, y - 86, 8, 86, "#7a4a21");
  rect(ctx, x - 6, y - 46, 132, 12, "#a9714b");
  rect(ctx, x + 2, y - 34, 116, 34, "#8a5a44");
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#fff8ec" : awning;
    ctx.beginPath();
    ctx.moveTo(x - 14 + i * 25, y - 86);
    ctx.lineTo(x + 11 + i * 25, y - 86);
    ctx.lineTo(x + 4 + i * 25, y - 116);
    ctx.lineTo(x - 7 + i * 25, y - 116);
    ctx.closePath();
    ctx.fill();
  }
  goods(ctx, x, y);
}

function fruitPile(ctx, x, y, color, rows = 3) {
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 4 - r; i++) {
      disc(ctx, x + i * 17 + r * 8, y - r * 13, 8.5, color);
    }
  }
}

const marketMorning = {
  name: "Market Morning",
  blurb: "Awnings up, fruit stacked, somebody has been meddling.",
  time: 130,
  diffs: [
    { x: 120, y: 255, r: 48, label: "the striped awning changed colour" },
    { x: 408, y: 300, r: 40, label: "the oranges became plums" },
    { x: 282, y: 96, r: 34, label: "a bunting flag is missing" },
    { x: 512, y: 384, r: 34, label: "the market cat moved house" },
    { x: 58, y: 142, r: 36, label: "an upstairs window went dark" },
    { x: 352, y: 150, r: 36, label: "a balloon escaped" },
  ],
  paint(ctx, alt) {
    const d = (i) => alt.has(i);
    sky(ctx, "#a8d8ea", "#fdf3d8", 330);
    disc(ctx, 70, 58, 28, "#ffd166");
    cloud(ctx, 452, 56, 0.85);
    // back buildings
    rect(ctx, 18, 92, 130, 238, "#f2d5b8");
    rect(ctx, 408, 78, 134, 252, "#eec9a8");
    for (const [wx, wy] of [[42, 122], [92, 122], [42, 182], [92, 182]]) {
      const dark = d(4) && wx === 42 && wy === 122;
      rect(ctx, wx, wy, 32, 40, dark ? "#5d6d7e" : "#ffe9a8");
      ctx.strokeStyle = "#8a5a44";
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, 32, 40);
    }
    for (const [wx, wy] of [[436, 112], [488, 112], [436, 176], [488, 176]]) {
      rect(ctx, wx, wy, 32, 40, "#ffe9a8");
      ctx.strokeStyle = "#8a5a44";
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, 32, 40);
    }
    tri(ctx, 8, 92, 158, 92, 83, 52, "#b5654d");
    tri(ctx, 398, 78, 552, 78, 475, 38, "#9c6644");
    // bunting
    ctx.strokeStyle = "#264653";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(120, 66);
    ctx.quadraticCurveTo(280, 122, 440, 62);
    ctx.stroke();
    const flagColors = ["#e76f51", "#f4a261", "#2a9d8f", "#e9c46a", "#c8553d", "#457b9d", "#e76f51", "#2a9d8f"];
    for (let i = 0; i < 8; i++) {
      if (d(2) && i === 4) continue;
      const t = 0.08 + i * 0.12;
      const fx = (1 - t) * (1 - t) * 120 + 2 * (1 - t) * t * 280 + t * t * 440;
      const fy = (1 - t) * (1 - t) * 66 + 2 * (1 - t) * t * 122 + t * t * 62;
      tri(ctx, fx - 11, fy, fx + 11, fy, fx, fy + 24, flagColors[i]);
    }
    // square
    rect(ctx, 0, 330, W, H - 330, "#d9b48f");
    for (let x = 0; x < W; x += 56) rect(ctx, x, 330, 3, H - 330, "rgba(122,74,33,0.25)");
    marketStall(ctx, 56, 356, d(0) ? "#457b9d" : "#c0392b", (c, x, y) => {
      fruitPile(c, x + 22, y - 54, "#e63946");
      fruitPile(c, x + 76, y - 54, "#f4d35e");
    });
    marketStall(ctx, 368, 356, "#2a9d8f", (c, x, y) => {
      fruitPile(c, x + 24, y - 54, d(1) ? "#7b2d8b" : "#f4842c");
      fruitPile(c, x + 78, y - 54, "#90be6d");
    });
    // centre crates + balloon seller's bunch
    rect(ctx, 238, 330, 44, 30, "#a9714b");
    rect(ctx, 246, 304, 36, 26, "#c08a5c");
    fruitPile(ctx, 254, 302, "#e76f51", 2);
    if (!d(5)) {
      disc(ctx, 352, 138, 17, "#e63946");
      tri(ctx, 348, 153, 356, 153, 352, 160, "#b02334");
    }
    disc(ctx, 380, 122, 15, "#457b9d");
    disc(ctx, 330, 116, 14, "#f4d35e");
    ctx.strokeStyle = "rgba(38,70,83,0.6)";
    ctx.lineWidth = 1.6;
    for (const [bx, by] of [[352, 160], [380, 138], [330, 131]]) {
      if (d(5) && bx === 352) continue;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 8, by + 60, 356, 330);
      ctx.stroke();
    }
    cat(ctx, d(3) ? 96 : 512, 398, 0.95, "#8a5a44");
    lampPost(ctx, 214, 368, 0.85, false);
  },
};

const pinewoodCamp = {
  name: "Pinewood Camp",
  blurb: "Tent pitched, fire lit, and the forest is keeping secrets.",
  time: 140,
  diffs: [
    { x: 470, y: 70, r: 40, label: "the moon changed its phase" },
    { x: 96, y: 168, r: 36, label: "the owl blinked out of existence" },
    { x: 196, y: 330, r: 46, label: "the tent flap changed colour" },
    { x: 356, y: 356, r: 40, label: "the campfire shrank" },
    { x: 300, y: 60, r: 38, label: "a small constellation vanished" },
    { x: 452, y: 372, r: 36, label: "the backpack changed colour" },
    { x: 520, y: 325, r: 40, label: "a young pine went missing" },
  ],
  paint(ctx, alt) {
    const d = (i) => alt.has(i);
    sky(ctx, "#13294b", "#2c5f7c", 320);
    stars(ctx, 90, 4242, 250);
    if (!d(4)) {
      for (const [sx, sy] of [[272, 44], [292, 62], [310, 50], [326, 72], [300, 84]]) {
        disc(ctx, sx, sy, 2.6, "#fff6d6");
      }
    }
    disc(ctx, 470, 70, 30, "#f7ead1");
    if (!d(0)) disc(ctx, 486, 60, 26, "#1a3658");
    // ridge + forest
    tri(ctx, -20, 320, 200, 190, 360, 320, "#1d4258");
    tri(ctx, 220, 320, 420, 205, 580, 320, "#173650");
    for (const [px, py, ps] of [[40, 330, 1.15], [96, 318, 0.9], [150, 336, 1.05], [500, 330, 1.1], [548, 342, 0.9]]) {
      pine(ctx, px, py, ps, "#4a3220", "#123f31");
    }
    if (!d(6)) pine(ctx, 520, 356, 0.62, "#4a3220", "#17573f");
    rect(ctx, 0, 320, W, H - 320, "#1e4d3a");
    rect(ctx, 0, 320, W, 10, "#27624a");
    // owl on a branch
    rect(ctx, 62, 196, 74, 7, "#5b3a1e");
    if (!d(1)) {
      ctx.fillStyle = "#8a5a44";
      ctx.beginPath();
      ctx.ellipse(96, 172, 15, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      disc(ctx, 90, 164, 6.5, "#f7ead1");
      disc(ctx, 102, 164, 6.5, "#f7ead1");
      disc(ctx, 90, 164, 2.8, "#14213d");
      disc(ctx, 102, 164, 2.8, "#14213d");
      tri(ctx, 93, 172, 99, 172, 96, 177, "#f4842c");
    }
    // tent
    tri(ctx, 118, 378, 274, 378, 196, 268, "#e76f51");
    tri(ctx, 196, 268, 274, 378, 196, 378, "#d95f43");
    tri(ctx, 168, 378, 224, 378, 196, 306, d(2) ? "#2a9d8f" : "#7a2e1d");
    tri(ctx, 196, 306, 224, 378, 196, 378, "rgba(0,0,0,0.22)");
    rect(ctx, 193, 252, 6, 20, "#5b3a1e");
    tri(ctx, 199, 252, 199, 264, 218, 258, "#f4d35e");
    // campfire
    const fireScale = d(3) ? 0.55 : 1;
    for (const [lx, ang] of [[330, 0.5], [356, -0.4], [382, 0.3]]) {
      ctx.save();
      ctx.translate(lx, 392);
      ctx.rotate(ang);
      rect(ctx, -24, -5, 48, 10, "#6e4630");
      ctx.restore();
    }
    const glow = ctx.createRadialGradient(356, 366, 4, 356, 366, 90);
    glow.addColorStop(0, "rgba(255,170,80,0.5)");
    glow.addColorStop(1, "rgba(255,170,80,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(356, 366, 90, 0, Math.PI * 2);
    ctx.fill();
    for (const [fx, fh, fc] of [[338, 44, "#e76f51"], [356, 62, "#f4842c"], [374, 42, "#e76f51"], [356, 38, "#ffd166"]]) {
      tri(ctx, fx - 13 * fireScale, 390, fx + 13 * fireScale, 390, fx, 390 - fh * fireScale, fc);
    }
    // log seat, mug, backpack
    rect(ctx, 286, 396, 66, 14, "#7a4a21");
    disc(ctx, 352, 403, 7, "#a9714b");
    rect(ctx, 300, 380, 14, 16, "#457b9d");
    ctx.strokeStyle = "#457b9d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(317, 388, 6, -1.2, 1.2);
    ctx.stroke();
    ctx.fillStyle = d(5) ? "#7b2d8b" : "#2a9d8f";
    ctx.beginPath();
    ctx.roundRect(432, 348, 42, 48, 12);
    ctx.fill();
    rect(ctx, 442, 366, 22, 20, "rgba(0,0,0,0.22)");
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(453, 348, 11, Math.PI, 0);
    ctx.stroke();
    cat(ctx, 120, 404, 0.85, "#22262b");
  },
};

const snowyVillage = {
  name: "Snowy Village",
  blurb: "Eight small lies under a blanket of snow. Mind the snowman.",
  time: 150,
  diffs: [
    { x: 428, y: 330, r: 40, label: "the snowman's scarf changed colour" },
    { x: 452, y: 318, r: 36, label: "the snowman raised an arm" },
    { x: 70, y: 281, r: 36, label: "a cottage window went dark" },
    { x: 286, y: 300, r: 38, label: "the street lamp went out" },
    { x: 296, y: 180, r: 40, label: "the chimney smoke stopped" },
    { x: 120, y: 384, r: 40, label: "the sled changed colour" },
    { x: 514, y: 306, r: 38, label: "a bauble fell off the pine" },
    { x: 76, y: 66, r: 38, label: "the moon shrank" },
  ],
  paint(ctx, alt) {
    const d = (i) => alt.has(i);
    sky(ctx, "#274b73", "#7fa8c9", 300);
    stars(ctx, 60, 777, 200);
    disc(ctx, 76, 66, d(7) ? 19 : 27, "#f7ead1");
    if (!d(7)) disc(ctx, 90, 58, 22, "#33587f");
    tri(ctx, -20, 300, 170, 196, 330, 300, "#5d84a6");
    tri(ctx, 260, 300, 440, 210, 580, 300, "#4c7498");
    rect(ctx, 0, 296, W, H - 296, "#eef4fa");
    rect(ctx, 0, 296, W, 8, "#ffffff");
    // cottages with snowy roofs
    house(ctx, 44, 330, 118, 78, "#f2d5b8", "#8a4b3a", {
      chimney: true,
      window: d(2) ? "#ffe9a8" : "#ffe9a8",
    });
    if (d(2)) rect(ctx, 60, 270, 21, 23, "#54687c");
    tri(ctx, 34, 252, 172, 252, 103, 206, "#ffffff");
    house(ctx, 196, 338, 104, 68, "#e8c39e", "#6e4630", { chimney: true });
    tri(ctx, 188, 270, 308, 270, 248, 230, "#ffffff");
    if (!d(4)) {
      for (const [sx, sy, sr] of [[272, 218, 9], [284, 196, 12], [300, 170, 15], [320, 142, 18]]) {
        disc(ctx, sx, sy, sr, "rgba(255,255,255,0.75)");
      }
    }
    // decorated pine
    pine(ctx, 520, 340, 1.5, "#5b3a1e", "#17573f");
    const baubles = [[506, 262, "#e63946"], [534, 282, "#f4d35e"], [514, 306, "#457b9d"], [540, 322, "#e76f51"], [498, 326, "#f4a261"]];
    for (const [bx, by, bc] of baubles) {
      if (d(6) && bx === 520) continue;
      if (d(6) && bx === 514 && by === 306) continue;
      disc(ctx, bx, by, 5.5, bc);
    }
    disc(ctx, 520, 238, 7, "#ffd166");
    // lamp, sled, snowman, footprints
    lampPost(ctx, 286, 386, 1, !d(3));
    ctx.strokeStyle = d(5) ? "#2a9d8f" : "#c0392b";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(84, 396);
    ctx.lineTo(158, 396);
    ctx.quadraticCurveTo(172, 396, 170, 382);
    ctx.stroke();
    rect(ctx, 92, 378, 58, 9, d(5) ? "#2a9d8f" : "#c0392b");
    rect(ctx, 100, 387, 7, 9, "#7a4a21");
    rect(ctx, 136, 387, 7, 9, "#7a4a21");
    snowman(ctx, 428, 404, 1.05, {
      scarfColor: d(0) ? "#457b9d" : "#c1121f",
      armUp: d(1),
    });
    ctx.fillStyle = "rgba(120,150,180,0.5)";
    for (const [fx, fy] of [[330, 404], [352, 396], [372, 406], [196, 402], [218, 394]]) {
      ctx.beginPath();
      ctx.ellipse(fx, fy, 7, 3.6, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    cat(ctx, 356, 372, 0.8, "#2b2f36");
    // falling snow
    let s = 99;
    const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 70; i++) {
      ctx.beginPath();
      ctx.arc(rnd() * W, rnd() * 330, 1.4 + rnd() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

function palm(ctx, x, y, s, coconuts) {
  ctx.strokeStyle = "#8a5a44";
  ctx.lineWidth = 11 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * s, y - 80 * s, x + 38 * s, y - 138 * s);
  ctx.stroke();
  const tx = x + 38 * s;
  const ty = y - 138 * s;
  ctx.strokeStyle = "#1b8a5a";
  ctx.lineWidth = 6 * s;
  for (const ang of [-2.7, -2.1, -1.5, -0.9, -0.3, 0.25]) {
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(
      tx + Math.cos(ang) * 52 * s, ty + Math.sin(ang) * 40 * s - 16 * s,
      tx + Math.cos(ang) * 84 * s, ty + Math.sin(ang) * 62 * s + 22 * s,
    );
    ctx.stroke();
  }
  for (let i = 0; i < coconuts; i++) {
    disc(ctx, tx - 10 * s + i * 13 * s, ty + 10 * s + (i % 2) * 7 * s, 7 * s, "#6e4630");
  }
}

const desertOasis = {
  name: "Desert Oasis",
  blurb: "Nine lies shimmering in the heat. Trust nothing, count coconuts.",
  time: 160,
  diffs: [
    { x: 168, y: 234, r: 42, label: "a coconut dropped" },
    { x: 486, y: 262, r: 36, label: "the cactus flower changed colour" },
    { x: 330, y: 384, r: 34, label: "the water jar lost its stripe" },
    { x: 176, y: 388, r: 42, label: "the palm reflection vanished" },
    { x: 392, y: 80, r: 38, label: "a bird left the flock" },
    { x: 96, y: 265, r: 42, label: "the tent flag changed colour" },
    { x: 452, y: 392, r: 36, label: "a dune bush appeared" },
    { x: 300, y: 268, r: 42, label: "the camel's saddle changed colour" },
    { x: 508, y: 66, r: 40, label: "the sun grew a ring" },
  ],
  paint(ctx, alt) {
    const d = (i) => alt.has(i);
    sky(ctx, "#8ecae6", "#fde9c8", H);
    disc(ctx, 508, 66, 30, "#ffb703");
    if (d(8)) ring(ctx, 508, 66, 44, "rgba(255,183,3,0.65)", 6);
    cloud(ctx, 120, 56, 0.8, "rgba(255,255,255,0.85)");
    bird(ctx, 362, 84, 0.95, "#5b4a2f");
    bird(ctx, 396, 104, 0.8, "#5b4a2f");
    if (!d(4)) bird(ctx, 392, 74, 0.85, "#5b4a2f");
    // dunes
    ctx.fillStyle = "#f2c879";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(160, 226, 340, 292);
    ctx.quadraticCurveTo(470, 336, 560, 292);
    ctx.lineTo(560, 420);
    ctx.lineTo(0, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#eab464";
    ctx.beginPath();
    ctx.moveTo(0, 356);
    ctx.quadraticCurveTo(200, 300, 400, 352);
    ctx.quadraticCurveTo(500, 378, 560, 356);
    ctx.lineTo(560, 420);
    ctx.lineTo(0, 420);
    ctx.closePath();
    ctx.fill();
    // tent
    tri(ctx, 30, 368, 140, 368, 85, 282, "#f4ead5");
    tri(ctx, 85, 282, 140, 368, 85, 368, "#e6d3ae");
    tri(ctx, 66, 368, 104, 368, 85, 316, "#8a5a44");
    rect(ctx, 83, 258, 4, 26, "#7a4a21");
    tri(ctx, 87, 258, 87, 272, 108, 265, d(5) ? "#2a9d8f" : "#c1121f");
    // camel (resting, profile)
    ctx.fillStyle = "#c98d54";
    ctx.beginPath();
    ctx.ellipse(300, 300, 52, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(282, 272, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c98d54";
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(344, 288);
    ctx.quadraticCurveTo(372, 262, 376, 232);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(384, 228, 15, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    tri(ctx, 372, 216, 378, 204, 382, 217, "#c98d54");
    disc(ctx, 388, 226, 2.4, "#333");
    rect(ctx, 262, 316, 13, 34, "#b57e46");
    rect(ctx, 326, 316, 13, 34, "#b57e46");
    rect(ctx, 272, 262, 44, 17, d(7) ? "#457b9d" : "#c1121f");
    rect(ctx, 272, 276, 44, 5, "#f4d35e");
    // pond + reflection
    ctx.fillStyle = "#3d9db8";
    ctx.beginPath();
    ctx.ellipse(216, 384, 118, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#63c3d8";
    ctx.beginPath();
    ctx.ellipse(216, 378, 100, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!d(3)) {
      ctx.strokeStyle = "rgba(27,106,74,0.55)";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (const ang of [-2.4, -1.8, -1.2, -0.6]) {
        ctx.beginPath();
        ctx.moveTo(176, 386);
        ctx.quadraticCurveTo(
          176 + Math.cos(ang) * 40, 386 - Math.sin(ang) * 16,
          176 + Math.cos(ang) * 66, 392 - Math.sin(ang) * 10,
        );
        ctx.stroke();
      }
    }
    waves(ctx, 376, 1, "rgba(255,255,255,0.65)");
    palm(ctx, 118, 392, 1.25, d(0) ? 2 : 3);
    palm(ctx, 430, 380, 0.85, 3);
    // cactus + flower
    ctx.fillStyle = "#1b8a5a";
    ctx.beginPath();
    ctx.roundRect(474, 268, 24, 92, 12);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(452, 292, 15, 40, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(452, 292, 30, 14, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(506, 282, 15, 44, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(492, 282, 29, 14, 7);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      disc(ctx, 486 + Math.cos(a) * 8, 262 + Math.sin(a) * 8, 6.5, d(1) ? "#f4d35e" : "#ef476f");
    }
    disc(ctx, 486, 262, 5, "#fff3b0");
    // jar
    ctx.fillStyle = "#b5654d";
    ctx.beginPath();
    ctx.ellipse(330, 388, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    rect(ctx, 321, 362, 18, 9, "#9c4f38");
    if (!d(2)) rect(ctx, 314, 384, 32, 6, "#f4d35e");
    if (d(6)) {
      disc(ctx, 452, 394, 15, "#5d8a66");
      disc(ctx, 436, 400, 11, "#5d8a66");
      disc(ctx, 468, 400, 11, "#4c7a56");
    }
    cat(ctx, 168, 398, 0.8, "#6e4630");
  },
};

const lanternFestival = {
  name: "Lantern Festival",
  blurb: "Ten lies among the lanterns. The bay is showing off now.",
  time: 180,
  diffs: [
    { x: 110, y: 128, r: 36, label: "a lantern changed colour" },
    { x: 282, y: 104, r: 36, label: "a lantern went dark" },
    { x: 452, y: 128, r: 36, label: "a lantern changed colour" },
    { x: 196, y: 196, r: 36, label: "a lantern changed colour" },
    { x: 372, y: 196, r: 36, label: "a lantern shrank" },
    { x: 494, y: 62, r: 40, label: "the moon changed phase" },
    { x: 84, y: 384, r: 36, label: "the festival cat moved" },
    { x: 150, y: 300, r: 36, label: "a window went dark" },
    { x: 282, y: 388, r: 44, label: "lantern reflections vanished" },
    { x: 70, y: 60, r: 36, label: "a bright star appeared" },
  ],
  paint(ctx, alt) {
    const d = (i) => alt.has(i);
    sky(ctx, "#101d42", "#274b73", H);
    stars(ctx, 110, 31337, 260);
    if (d(9)) {
      disc(ctx, 70, 60, 4.5, "#fff6d6");
      ring(ctx, 70, 60, 10, "rgba(255,246,214,0.6)", 2.4);
    }
    disc(ctx, 494, 62, 26, "#f7ead1");
    if (d(5)) disc(ctx, 508, 54, 22, "#16264e");
    // rooftops silhouette
    ctx.fillStyle = "#1a2c4e";
    ctx.fillRect(0, 268, 210, 90);
    ctx.fillRect(350, 258, 210, 100);
    tri(ctx, -8, 268, 218, 268, 105, 222, "#142441");
    tri(ctx, 342, 258, 568, 258, 455, 214, "#142441");
    for (const [wx, wy] of [[36, 292], [92, 292], [148, 292], [392, 286], [452, 286], [508, 286]]) {
      const dark = d(7) && wx === 148;
      rect(ctx, wx, wy, 26, 34, dark ? "#33455f" : "#ffd98a");
      ctx.strokeStyle = "rgba(20,36,65,0.8)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(wx, wy, 26, 34);
    }
    // lantern strings
    const rows = [
      { y: 96, sag: 34, items: [[110, "#e63946", 0], [196, "#f4a261", -1], [282, "#e9c46a", 1], [368, "#2a9d8f", -1], [452, "#ef476f", 2]] },
      { y: 176, sag: 30, items: [[70, "#2a9d8f", -1], [196, "#457b9d", 3], [282, "#e76f51", -1], [372, "#e9c46a", 4], [492, "#e63946", -1]] },
    ];
    for (const row of rows) {
      ctx.strokeStyle = "rgba(247,234,209,0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, row.y - 26);
      ctx.quadraticCurveTo(W / 2, row.y + row.sag, W + 6, row.y - 26);
      ctx.stroke();
      for (const [lx, color, diffIndex] of row.items) {
        const t = lx / W;
        const ly = (1 - t) * (1 - t) * (row.y - 26) + 2 * (1 - t) * t * (row.y + row.sag) + t * t * (row.y - 26) + 26;
        ctx.strokeStyle = "rgba(247,234,209,0.7)";
        ctx.beginPath();
        ctx.moveTo(lx, ly - 26);
        ctx.lineTo(lx, ly - 16);
        ctx.stroke();
        let c = color;
        let s = 1.05;
        if (diffIndex === 0 && d(0)) c = "#2a9d8f";
        if (diffIndex === 2 && d(2)) c = "#457b9d";
        if (diffIndex === 3 && d(3)) c = "#e63946";
        if (diffIndex === 1 && d(1)) c = "#4a5568";
        if (diffIndex === 4 && d(4)) s = 0.62;
        lantern(ctx, lx, ly, s, c);
      }
    }
    // water + reflections
    const water = ctx.createLinearGradient(0, 352, 0, H);
    water.addColorStop(0, "#1d3a5f");
    water.addColorStop(1, "#12263f");
    ctx.fillStyle = water;
    ctx.fillRect(0, 352, W, H - 352);
    rect(ctx, 0, 352, 560, 6, "#3a2c1c");
    for (let x = 8; x < W; x += 44) rect(ctx, x, 352, 5, 14, "#2c2114");
    if (!d(8)) {
      for (const [rx, rc] of [[110, "rgba(230,57,70,0.5)"], [196, "rgba(244,162,97,0.5)"], [282, "rgba(233,196,106,0.55)"], [368, "rgba(42,157,143,0.5)"], [452, "rgba(239,71,111,0.5)"]]) {
        rect(ctx, rx - 13, 374, 26, 5, rc);
        rect(ctx, rx - 9, 386, 18, 4, rc);
        rect(ctx, rx - 5, 396, 10, 4, rc);
      }
    }
    waves(ctx, 404, 1, "rgba(160,200,235,0.35)");
    cat(ctx, d(6) ? 472 : 84, 352, 0.9, "#14181d");
    lampPost(ctx, 528, 356, 0.8, true);
  },
};

export const SCENES = [
  dawnHarbor,
  marketMorning,
  pinewoodCamp,
  snowyVillage,
  desertOasis,
  lanternFestival,
];
