// Game state and rules for Lantern Bay: level flow, the countdown clock,
// streak scoring, hints, and judging clicks against each scene's lies.

import { SCENES } from "./scenes.js";
import { W, H } from "./painter.js";
import * as sfx from "./audio.js";

export const WRONG_PENALTY_SECONDS = 5;
export const HINTS_PER_LEVEL = 3;
// Clicks land a little outside the drawn difference more often than
// players expect; judge against a 20% wider ring so a near-miss on a
// real lie still counts instead of reading as a wrong click.
export const HIT_RADIUS_SCALE = 1.2;
// Every third find in a row feeds 3 seconds back into the clock.
export const FEVER_STREAK = 3;
export const FEVER_BONUS_SECONDS = 3;

export class Game {
  constructor(onChange) {
    this.onChange = onChange;
    this.levelIndex = 0;
    this.cleared = new Set();
    this.totalScore = 0;
    this.loadLevel(0);
  }

  get scene() {
    return SCENES[this.levelIndex];
  }

  get remaining() {
    return this.scene.diffs.length - this.found.size;
  }

  loadLevel(index) {
    this.levelIndex = Math.max(0, Math.min(index, SCENES.length - 1));
    this.found = new Set();
    this.hintsLeft = HINTS_PER_LEVEL;
    this.timeLeft = this.scene.time;
    this.streak = 0;
    this.bestStreak = 0;
    this.mistakes = 0;
    this.levelScore = 0;
    this.playing = true;
    this.hintTarget = null;
    this.floaters = [];
    this.lastMark = null;
    this.message = "";
    this.messageKind = "";
    this.emit();
  }

  emit() {
    this.onChange(this);
  }

  // One second of clock. Returns true when the level just timed out.
  tick() {
    if (!this.playing) return false;
    this.timeLeft -= 1;
    if (this.timeLeft <= 10 && this.timeLeft > 0) sfx.playTick();
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.playing = false;
      this.message = "Time's up — the remaining lies stay hidden. Try again?";
      this.messageKind = "bad";
      this.emit();
      return true;
    }
    this.emit();
    return false;
  }

  // Judge a click at canvas coordinates (x, y) in the 560x420 space.
  // Returns "found", "already", "wrong" or "idle".
  guess(x, y) {
    if (!this.playing) return "idle";
    let best = -1;
    let bestDist = Infinity;
    this.scene.diffs.forEach((diff, i) => {
      const dist = Math.hypot(x - diff.x, y - diff.y);
      if (dist <= diff.r * HIT_RADIUS_SCALE && dist < bestDist) {
        best = i;
        bestDist = dist;
      }
    });
    if (best === -1) {
      this.mistakes += 1;
      this.streak = 0;
      this.timeLeft = Math.max(0, this.timeLeft - WRONG_PENALTY_SECONDS);
      this.message = `Not there — minus ${WRONG_PENALTY_SECONDS} seconds.`;
      this.messageKind = "bad";
      this.lastMark = { x, y, kind: "wrong", at: performance.now() };
      this.floaters.push({ x, y, text: `-${WRONG_PENALTY_SECONDS}s`, kind: "bad", at: performance.now() });
      sfx.playWrong();
      if (this.timeLeft === 0) {
        this.playing = false;
        this.message = "That penalty ran the clock out. The bay wins this round.";
      }
      this.emit();
      return "wrong";
    }
    if (this.found.has(best)) {
      this.message = "Already found that one — keep hunting.";
      this.messageKind = "";
      this.emit();
      return "already";
    }
    this.found.add(best);
    if (this.hintTarget === best) this.hintTarget = null;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const points = 100 + (this.streak - 1) * 25;
    this.levelScore += points;
    this.totalScore += points;
    this.lastMark = { x: this.scene.diffs[best].x, y: this.scene.diffs[best].y, kind: "found", at: performance.now() };
    this.message = `Found it: ${this.scene.diffs[best].label}. +${points}`;
    if (this.streak % FEVER_STREAK === 0) {
      this.timeLeft += FEVER_BONUS_SECONDS;
      this.floaters.push({
        x: this.scene.diffs[best].x,
        y: this.scene.diffs[best].y,
        text: `+${FEVER_BONUS_SECONDS}s FEVER`,
        kind: "good",
        at: performance.now(),
      });
      this.message += ` Fever streak — +${FEVER_BONUS_SECONDS} seconds!`;
    }
    this.messageKind = "good";
    sfx.playFind(this.streak);
    if (this.remaining === 0) this.finishLevel();
    this.emit();
    return "found";
  }

  finishLevel() {
    this.playing = false;
    const timeBonus = this.timeLeft * 5;
    this.levelScore += timeBonus;
    this.totalScore += timeBonus;
    this.cleared.add(this.levelIndex);
    this.message = `Scene clear! Time bonus +${timeBonus}.`;
    this.messageKind = "good";
    sfx.playClear();
  }

  stars() {
    if (this.remaining > 0) return 0;
    if (this.mistakes === 0 && this.hintsLeft === HINTS_PER_LEVEL) return 3;
    if (this.mistakes <= 3) return 2;
    return 1;
  }

  // Spend a hint: keep a breathing dashed ring on one unfound
  // difference until the player actually finds it.
  useHint() {
    if (!this.playing || this.hintsLeft <= 0) return null;
    const unfound = this.scene.diffs
      .map((diff, i) => i)
      .filter((i) => !this.found.has(i));
    if (!unfound.length) return null;
    const pick = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintsLeft -= 1;
    this.streak = 0;
    this.hintTarget = pick;
    this.message = "A lantern ring marks one of the lies until you find it…";
    this.messageKind = "";
    sfx.playHint();
    this.emit();
    return this.scene.diffs[pick];
  }

  get isLastLevel() {
    return this.levelIndex >= SCENES.length - 1;
  }

  nextLevel() {
    this.loadLevel(this.isLastLevel ? 0 : this.levelIndex + 1);
  }
}

export { W, H, SCENES };
