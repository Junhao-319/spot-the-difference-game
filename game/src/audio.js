// Tiny WebAudio synth: every sound in Lantern Bay is generated live,
// no audio files. A soft two-note chime rewards a find (rising with the
// streak), a low thud punishes a wrong click, and a little arpeggio
// celebrates a cleared scene.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setSoundEnabled(on) {
  enabled = on;
}

export function soundEnabled() {
  return enabled;
}

export function playFind(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.15);
}

export function playWrong() {
  tone(140, 0, 0.25, "triangle", 0.2);
  tone(98, 0.05, 0.3, "triangle", 0.16);
}

export function playHint() {
  tone(880, 0, 0.16, "sine", 0.1);
  tone(1174, 0.1, 0.22, "sine", 0.1);
}

export function playClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, "sine", 0.16));
}

export function playTick() {
  tone(1200, 0, 0.05, "square", 0.035);
}
