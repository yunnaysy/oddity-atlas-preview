// Main: Oddity Atlas. Owns the canvas, the screens, input (mouse and keyboard), effects and the frame loop.
import { PLATES, PLATE_W, PLATE_H, paintPlate } from './plates.js';
import { circle, ellipse, label, line, roundRect, shape, verticalGradient, radialGlow } from './brush.js';
import { sparkle } from './props.js';
import * as audio from './audio.js';
import {
  createGame, startRun, startPlate, clickPlate, useHint, tick, finishPlate, remainingCount, rankFor, MISS_PENALTY_SECONDS,
} from './rules.js';

const W = 1280;
const H = 720;
const PANELS = [
  { x: 28, y: 122 },
  { x: 652, y: 122 },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const plateCache = PLATES.map(() => ({ a: null, b: null }));

function plateImage(index, side) {
  const slot = plateCache[index];
  if (!slot[side]) {
    const off = document.createElement('canvas');
    off.width = PLATE_W;
    off.height = PLATE_H;
    paintPlate(off.getContext('2d'), index, side);
    slot[side] = off;
  }
  return slot[side];
}

const game = createGame();
const view = {
  time: 0,
  reticle: { x: 300, y: 240, panel: 0, visible: false },
  effects: [], // { kind, x, y, age, life, text }
  hint: null, // { index, age }
  buttons: [], // rebuilt each frame: { id, x, y, w, h }
  hover: null,
  shake: 0,
  shakePanel: -1,
  counterPop: 0,
  hitStop: 0,
  banner: null, // { text, age }
  best: readBest(),
};

function readBest() {
  try {
    return Number(localStorage.getItem('oddity-atlas-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function writeBest(score) {
  try {
    localStorage.setItem('oddity-atlas-best', String(score));
  } catch {
    /* storage may be unavailable; the best score simply is not kept */
  }
}

function announce(text) {
  statusLine.textContent = text;
}

// ---------------------------------------------------------------- layout helpers
function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - H * scale) / 2)}px`;
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
}

function toCanvas(event) {
  const r = canvas.getBoundingClientRect();
  return { x: ((event.clientX - r.left) / r.width) * W, y: ((event.clientY - r.top) / r.height) * H };
}

function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PLATE_W && y >= p.y && y <= p.y + PLATE_H) return i;
  }
  return -1;
}

function buttonAt(x, y) {
  return view.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

// ---------------------------------------------------------------- actions
function pressButton(id) {
  audio.unlockAudio();
  audio.playClick();
  if (id === 'start' || id === 'again') startRun(game);
  else if (id === 'next') startPlate(game, game.plateIndex + 1);
  else if (id === 'retry') startPlate(game, game.plateIndex);
  else if (id === 'hint') askHint();
  else if (id === 'pause') togglePause();
  else if (id === 'resume') togglePause();
  else if (id === 'mute') audio.setMuted(!audio.isMuted());
  else if (id === 'title') game.screen = 'title';
  if (game.screen === 'atlasDone' && game.score > view.best) {
    view.best = game.score;
    writeBest(game.score);
  }
}

function askHint() {
  if (game.screen !== 'play') return;
  const index = useHint(game);
  if (index < 0) {
    view.banner = { text: 'No hints left on this plate', age: 0 };
    return;
  }
  view.hint = { index, age: 0 };
  audio.playHint();
  announce('Hint: ' + PLATES[game.plateIndex].differences[index].label);
}

function togglePause() {
  if (game.screen === 'play') game.screen = 'paused';
  else if (game.screen === 'paused') game.screen = 'play';
}

function selectAt(panel, x, y) {
  if (game.screen !== 'play') return;
  const result = clickPlate(game, x, y);
  if (result.kind === 'found') {
    for (let i = 0; i < 2; i++) view.effects.push({ kind: 'found', panel: i, x, y, age: 0, life: 0.9 });
    view.effects.push({ kind: 'points', panel, x, y, age: 0, life: 0.9, text: '+' + result.points + (game.combo > 1 ? '  x' + game.combo : '') });
    if (view.hint && view.hint.index === result.index) view.hint = null;
    audio.playFound(game.combo - 1);
    view.counterPop = 0.35;
    view.hitStop = 0.09;
    const left = remainingCount(game);
    announce(left === 0 ? 'All differences found' : left + ' differences remaining');
    if (left === 0) {
      finishPlate(game);
      if (game.screen === 'atlasDone') {
        audio.playAtlasComplete();
        if (game.score > view.best) {
          view.best = game.score;
          writeBest(game.score);
        }
      } else audio.playPlateComplete();
    }
  } else if (result.kind === 'miss') {
    view.effects.push({ kind: 'miss', panel, x, y, age: 0, life: 0.8 });
    view.effects.push({ kind: 'points', panel, x, y, age: 0, life: 1.0, text: '-' + MISS_PENALTY_SECONDS + 's' });
    view.shake = 0.35;
    view.shakePanel = panel;
    audio.playMiss();
    if (game.timeLeft === 0) {
      game.screen = 'timeUp';
      audio.playTimeUp();
    }
  }
}

// ---------------------------------------------------------------- drawing: chrome
function drawBackdrop() {
  ctx.fillStyle = verticalGradient(ctx, 0, H, [[0, '#14213a'], [1, '#0a1120']]);
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.strokeStyle = '#d9b45a';
  ctx.lineWidth = 1;
  for (let x = -H; x < W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H, H);
    ctx.stroke();
  }
  ctx.restore();
}

function button(id, x, y, w, h, text, primary = false) {
  const hovered = view.hover === id;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, h / 2, primary ? (hovered ? '#f0c869' : '#d9b45a') : hovered ? '#2a3a5c' : '#1c2944', primary ? '#6b4e16' : '#d9b45a', 1.8);
  ctx.restore();
  label(ctx, text, x + w / 2, y + h / 2 + 1, '600 18px Georgia, "Times New Roman", serif', primary ? '#1a1408' : '#f1e6c8');
  view.buttons.push({ id, x, y, w, h });
}

function drawPauseIcon(cx, cy, paused) {
  ctx.fillStyle = '#f1e6c8';
  if (paused) {
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 9);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx - 6, cy + 9);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(cx - 7, cy - 9, 5, 18);
    ctx.fillRect(cx + 2, cy - 9, 5, 18);
  }
}

function drawSoundIcon(cx, cy, muted) {
  ctx.fillStyle = '#f1e6c8';
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 4);
  ctx.lineTo(cx - 5, cy - 4);
  ctx.lineTo(cx + 1, cy - 10);
  ctx.lineTo(cx + 1, cy + 10);
  ctx.lineTo(cx - 5, cy + 4);
  ctx.lineTo(cx - 10, cy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = muted ? '#ff8a76' : '#f1e6c8';
  ctx.lineWidth = 2;
  if (muted) {
    line(ctx, cx + 5, cy - 5, cx + 13, cy + 5, '#ff8a76', 2.2);
    line(ctx, cx + 13, cy - 5, cx + 5, cy + 5, '#ff8a76', 2.2);
  } else {
    for (const r of [5, 9]) {
      ctx.beginPath();
      ctx.arc(cx + 2, cy, r, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    }
  }
}

function formatTime(seconds) {
  const s = Math.ceil(seconds);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function drawHud() {
  const plate = PLATES[game.plateIndex];
  // title block
  label(ctx, 'ODDITY ATLAS', 30, 36, '700 26px Georgia, "Times New Roman", serif', '#e9c877', 'left');
  label(ctx, "CURATOR'S EDITION", 31, 60, '600 11px Georgia, serif', '#9aa7c2', 'left');

  // plate name
  label(ctx, 'Plate ' + plate.numeral + ' of V', W / 2, 28, '600 14px Georgia, serif', '#9aa7c2');
  label(ctx, plate.name, W / 2, 52, '700 24px Georgia, "Times New Roman", serif', '#f4ecd8');

  // remaining counter, the headline number
  const left = remainingCount(game);
  const total = plate.differences.length;
  roundRect(ctx, 846, 14, 190, 62, 14, '#0f1a2e', '#d9b45a', 1.8);
  const pop = view.counterPop > 0 ? 1 + view.counterPop * 0.9 : 1;
  ctx.save();
  ctx.translate(884, 46);
  ctx.scale(pop, pop);
  label(ctx, String(left), 0, 0, '700 40px Georgia, serif', left <= 2 ? '#ffd36b' : '#ffffff');
  ctx.restore();
  label(ctx, 'REMAINING', 916, 36, '700 13px Georgia, serif', '#e9c877', 'left');
  label(ctx, 'of ' + total + ' differences', 916, 55, '600 12px Georgia, serif', '#9aa7c2', 'left');

  // timer
  const frac = game.timeLeft / plate.time;
  const urgent = frac < 0.2;
  const tone = urgent ? '#ff7a66' : frac < 0.5 ? '#f2b84b' : '#7fd6b4';
  const pulse = game.timeLeft <= 10 && game.screen === 'play' ? 1 + Math.sin(view.time * 9) * 0.08 : 1;
  roundRect(ctx, 1048, 14, 96, 62, 14, '#0f1a2e', urgent ? '#e0604f' : frac < 0.5 ? '#a8813a' : '#4a5a7c', urgent ? 2.4 : 1.8);
  ctx.save();
  ctx.translate(1096, 40);
  ctx.scale(pulse, pulse);
  label(ctx, formatTime(game.timeLeft), 0, 0, '700 26px Georgia, serif', tone);
  ctx.restore();
  // time bar
  roundRect(ctx, 1058, 58, 76, 7, 3, '#23314e', null, 0);
  roundRect(ctx, 1058, 58, Math.max(2, 76 * frac), 7, 3, tone, null, 0);

  button('pause', 1156, 22, 44, 44, '');
  drawPauseIcon(1178, 44, game.screen === 'paused');
  button('mute', 1208, 22, 44, 44, '');
  drawSoundIcon(1230, 44, audio.isMuted());

  // progress pips under the title
  const pipY = 84;
  const startX = W / 2 - ((total - 1) * 22) / 2;
  for (let i = 0; i < total; i++) {
    const filled = i < game.found.size;
    circle(ctx, startX + i * 22, pipY, 7, filled ? '#e9c877' : '#1a2740', filled ? '#7a5a1a' : '#6b7794', 1.6);
    if (filled) label(ctx, '✓', startX + i * 22, pipY + 1, '700 10px sans-serif', '#3a2a08');
  }

  // score and hints row, left
  label(ctx, 'Score  ' + game.score.toLocaleString('en-US'), 30, 90, '600 16px Georgia, serif', '#f4ecd8', 'left');
  if (game.combo > 1 && game.screen === 'play') label(ctx, 'Combo x' + game.combo, 190, 90, '700 16px Georgia, serif', '#ffd36b', 'left');

  // hint button and bottom legend
  button('hint', 1046, 640, 206, 46, 'Hint  (' + game.hintsLeft + ')   [H]', false);
  label(ctx, 'Click a difference on either plate   ·   Arrows move the reticle, Enter selects   ·   P pause   ·   M sound', 30, 664, '500 14px Georgia, serif', '#8f9bb5', 'left');
}

function drawPanels() {
  const plate = PLATES[game.plateIndex];
  PANELS.forEach((p, i) => {
    ctx.save();
    if (view.shake > 0 && (view.shakePanel === i || view.shakePanel < 0)) ctx.translate((Math.random() - 0.5) * 9 * view.shake, (Math.random() - 0.5) * 7 * view.shake);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, p.x - 8, p.y - 8, PLATE_W + 16, PLATE_H + 16, 10, '#caa75a', '#6b4e16', 2);
    ctx.restore();
    roundRect(ctx, p.x - 4, p.y - 4, PLATE_W + 8, PLATE_H + 8, 6, '#f3ead2', '#8a6a2c', 1.2);
    ctx.drawImage(plateImage(game.plateIndex, i === 0 ? 'a' : 'b'), p.x, p.y);
    ctx.restore();
    // caption plate
    roundRect(ctx, p.x + PLATE_W / 2 - 70, p.y + PLATE_H + 10, 140, 22, 4, '#caa75a', '#6b4e16', 1.2);
    label(ctx, i === 0 ? 'ORIGINAL PLATE' : 'ALTERED PLATE', p.x + PLATE_W / 2, p.y + PLATE_H + 21, '700 11px Georgia, serif', '#2a1f08');

    // found markers on both plates
    plate.differences.forEach((d, di) => {
      const order = game.foundOrder.indexOf(di);
      if (order < 0) return;
      const age = view.time - (game.foundAt[di] ?? -10);
      drawFoundMarker(p.x + d.x, p.y + d.y, d.r, order + 1, 1, age);
    });
    if (view.hint && game.screen === 'play') {
      const d = plate.differences[view.hint.index];
      drawHintMarker(p.x + d.x, p.y + d.y, d.r, view.hint.age);
    }
  });
  drawEffects();
  if (view.reticle.visible && game.screen === 'play') {
    const p = PANELS[view.reticle.panel];
    drawReticle(p.x + view.reticle.x, p.y + view.reticle.y);
    const other = PANELS[1 - view.reticle.panel];
    ctx.save();
    ctx.globalAlpha = 0.45;
    drawReticle(other.x + view.reticle.x, other.y + view.reticle.y);
    ctx.restore();
  }
  ctx.restore();
}

function drawFoundMarker(x, y, r, number, scale = 1, age = 10) {
  const radius = Math.max(17, Math.min(r * 0.72, 34)) * scale;
  const grow = age < 0.35 ? 0.4 + 0.6 * (1 - Math.pow(1 - age / 0.35, 3)) : 1;
  const rr = radius * grow;
  ctx.save();
  // a soft halo that lights the object for a moment after the find
  if (age < 1.2) {
    ctx.globalAlpha = 0.35 * (1 - age / 1.2);
    ctx.fillStyle = radialGlow(ctx, x, y, rr * 1.6, 'rgba(255, 226, 138, 0.9)', 'rgba(255, 226, 138, 0)');
    ctx.beginPath();
    ctx.arc(x, y, rr * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20, 12, 4, 0.85)';
  ctx.lineWidth = 5.6 * scale;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd977';
  ctx.lineWidth = 3.2 * scale;
  ctx.stroke();
  if (number > 0) {
    const bx = x + rr * 0.95;
    const by = y - rr * 0.95;
    circle(ctx, bx, by, 8 * scale, '#e9c877', '#3a2a08', 1.3);
    label(ctx, String(number), bx, by + 0.5, '700 ' + Math.round(10 * scale) + 'px Georgia, serif', '#2a1f08');
  }
  ctx.restore();
}

function drawHintMarker(x, y, r, age, plate) {
  const fade = age > 4.5 ? Math.max(0, 1 - (age - 4.5) / 0.8) : Math.min(1, age * 4);
  const pulse = 1 + Math.sin(age * 5) * 0.05;
  const radius = (Math.max(18, Math.min(r * 0.8, 36)) + 10) * pulse;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = radialGlow(ctx, x, y, radius * 1.5, 'rgba(255, 236, 170, 0.38)', 'rgba(255, 236, 170, 0)');
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.setLineDash([5, 5]);
  ctx.lineDashOffset = -age * 12;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(12, 10, 6, 0.75)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#fff0b8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  // small brass magnifying glass resting on the ring's edge
  const gx = x + radius * 0.75;
  const gy = y + radius * 0.75;
  line(ctx, gx + 6, gy + 6, gx + 15, gy + 15, '#3a2a08', 5);
  line(ctx, gx + 6, gy + 6, gx + 15, gy + 15, '#caa75a', 3);
  circle(ctx, gx, gy, 8, 'rgba(220, 240, 255, 0.35)', '#3a2a08', 3.5);
  circle(ctx, gx, gy, 8, null, '#e9c877', 2);
  ctx.restore();
  void plate;
}

function drawReticle(x, y) {
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(ctx, x + dx * 8, y + dy * 8, x + dx * 20, y + dy * 20, '#ffffff', 2);
  ctx.restore();
}

function drawEffects() {
  for (const e of view.effects) {
    const p = PANELS[e.panel];
    const x = p.x + e.x;
    const y = p.y + e.y;
    const t = e.age / e.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    if (e.kind === 'found') {
      ctx.beginPath();
      ctx.arc(x, y, 16 + t * 46, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff1b8';
      ctx.lineWidth = 5 * (1 - t) + 1;
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.3;
        const dist = 20 + t * 50;
        sparkle(ctx, x + Math.cos(a) * dist, y + Math.sin(a) * dist, 5 * (1 - t) + 1, '#ffe28a');
      }
    } else if (e.kind === 'miss') {
      const s = 12;
      ctx.beginPath();
      ctx.arc(x, y, 10 + t * 34, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 90, 74, 0.8)';
      ctx.lineWidth = 3 * (1 - t) + 0.5;
      ctx.stroke();
      line(ctx, x - s, y - s, x + s, y + s, '#ff5a4a', 5);
      line(ctx, x + s, y - s, x - s, y + s, '#ff5a4a', 5);
      ctx.beginPath();
      ctx.arc(x, y, 18 + t * 14, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff5a4a';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (e.kind === 'points') {
      label(ctx, e.text, x, y - 30 - t * 30, '700 22px Georgia, serif', e.text.startsWith('-') ? '#ff8a76' : '#ffe28a');
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- screens
function drawThumbnail(index, x, y, w, side = 'a') {
  const h = (w * PLATE_H) / PLATE_W;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  roundRect(ctx, x - 5, y - 5, w + 10, h + 10, 6, '#caa75a', '#6b4e16', 1.5);
  ctx.restore();
  ctx.drawImage(plateImage(index, side), x, y, w, h);
}

function rankMessage(rank) {
  return {
    'Grand Curator': 'A flawless eye for the extraordinary. The Atlas itself applauds.',
    'Master Curator': 'A keen eye for the extraordinary. The Atlas recognises a Master Curator.',
    Curator: 'Well catalogued. The vault keeps a page for you.',
    Archivist: 'A careful survey. A few secrets still wait in the margins.',
    Apprentice: 'Every curator starts somewhere. Open the Atlas again.',
  }[rank];
}

function overlay(alpha = 0.72) {
  ctx.fillStyle = `rgba(6, 10, 20, ${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

function panel(x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 40;
  roundRect(ctx, x, y, w, h, 22, '#121d33', '#d9b45a', 2);
  ctx.restore();
}

function drawTitle() {
  drawBackdrop();
  // fan of plates
  drawThumbnail(1, 90, 250, 250);
  drawThumbnail(3, 940, 250, 250);
  drawThumbnail(0, 470, 330, 340);
  label(ctx, 'ODDITY ATLAS', W / 2, 110, '700 84px Georgia, "Times New Roman", serif', '#e9c877');
  label(ctx, "C U R A T O R ' S   E D I T I O N", W / 2, 168, '600 18px Georgia, serif', '#b9c3d8');
  label(ctx, 'Five plates from the museum vault. Each hides its changes in plain sight.', W / 2, 214, 'italic 20px Georgia, serif', '#f4ecd8');
  panel(380, 560, 520, 130);
  button('start', 520, 580, 240, 56, 'Open the Atlas', true);
  label(ctx, 'Mouse: click a difference on either plate', W / 2, 654, '500 14px Georgia, serif', '#b9c3d8');
  label(ctx, 'Keyboard: arrows move the reticle, Tab switches plate, Enter selects, H hint', W / 2, 674, '500 14px Georgia, serif', '#b9c3d8');
  if (view.best > 0) label(ctx, 'Best score  ' + view.best.toLocaleString('en-US'), W / 2, 300 - 60, '600 16px Georgia, serif', '#9aa7c2');
}

function drawPlay() {
  drawBackdrop();
  view.buttons = [];
  drawHud();
  drawPanels();
  if (view.banner) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, view.banner.age - 1.2));
    roundRect(ctx, W / 2 - 170, 640, 340, 40, 20, '#0f1a2e', '#7fe0ff', 1.5);
    label(ctx, view.banner.text, W / 2, 660, '600 16px Georgia, serif', '#c9f1ff');
    ctx.restore();
  }
}

function drawPaused() {
  drawPlay();
  overlay(0.7);
  view.buttons = [];
  panel(400, 220, 480, 270);
  label(ctx, 'Paused', W / 2, 280, '700 44px Georgia, serif', '#e9c877');
  label(ctx, 'The clock is stopped.', W / 2, 322, 'italic 18px Georgia, serif', '#b9c3d8');
  button('resume', 520, 356, 240, 52, 'Resume   [P]', true);
  button('title', 520, 420, 240, 46, 'Back to title');
}

function statRow(text, value, y) {
  label(ctx, text, 470, y, '500 18px Georgia, serif', '#b9c3d8', 'left');
  label(ctx, value, 810, y, '700 18px Georgia, serif', '#f4ecd8', 'right');
}

function drawPlateDone() {
  drawPlay();
  overlay(0.7);
  view.buttons = [];
  const plate = PLATES[game.plateIndex];
  panel(380, 150, 520, 420);
  label(ctx, 'Plate ' + plate.numeral + ' restored', W / 2, 205, '700 38px Georgia, serif', '#e9c877');
  label(ctx, plate.name, W / 2, 244, 'italic 20px Georgia, serif', '#f4ecd8');
  statRow('Differences found', String(plate.differences.length), 300);
  statRow('Time bonus', '+' + (game.lastBonus ?? 0), 334);
  statRow('Plate score', (game.plateScores[game.plateScores.length - 1] ?? 0).toLocaleString('en-US'), 368);
  statRow('Total score', game.score.toLocaleString('en-US'), 402);
  const next = PLATES[game.plateIndex + 1];
  label(ctx, 'Next: Plate ' + next.numeral + ' · ' + next.name, W / 2, 452, '600 17px Georgia, serif', '#9fd3c0');
  button('next', 520, 486, 240, 56, 'Next plate   [Enter]', true);
}

function drawTimeUp() {
  drawPlay();
  overlay(0.74);
  view.buttons = [];
  panel(380, 190, 520, 330);
  label(ctx, "Time's up", W / 2, 250, '700 46px Georgia, serif', '#ff8a76');
  label(ctx, remainingCount(game) + ' differences were still hidden on this plate.', W / 2, 300, 'italic 18px Georgia, serif', '#f4ecd8');
  button('retry', 520, 350, 240, 56, 'Try this plate again', true);
  button('title', 520, 420, 240, 46, 'Back to title');
}

function drawAtlasDone() {
  drawBackdrop();
  view.buttons = [];
  label(ctx, 'The Atlas is Complete', W / 2, 80, '700 56px Georgia, serif', '#e9c877');
  label(ctx, 'Every plate has been compared and catalogued.', W / 2, 124, 'italic 20px Georgia, serif', '#f4ecd8');
  PLATES.forEach((p, i) => {
    const x = 70 + i * 232;
    drawThumbnail(i, x, 170, 210, 'b');
    p.differences.forEach((d) => drawFoundMarker(x + (d.x * 210) / PLATE_W, 170 + (d.y * 210) / PLATE_W, (d.r * 210) / PLATE_W, 0, 0.72));
    label(ctx, 'Plate ' + p.numeral, x + 105, 362, '700 15px Georgia, serif', '#e9c877');
    label(ctx, (game.plateScores[i] ?? 0).toLocaleString('en-US') + ' pts', x + 105, 384, '600 14px Georgia, serif', '#b9c3d8');
  });
  panel(340, 412, 600, 200);
  label(ctx, 'Final score', 640, 446, '600 16px Georgia, serif', '#b9c3d8');
  label(ctx, game.score.toLocaleString('en-US'), 640, 486, '700 52px Georgia, serif', '#ffffff');
  label(ctx, 'Rank: ' + rankFor(game.score) + '    ·    Misses: ' + game.misses + '    ·    Hints used: ' + game.hintsUsed, 640, 526, '600 16px Georgia, serif', '#9fd3c0');
  const totalDiffs = PLATES.reduce((n, p) => n + p.differences.length, 0);
  const accuracy = Math.round((totalDiffs / (totalDiffs + game.misses)) * 100);
  const totalTime = game.plateTimes.reduce((a, b) => a + b, 0);
  label(ctx, 'Accuracy ' + accuracy + '%    ·    Time ' + formatTime(totalTime) + '    ·    Best score ' + Math.max(view.best, game.score).toLocaleString('en-US'), 640, 552, '500 14px Georgia, serif', '#9aa7c2');
  label(ctx, rankMessage(rankFor(game.score)), 640, 580, 'italic 15px Georgia, serif', '#e9c877');
  button('again', 420, 632, 210, 54, 'Play again', true);
  button('title', 650, 632, 210, 54, 'Back to title');
}

function draw() {
  view.buttons = view.buttons && game.screen !== 'play' ? [] : view.buttons;
  switch (game.screen) {
    case 'title': view.buttons = []; drawTitle(); break;
    case 'play': drawPlay(); break;
    case 'paused': drawPaused(); break;
    case 'plateDone': drawPlateDone(); break;
    case 'timeUp': drawTimeUp(); break;
    case 'atlasDone': drawAtlasDone(); break;
  }
}

// ---------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (view.hitStop > 0) {
    view.hitStop -= dt;
    dt *= 0.15; // brief freeze-frame on a find
  }
  view.counterPop = Math.max(0, view.counterPop - dt * 1.6);
  view.time += dt;
  const result = tick(game, dt);
  if (result === 'timeUp') audio.playTimeUp();
  for (const e of view.effects) e.age += dt;
  view.effects = view.effects.filter((e) => e.age < e.life);
  if (view.hint) {
    view.hint.age += dt;
    if (view.hint.age > 5) view.hint = null;
  }
  if (view.banner) {
    view.banner.age += dt;
    if (view.banner.age > 2.2) view.banner = null;
  }
  view.shake = Math.max(0, view.shake - dt);
  draw();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input
canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toCanvas(event);
  const b = buttonAt(x, y);
  view.hover = b ? b.id : null;
  canvas.style.cursor = b ? 'pointer' : game.screen === 'play' ? 'crosshair' : 'default';
  if (game.screen === 'play' && panelAt(x, y) >= 0) {
    const i = panelAt(x, y);
    view.reticle.panel = i;
    view.reticle.x = x - PANELS[i].x;
    view.reticle.y = y - PANELS[i].y;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  audio.unlockAudio();
  const { x, y } = toCanvas(event);
  const b = buttonAt(x, y);
  if (b) {
    pressButton(b.id);
    return;
  }
  if (game.screen !== 'play') return;
  const i = panelAt(x, y);
  if (i < 0) return;
  view.reticle.visible = false;
  selectAt(i, x - PANELS[i].x, y - PANELS[i].y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const k = key.length === 1 ? key.toLowerCase() : key;
  audio.unlockAudio();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(k)) event.preventDefault();
  if (k === 'm') {
    audio.setMuted(!audio.isMuted());
    return;
  }
  if (game.screen === 'title') {
    if (k === 'Enter' || k === ' ') pressButton('start');
    return;
  }
  if (game.screen === 'plateDone') {
    if (k === 'Enter' || k === ' ') pressButton('next');
    return;
  }
  if (game.screen === 'atlasDone') {
    if (k === 'Enter' || k === ' ') pressButton('again');
    return;
  }
  if (game.screen === 'timeUp') {
    if (k === 'Enter' || k === ' ') pressButton('retry');
    else if (k === 'Escape') game.screen = 'title';
    return;
  }
  if (k === 'p' || k === 'Escape') {
    togglePause();
    return;
  }
  if (game.screen !== 'play') return;
  if (k === 'h') {
    askHint();
    return;
  }
  const r = view.reticle;
  const step = event.shiftKey ? 24 : 8;
  if (k === 'Tab') {
    r.panel = 1 - r.panel;
    r.visible = true;
  } else if (k === 'ArrowLeft') { r.x = Math.max(0, r.x - step); r.visible = true; }
  else if (k === 'ArrowRight') { r.x = Math.min(PLATE_W, r.x + step); r.visible = true; }
  else if (k === 'ArrowUp') { r.y = Math.max(0, r.y - step); r.visible = true; }
  else if (k === 'ArrowDown') { r.y = Math.min(PLATE_H, r.y + step); r.visible = true; }
  else if (k === 'Enter' || k === ' ') {
    r.visible = true;
    selectAt(r.panel, r.x, r.y);
  }
});

window.addEventListener('resize', fitCanvas);
fitCanvas();
canvas.focus();

// Debug/test hook: read-only view of the state for automated play-testing.
window.oddityAtlas = {
  state: () => ({
    screen: game.screen,
    plateIndex: game.plateIndex,
    found: [...game.found],
    remaining: remainingCount(game),
    timeLeft: game.timeLeft,
    score: game.score,
    hintsLeft: game.hintsLeft,
    differences: PLATES[game.plateIndex].differences.map((d) => ({ x: d.x, y: d.y, r: d.r })),
    panels: PANELS,
    reticle: { ...view.reticle },
    buttons: view.buttons.map((b) => ({ ...b })),
    size: { W, H },
  }),
};

requestAnimationFrame(frame);
