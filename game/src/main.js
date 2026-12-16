// Lantern Bay entry point: paints both panels, draws find markers, wires
// mouse and keyboard input, and keeps the HUD in sync with the Game.

import { Game, SCENES } from "./game.js";
import { W, H } from "./painter.js";
import { setSoundEnabled, soundEnabled } from "./audio.js";

const left = document.getElementById("panel-left");
const right = document.getElementById("panel-right");
const els = {
  level: document.getElementById("hud-level"),
  remaining: document.getElementById("hud-remaining"),
  time: document.getElementById("hud-time"),
  score: document.getElementById("hud-score"),
  streak: document.getElementById("hud-streak"),
  sceneName: document.getElementById("scene-name"),
  sceneBlurb: document.getElementById("scene-blurb"),
  pips: document.getElementById("found-pips"),
  message: document.getElementById("message"),
  hint: document.getElementById("btn-hint"),
  hintCount: document.getElementById("hint-count"),
  restart: document.getElementById("btn-restart"),
  sound: document.getElementById("btn-sound"),
  picker: document.getElementById("level-picker"),
  overlay: document.getElementById("overlay"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayStars: document.getElementById("overlay-stars"),
  overlayDetail: document.getElementById("overlay-detail"),
  next: document.getElementById("btn-next"),
  replay: document.getElementById("btn-replay"),
};

const crosshair = { x: W / 2, y: H / 2, visible: false };
let game;

function drawMarkers(ctx, now) {
  for (const i of game.found) {
    const diff = game.scene.diffs[i];
    const pop = game.lastMark && game.lastMark.kind === "found"
      ? Math.max(0, 1 - (now - game.lastMark.at) / 350)
      : 0;
    const r = diff.r * 0.72 + pop * 10;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#e63946";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.arc(diff.x + r * 0.72, diff.y - r * 0.72, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(diff.x + r * 0.72 - 4, diff.y - r * 0.72);
    ctx.lineTo(diff.x + r * 0.72 - 1, diff.y - r * 0.72 + 3.4);
    ctx.lineTo(diff.x + r * 0.72 + 4.4, diff.y - r * 0.72 - 3.6);
    ctx.stroke();
  }
  if (game.lastMark && game.lastMark.kind === "wrong" && now - game.lastMark.at < 600) {
    const { x, y } = game.lastMark;
    ctx.strokeStyle = "rgba(193,18,31,0.9)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11);
    ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11);
    ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
  }
  if (game.hintTarget !== null && !game.found.has(game.hintTarget)) {
    // Persistent breathing dashed ring: stays until that lie is found.
    const diff = game.scene.diffs[game.hintTarget];
    const breathe = Math.sin(now / 320);
    ctx.strokeStyle = `rgba(244,162,97,${0.75 + breathe * 0.25})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -now / 45;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * 0.85 + breathe * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Floating feedback text: red -5s on a wrong click, green fever bonus.
  game.floaters = game.floaters.filter((f) => now - f.at < 1300);
  for (const f of game.floaters) {
    const age = (now - f.at) / 1300;
    ctx.globalAlpha = 1 - age * age;
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    const fy = f.y - 18 - age * 44;
    ctx.strokeText(f.text, f.x, fy);
    ctx.fillStyle = f.kind === "bad" ? "#c1121f" : "#1a936f";
    ctx.fillText(f.text, f.x, fy);
    ctx.globalAlpha = 1;
  }
}

function drawCrosshair(ctx) {
  if (!crosshair.visible) return;
  ctx.strokeStyle = "#14213d";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(crosshair.x, crosshair.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) {
    ctx.moveTo(crosshair.x + dx * 0.65, crosshair.y + dy * 0.65);
    ctx.lineTo(crosshair.x + dx, crosshair.y + dy);
  }
  ctx.stroke();
}

function render(now = performance.now()) {
  const all = new Set(game.scene.diffs.map((_, i) => i));
  const lctx = left.getContext("2d");
  const rctx = right.getContext("2d");
  game.scene.paint(lctx, new Set());
  game.scene.paint(rctx, all);
  drawMarkers(lctx, now);
  drawMarkers(rctx, now);
  drawCrosshair(lctx);
  drawCrosshair(rctx);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function syncHud() {
  if (!game) return; // Game constructor emits before assignment completes
  els.level.textContent = `${game.levelIndex + 1} / ${SCENES.length}`;
  els.remaining.textContent = game.remaining;
  els.time.textContent = formatTime(game.timeLeft);
  els.time.classList.toggle("low", game.timeLeft <= 15 && game.playing);
  els.score.textContent = game.totalScore;
  els.streak.textContent = `×${Math.max(1, game.streak)}`;
  els.sceneName.textContent = game.scene.name;
  els.sceneBlurb.textContent = game.scene.blurb;
  els.hintCount.textContent = game.hintsLeft;
  els.hint.disabled = !game.playing || game.hintsLeft <= 0;
  els.message.textContent = game.message;
  els.message.className = game.messageKind;
  els.pips.innerHTML = "";
  game.scene.diffs.forEach((_, i) => {
    const pip = document.createElement("span");
    pip.className = "pip" + (game.found.has(i) ? " found" : "");
    els.pips.appendChild(pip);
  });
  [...els.picker.children].forEach((btn, i) => {
    btn.classList.toggle("current", i === game.levelIndex);
    btn.classList.toggle("cleared", game.cleared.has(i));
  });
  if (!game.playing && game.remaining === 0) {
    const stars = game.stars();
    els.overlayTitle.textContent = game.isLastLevel && game.cleared.size === SCENES.length
      ? "The whole bay, solved!"
      : "Scene clear!";
    els.overlayStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    els.overlayDetail.textContent =
      `${game.scene.name}: ${game.levelScore} points, best streak ×${Math.max(1, game.bestStreak)}, ` +
      `${game.mistakes} wrong click${game.mistakes === 1 ? "" : "s"}. Total score ${game.totalScore}.`;
    els.next.textContent = game.isLastLevel ? "Play again from Dawn Harbor" : "Next scene";
    els.overlay.hidden = false;
  } else {
    els.overlay.hidden = true;
  }
  render();
}

game = new Game(syncHud);

SCENES.forEach((scene, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "level-dot";
  btn.textContent = i + 1;
  btn.title = scene.name;
  btn.addEventListener("click", () => game.loadLevel(i));
  els.picker.appendChild(btn);
});

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

for (const canvas of [left, right]) {
  canvas.addEventListener("click", (event) => {
    const { x, y } = canvasPoint(canvas, event);
    crosshair.x = x;
    crosshair.y = y;
    const result = game.guess(x, y);
    if (result === "wrong") {
      canvas.classList.remove("shake");
      void canvas.offsetWidth;
      canvas.classList.add("shake");
    }
  });
}

els.hint.addEventListener("click", () => game.useHint());
els.restart.addEventListener("click", () => game.loadLevel(game.levelIndex));
els.next.addEventListener("click", () => game.nextLevel());
els.replay.addEventListener("click", () => game.loadLevel(game.levelIndex));
els.sound.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled());
  els.sound.textContent = soundEnabled() ? "Sound on" : "Sound off";
  els.sound.setAttribute("aria-pressed", String(soundEnabled()));
});

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 36 : 14;
  const moves = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    event.preventDefault();
    crosshair.visible = true;
    crosshair.x = Math.max(0, Math.min(W, crosshair.x + moves[event.key][0]));
    crosshair.y = Math.max(0, Math.min(H, crosshair.y + moves[event.key][1]));
    render();
  } else if (event.key === "Enter" && crosshair.visible) {
    game.guess(crosshair.x, crosshair.y);
  } else if (event.key.toLowerCase() === "h") {
    game.useHint();
  }
});

// Animation loop only for marker pops and hint pulses; the clock ticks
// once a second so the countdown is honest.
function frame(now) {
  const animating =
    (game.lastMark && now - game.lastMark.at < 700) ||
    game.hintTarget !== null ||
    game.floaters.length > 0;
  if (animating) render(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setInterval(() => game.tick(), 1000);

// Screenshot / demo deep links: ?level=6&found=4&time=95 opens a scene
// mid-hunt with some lies already marked, exactly as a player left it.
const params = new URLSearchParams(location.search);
if (params.has("level")) {
  game.loadLevel(Number(params.get("level")) - 1);
  const preFound = Math.min(Number(params.get("found") || 0), game.scene.diffs.length - 1);
  for (let i = 0; i < preFound; i++) game.found.add(i);
  game.streak = preFound;
  game.bestStreak = preFound;
  game.levelScore = preFound * 125;
  game.totalScore = game.levelScore;
  if (params.has("time")) game.timeLeft = Number(params.get("time"));
  game.message = preFound
    ? `Found it: ${game.scene.diffs[preFound - 1].label}.`
    : "";
  game.messageKind = "good";
  syncHud();
} else {
  syncHud();
}
