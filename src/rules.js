// Rules: the pure game state and scoring of Oddity Atlas, kept apart from drawing and input.

import { PLATES } from './plates.js';

export const MISS_PENALTY_SECONDS = 4;
export const COMBO_WINDOW_SECONDS = 6;

export function createGame() {
  return {
    screen: 'title', // title | play | paused | plateDone | timeUp | atlasDone
    plateIndex: 0,
    found: new Set(),
    foundOrder: [],
    foundAt: [],
    hintsLeft: PLATES[0].hints,
    timeLeft: PLATES[0].time,
    score: 0,
    misses: 0,
    combo: 0,
    comboTimer: 0,
    plateScores: [],
    plateTimes: [],
    hintsUsed: 0,
    elapsed: 0,
  };
}

export function startPlate(game, plateIndex) {
  const plate = PLATES[plateIndex];
  game.plateIndex = plateIndex;
  game.found = new Set();
  game.foundOrder = [];
  game.foundAt = [];
  game.hintsLeft = plate.hints;
  game.timeLeft = plate.time;
  game.combo = 0;
  game.comboTimer = 0;
  game.plateStartScore = game.score;
  game.screen = 'play';
}

export function startRun(game) {
  game.score = 0;
  game.misses = 0;
  game.hintsUsed = 0;
  game.plateScores = [];
  game.plateTimes = [];
  startPlate(game, 0);
}

export function remainingCount(game) {
  return PLATES[game.plateIndex].differences.length - game.found.size;
}

/** Find which unfound difference, if any, lies under a point in plate coordinates. */
export function differenceAt(game, x, y) {
  const diffs = PLATES[game.plateIndex].differences;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + 8 && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}

/** Register a click on the plate. Returns { kind: 'found' | 'repeat' | 'miss', index, points }. */
export function clickPlate(game, x, y) {
  const index = differenceAt(game, x, y);
  if (index < 0) {
    game.misses += 1;
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - MISS_PENALTY_SECONDS);
    return { kind: 'miss', index: -1, points: 0 };
  }
  if (game.found.has(index)) return { kind: 'repeat', index, points: 0 };
  game.found.add(index);
  game.foundOrder.push(index);
  game.foundAt[index] = game.elapsed;
  game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
  game.comboTimer = COMBO_WINDOW_SECONDS;
  const points = 100 + (game.combo - 1) * 25;
  game.score += points;
  return { kind: 'found', index, points };
}

/** Spend a hint: returns the index of an unfound difference to reveal, or -1. */
export function useHint(game) {
  if (game.hintsLeft <= 0) return -1;
  const diffs = PLATES[game.plateIndex].differences;
  const options = diffs.map((_, i) => i).filter((i) => !game.found.has(i));
  if (options.length === 0) return -1;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 50);
  return options[0];
}

/** Advance timers. Returns 'timeUp' when the plate's clock reaches zero. */
export function tick(game, dt) {
  game.elapsed += dt;
  if (game.screen !== 'play') return null;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  game.comboTimer = Math.max(0, game.comboTimer - dt);
  if (game.comboTimer === 0) game.combo = 0;
  if (game.timeLeft === 0) {
    game.screen = 'timeUp';
    return 'timeUp';
  }
  return null;
}

/** Called when the last difference of a plate is found: bank the time bonus. */
export function finishPlate(game) {
  const bonus = Math.round(game.timeLeft) * 5;
  game.score += bonus;
  game.plateScores.push(game.score - (game.plateStartScore ?? 0));
  game.plateTimes.push(PLATES[game.plateIndex].time - game.timeLeft);
  game.lastBonus = bonus;
  game.screen = game.plateIndex === PLATES.length - 1 ? 'atlasDone' : 'plateDone';
}

export function rankFor(score) {
  if (score >= 9000) return 'Grand Curator';
  if (score >= 7500) return 'Master Curator';
  if (score >= 6000) return 'Curator';
  if (score >= 4500) return 'Archivist';
  return 'Apprentice';
}
