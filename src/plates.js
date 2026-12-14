// Plates: the five illustrated scenes of the Oddity Atlas. Each plate paints the same picture twice,
// once as the original (side 'a') and once as the altered copy (side 'b'); every difference is one
// branch on the side, and its click area is listed beside it.
import { INK, circle, curve, ellipse, line, polygon, rect, roundRect, scatter, shape, verticalGradient, vignette, radialGlow } from './brush.js';
import { bird, cat, cloud, crescentMoon, fern, fish, jellyfish, moth, pottedPlant, roundLantern, seashell, sparkle, starShape, starfish } from './props.js';
import { makeRandom } from './random.js';

export const PLATE_W = 600;
export const PLATE_H = 480;

const changed = (side) => side === 'b';

// ---------------------------------------------------------------- Plate I: Harbour of Paper Lanterns
function paintHarbour(ctx, side) {
  const b = changed(side);
  const rnd = makeRandom(11);
  ctx.fillStyle = verticalGradient(ctx, 0, 300, [[0, '#141d3f'], [0.6, '#2d3a6b'], [1, '#6b5a86']]);
  ctx.fillRect(0, 0, PLATE_W, 300);
  scatter(ctx, rnd, 70, { x: 0, y: 0, w: PLATE_W, h: 230 }, [0.6, 1.6], '#fff6d8', 0.85);
  crescentMoon(ctx, 505, 62, 30, '#f7e7b0');
  cloud(ctx, 120, 70, 1.1, 'rgba(190,190,225,0.35)');
  cloud(ctx, 330, 40, 0.8, 'rgba(190,190,225,0.28)');
  bird(ctx, 210, 105, 1);
  bird(ctx, 240, 92, 0.8);
  if (!b) bird(ctx, 262, 116, 0.7);

  // distant hills and lighthouse
  shape(ctx, (c) => { c.moveTo(0, 250); c.quadraticCurveTo(90, 190, 200, 240); c.quadraticCurveTo(300, 200, 420, 245); c.lineTo(420, 300); c.lineTo(0, 300); }, '#1d2749', null, 0);
  polygon(ctx, [[520, 250], [530, 150], [552, 150], [562, 250]], '#e9e2d0', INK, 1.8);
  for (let y = 170; y < 245; y += 24) rect(ctx, 523 + (y - 170) * 0.03, y, 36, 10, '#c4453a', null, 0);
  rect(ctx, 526, 138, 30, 13, '#2b2b3a', INK, 1.6);
  polygon(ctx, [[524, 138], [541, 124], [558, 138]], '#c4453a', INK, 1.6);
  ctx.fillStyle = radialGlow(ctx, 541, 144, 70, 'rgba(255,230,140,0.55)', 'rgba(255,230,140,0)');
  ctx.fillRect(470, 80, 140, 130);
  polygon(ctx, [[541, 140], [600, 112], [600, 166]], 'rgba(255,236,160,0.28)', null, 0);
  polygon(ctx, [[520, 250], [562, 250], [575, 262], [508, 262]], '#3a3450', INK, 1.6);

  // sea
  ctx.fillStyle = verticalGradient(ctx, 262, 480, [[0, '#1f4f74'], [1, '#0e2a45']]);
  ctx.fillRect(0, 262, PLATE_W, 218);
  ctx.save();
  ctx.strokeStyle = 'rgba(180,220,240,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 580;
    const y = 275 + rnd() * 190;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 3, x + 20, y);
    ctx.stroke();
  }
  ctx.restore();
  // lantern reflections
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (const [x, c] of [[150, '#f2b24a'], [300, '#e8614f'], [440, '#f2b24a']]) rect(ctx, x - 5, 372, 10, 70, c, null, 0);
  ctx.restore();

  // string of lanterns across the sky
  curve(ctx, [[0, 120], [150, 150], [300, 128], [450, 152], [600, 118]], '#2a2233', 2);
  roundLantern(ctx, 75, 162, 0.9, '#e8614f');
  roundLantern(ctx, 150, 176, 1.0, b ? '#5aa9e6' : '#f2b24a');
  roundLantern(ctx, 225, 170, 0.9, '#e8614f');
  roundLantern(ctx, 300, 156, 1.05, '#f6d36b');
  roundLantern(ctx, 375, 168, 0.9, '#e8614f');
  roundLantern(ctx, 450, 178, 1.0, '#f2b24a');
  roundLantern(ctx, 525, 160, 0.9, '#e8614f');

  // sailboat
  ctx.save();
  ctx.translate(b ? 470 : 420, 318);
  polygon(ctx, [[-48, 0], [48, 0], [34, 18], [-34, 18]], '#7a4a2c', INK, 1.8);
  line(ctx, 0, 0, 0, -78, INK, 2.2);
  polygon(ctx, [[3, -74], [3, -6], [40, -6]], '#f4ead2', INK, 1.8);
  polygon(ctx, [[-3, -66], [-3, -6], [-34, -6]], b ? '#d95d4e' : '#f4ead2', INK, 1.8);
  polygon(ctx, [[0, -78], [16, -72], [0, -66]], '#e0b23c', INK, 1.2);
  ctx.restore();

  // wooden pier
  polygon(ctx, [[0, 372], [330, 372], [360, 480], [0, 480]], '#6d4a33', INK, 2);
  ctx.strokeStyle = 'rgba(30,18,12,0.45)';
  ctx.lineWidth = 1.5;
  for (let y = 388; y < 480; y += 18) line(ctx, 0, y, 334 + (y - 372) * 0.27, y, 'rgba(30,18,12,0.4)', 1.5);
  for (const [x, y] of [[318, 372], [336, 420], [352, 470]]) rect(ctx, x, y - 22, 12, 30, '#4d3424', INK, 1.6);

  // stall
  rect(ctx, 20, 300, 150, 110, '#8a5a3a', INK, 2);
  for (let i = 0; i < 6; i++) {
    polygon(ctx, [[16 + i * 26, 276], [42 + i * 26, 276], [42 + i * 26, 304], [16 + i * 26, 304]], i % 2 ? '#f3e6c8' : '#c4453a', INK, 1.4);
  }
  polygon(ctx, [[10, 276], [176, 276], [166, 262], [20, 262]], '#5b3a26', INK, 1.6);
  rect(ctx, 34, 322, 122, 46, '#2a1d18', INK, 1.6);
  for (const [x, c] of [[50, '#e8614f'], [78, '#f2b24a'], [106, '#f6d36b'], [134, '#e8614f']]) {
    line(ctx, x, 322, x, 330, '#d8c79a', 1.2);
    ellipse(ctx, x, 342, 9, 11, c, INK, 1.3);
  }
  roundRect(ctx, 30, 372, 130, 10, 3, '#5b3a26', INK, 1.6);

  // cat on the pier
  cat(ctx, 226, 404, 1.0, b ? '#d98b3a' : '#2c2a36');

  // barrel and rope
  roundRect(ctx, 262, 420, 40, 50, 8, '#8a5e3b', INK, 1.8);
  line(ctx, 262, 434, 302, 434, '#3a2a1a', 2.5);
  line(ctx, 262, 456, 302, 456, '#3a2a1a', 2.5);
  if (!b) {
    curve(ctx, [[300, 470], [280, 452], [300, 440], [318, 456], [300, 470]], '#d9c28f', 3);
    curve(ctx, [[300, 466], [288, 456], [300, 448], [312, 458], [300, 466]], '#d9c28f', 2);
  }

  // buoy floating by the pier
  ellipse(ctx, 392, 432, 14, 18, b ? '#f2c14e' : '#d9483b', INK, 1.8);
  rect(ctx, 380, 428, 24, 7, '#f4ead2', null, 0);
  line(ctx, 392, 414, 392, 402, INK, 2);
  circle(ctx, 392, 400, 3, '#f4ead2', INK, 1.2);
}

// ---------------------------------------------------------------- Plate II: The Cartographer's Study
function paintStudy(ctx, side) {
  const b = changed(side);
  const rnd = makeRandom(23);
  ctx.fillStyle = '#2f4a45';
  ctx.fillRect(0, 0, PLATE_W, 330);
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let x = 12; x < PLATE_W; x += 36) {
    for (let y = 10; y < 320; y += 40) sparkle(ctx, x + ((y / 40) % 2) * 18, y, 5, '#d8c48a');
  }
  ctx.restore();
  rect(ctx, 0, 326, PLATE_W, 10, '#4a3122', INK, 1.5);
  ctx.fillStyle = verticalGradient(ctx, 336, 480, [[0, '#7a5236'], [1, '#4e3222']]);
  ctx.fillRect(0, 336, PLATE_W, 144);
  for (let i = 0; i < 40; i++) line(ctx, rnd() * 600, 340 + rnd() * 136, rnd() * 600, 340 + rnd() * 136, 'rgba(30,16,8,0.18)', 1);

  // window with night sky
  roundRect(ctx, 36, 30, 150, 180, 70, '#15203f', INK, 3);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(36, 30, 150, 180, 70);
  ctx.clip();
  scatter(ctx, makeRandom(5), 22, { x: 36, y: 30, w: 150, h: 180 }, [0.7, 1.5], '#fff4cc', 0.9);
  crescentMoon(ctx, b ? 78 : 140, 78, 20, '#f7e7b0');
  ctx.restore();
  line(ctx, 111, 34, 111, 208, '#6b4a30', 4);
  line(ctx, 38, 122, 184, 122, '#6b4a30', 4);
  rect(ctx, 28, 206, 166, 10, '#6b4a30', INK, 1.6);

  // wall map
  rect(ctx, 226, 34, 220, 150, '#e6d3a3', '#5a3b24', 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(226, 34, 220, 150);
  ctx.clip();
  ctx.strokeStyle = 'rgba(90,60,36,0.25)';
  ctx.lineWidth = 1;
  for (let x = 246; x < 446; x += 24) line(ctx, x, 34, x, 184, 'rgba(90,60,36,0.22)', 1);
  for (let y = 54; y < 184; y += 24) line(ctx, 226, y, 446, y, 'rgba(90,60,36,0.22)', 1);
  shape(ctx, (c) => { c.moveTo(250, 90); c.quadraticCurveTo(280, 56, 320, 76); c.quadraticCurveTo(350, 92, 330, 120); c.quadraticCurveTo(300, 150, 270, 130); c.closePath(); }, '#9fb47a', '#5a6b44', 1.5);
  shape(ctx, (c) => { c.moveTo(360, 70); c.quadraticCurveTo(410, 60, 424, 96); c.quadraticCurveTo(420, 140, 384, 150); c.quadraticCurveTo(356, 130, 360, 70); }, '#c9a56a', '#7a5a34', 1.5);
  curve(ctx, [[262, 160], [300, 150], [340, 166], [380, 158], [420, 170]], '#3d6f8f', 1.5);
  ctx.restore();
  if (!b) {
    circle(ctx, 336, 176, 20, '#f1e3bb', '#5a3b24', 1.5);
    starShape(ctx, 336, 176, 15, 5, 4, '#b5453a', INK, 1);
  } else {
    circle(ctx, 404, 160, 20, '#f1e3bb', '#5a3b24', 1.5);
    starShape(ctx, 404, 160, 15, 5, 4, '#b5453a', INK, 1);
  }

  // bookshelf
  rect(ctx, 470, 30, 116, 296, '#5a3b24', INK, 2.5);
  rect(ctx, 478, 38, 100, 280, '#3b2618', null, 0);
  const bookColors = ['#a8443a', '#d1a13f', '#3f6f8f', '#6f8f4a', '#8a5a9a', '#c46a3a'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const base = 104 + shelf * 70;
    let x = 482;
    for (let i = 0; i < 7; i++) {
      const w = 10 + ((i + shelf) % 3) * 3;
      const h = 44 + ((i * 7 + shelf * 3) % 14);
      const lean = b && shelf === 2 && i === 6;
      ctx.save();
      if (lean) { ctx.translate(x, base); ctx.rotate(0.22); ctx.translate(-x, -base); }
      rect(ctx, x, base - h, w, h, bookColors[(i + shelf) % bookColors.length], INK, 1.3);
      line(ctx, x + 2, base - h + 8, x + w - 2, base - h + 8, 'rgba(255,240,200,0.6)', 1.2);
      ctx.restore();
      x += w + 2;
    }
    rect(ctx, 474, base, 108, 8, '#6e4a2e', INK, 1.5);
  }

  // desk surface items
  // globe
  line(ctx, 250, 392, 250, 362, '#b08a3c', 4);
  shape(ctx, (c) => { c.moveTo(222, 394); c.lineTo(278, 394); c.lineTo(270, 384); c.lineTo(230, 384); c.closePath(); }, '#8a6a2c', INK, 1.6);
  circle(ctx, 250, 330, 34, b ? '#c98a4b' : '#3f86a8', INK, 2);
  ctx.save();
  ctx.beginPath();
  ctx.arc(250, 330, 34, 0, Math.PI * 2);
  ctx.clip();
  shape(ctx, (c) => { c.moveTo(228, 312); c.quadraticCurveTo(246, 302, 256, 318); c.quadraticCurveTo(250, 336, 232, 332); c.closePath(); }, '#8fb36a', null, 0);
  shape(ctx, (c) => { c.moveTo(262, 336); c.quadraticCurveTo(280, 330, 282, 350); c.quadraticCurveTo(268, 360, 258, 350); c.closePath(); }, '#8fb36a', null, 0);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(250, 330, 40, 36, -0.3, Math.PI * 0.8, Math.PI * 1.9);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.stroke();

  // open atlas
  polygon(ctx, [[318, 372], [410, 366], [502, 372], [506, 420], [410, 414], [314, 420]], '#f2e6c4', INK, 1.8);
  line(ctx, 410, 366, 410, 414, '#8a6a44', 1.5);
  for (let i = 0; i < 4; i++) {
    line(ctx, 330, 382 + i * 8, 396, 380 + i * 8, 'rgba(60,50,40,0.45)', 1.2);
    line(ctx, 424, 380 + i * 8, 490, 382 + i * 8, 'rgba(60,50,40,0.45)', 1.2);
  }
  curve(ctx, [[334, 404], [360, 392], [392, 402]], '#3d6f8f', 1.5);

  // candle
  ellipse(ctx, 540, 392, 22, 6, '#b08a3c', INK, 1.5);
  rect(ctx, 530, 338, 20, 52, '#f1e6c8', INK, 1.6);
  line(ctx, 540, 338, 540, 330, INK, 1.4);
  ctx.fillStyle = radialGlow(ctx, 540, 318, 46, 'rgba(255,210,110,0.55)', 'rgba(255,210,110,0)');
  ctx.fillRect(490, 270, 100, 100);
  shape(ctx, (c) => { c.moveTo(540, 304); c.quadraticCurveTo(549, 318, 540, 330); c.quadraticCurveTo(531, 318, 540, 304); }, '#ffc44d', '#e07a2a', 1.2);

  // inkwell and quill
  roundRect(ctx, 64, 382, 30, 24, 5, '#1f2a44', INK, 1.6);
  ellipse(ctx, 79, 382, 11, 4, '#0c1224', INK, 1.2);
  if (!b) {
    shape(ctx, (c) => { c.moveTo(80, 382); c.quadraticCurveTo(96, 330, 126, 300); c.quadraticCurveTo(112, 340, 84, 384); c.closePath(); }, '#f4f0e6', INK, 1.4);
    line(ctx, 82, 380, 120, 308, '#b8b0a0', 1);
  }

  // mug
  roundRect(ctx, 150, 372, 34, 34, 5, b ? '#4f8f6a' : '#c4513f', INK, 1.8);
  ctx.beginPath();
  ctx.arc(188, 389, 9, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  curve(ctx, [[160, 364], [156, 356], [162, 348]], 'rgba(255,255,255,0.55)', 1.6);
  curve(ctx, [[172, 364], [176, 356], [170, 348]], 'rgba(255,255,255,0.55)', 1.6);

  // rolled scroll
  roundRect(ctx, 318, 436, 120, 22, 10, '#e8d6a8', INK, 1.6);
  ellipse(ctx, 322, 447, 6, 11, '#cdb684', INK, 1.4);
  ellipse(ctx, 434, 447, 6, 11, '#cdb684', INK, 1.4);
  if (!b) rect(ctx, 366, 434, 14, 22, '#a8443a', INK, 1.2);
}

// ---------------------------------------------------------------- Plate III: Greenhouse at Midnight
function paintGreenhouse(ctx, side) {
  const b = changed(side);
  ctx.fillStyle = verticalGradient(ctx, 0, 360, [[0, '#0f1f3a'], [1, '#24405a']]);
  ctx.fillRect(0, 0, PLATE_W, 360);
  scatter(ctx, makeRandom(9), 50, { x: 0, y: 0, w: PLATE_W, h: 250 }, [0.6, 1.5], '#fdf6d8', 0.8);
  circle(ctx, 300, 96, 42, '#f3ecc8', null, 0);
  circle(ctx, 286, 86, 7, 'rgba(180,180,160,0.35)', null, 0);
  circle(ctx, 314, 110, 5, 'rgba(180,180,160,0.35)', null, 0);

  // glass panes and iron frame
  ctx.save();
  ctx.strokeStyle = 'rgba(200,230,240,0.18)';
  ctx.lineWidth = 10;
  for (let i = -4; i < 10; i++) line(ctx, i * 80, 360, i * 80 + 160, 0, 'rgba(200,230,240,0.10)', 14);
  ctx.restore();
  ctx.strokeStyle = '#1a2a2e';
  ctx.lineWidth = 4;
  for (let x = 0; x <= PLATE_W; x += 75) line(ctx, x, 0, x, 370, '#1d2d30', 4);
  line(ctx, 0, 120, PLATE_W, 120, '#1d2d30', 3);
  shape(ctx, (c) => { c.moveTo(0, 60); c.lineTo(300, 0); c.lineTo(600, 60); }, null, '#1d2d30', 5);

  // floor tiles
  ctx.fillStyle = '#6d5a4a';
  ctx.fillRect(0, 370, PLATE_W, 110);
  ctx.strokeStyle = 'rgba(30,20,14,0.35)';
  for (let x = 0; x < PLATE_W; x += 50) line(ctx, x, 370, x - 30, 480, 'rgba(30,20,14,0.35)', 1.4);
  line(ctx, 0, 420, PLATE_W, 420, 'rgba(30,20,14,0.35)', 1.4);

  // bench
  rect(ctx, 20, 330, 560, 14, '#7b5536', INK, 2);
  rect(ctx, 40, 344, 12, 70, '#5e3f27', INK, 1.6);
  rect(ctx, 548, 344, 12, 70, '#5e3f27', INK, 1.6);

  // hanging plants
  for (const x of [110, 470]) {
    line(ctx, x, 0, x, 40, '#3a2a1a', 1.5);
    polygon(ctx, [[x - 18, 40], [x + 18, 40], [x + 13, 64], [x - 13, 64]], b && x === 470 ? '#4f7fa8' : '#b06a3c', INK, 1.6);
    for (const dx of [-12, -4, 5, 13]) curve(ctx, [[x + dx, 62], [x + dx * 1.4, 90], [x + dx * 1.2, 118]], '#4f8a4a', 3);
  }

  // big monstera left
  pottedPlant(ctx, 70, 330, 1.25, '#b5653d', '#2f7a45', true);
  fern(ctx, 160, 332, 1.0, '#3f8f55');

  // cactus with flower
  roundRect(ctx, 214, 300, 44, 32, 6, '#c9794a', INK, 1.8);
  roundRect(ctx, 228, 236, 16, 66, 8, '#4c8f4f', INK, 1.6);
  roundRect(ctx, 214, 256, 16, 12, 6, '#4c8f4f', INK, 1.4);
  roundRect(ctx, 214, 244, 10, 24, 5, '#4c8f4f', INK, 1.4);
  if (!b) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(ctx, 236 + Math.cos(a) * 7, 232 + Math.sin(a) * 7, 5, 3, '#f06c9b', INK, 1, a);
    }
    circle(ctx, 236, 232, 3.5, '#ffd86b', INK, 1);
  }

  // moonflower in glass dome
  ellipse(ctx, 340, 330, 48, 8, '#5a4332', INK, 1.5);
  pottedPlant(ctx, 340, 326, 0.9, '#7c5aa6', '#3a7d52');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i * Math.PI) / 6;
    ellipse(ctx, 340 + Math.cos(a) * 12, 262 + Math.sin(a) * 12, 9, 4.5, b ? '#f2a7c3' : '#f7f3ff', INK, 1.1, a);
  }
  circle(ctx, 340, 262, 5, '#ffe28a', INK, 1);
  ctx.save();
  ctx.globalAlpha = 0.22;
  shape(ctx, (c) => { c.moveTo(294, 330); c.lineTo(294, 270); c.arc(340, 270, 46, Math.PI, 0); c.lineTo(386, 330); c.closePath(); }, '#d8f1ff', '#e8f7ff', 2);
  ctx.restore();
  curve(ctx, [[306, 300], [310, 270], [326, 250]], 'rgba(255,255,255,0.55)', 2.5);

  // watering can
  shape(ctx, (c) => { c.moveTo(420, 300); c.lineTo(470, 300); c.lineTo(466, 330); c.lineTo(424, 330); c.closePath(); }, b ? '#c8573f' : '#4f8fa8', INK, 1.8);
  polygon(ctx, [[420, 306], [392, 286], [388, 292], [420, 316]], b ? '#c8573f' : '#4f8fa8', INK, 1.5);
  ctx.beginPath();
  ctx.arc(446, 298, 16, Math.PI, 0);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // tall plant right
  fern(ctx, 520, 332, 1.15, '#357a4a', true);
  pottedPlant(ctx, 560, 330, 0.9, '#c9794a', '#5a9a4a');

  // moths fluttering
  moth(ctx, 200, 150, 1.1, '#e8c878', 0.2);
  moth(ctx, 410, 170, 1.0, b ? '#8fd3e8' : '#e8a0c0', -0.3);
  moth(ctx, 250, 210, 0.8, '#f0e0a0', 0.5);

  // cat sleeping under the bench
  ctx.save();
  ctx.translate(300, 440);
  ellipse(ctx, 0, 0, 40, 20, '#e6e0d2', INK, 1.8);
  circle(ctx, -28, -6, 15, '#e6e0d2', INK, 1.8);
  polygon(ctx, [[-40, -14], [-40, -28], [-30, -19]], '#e6e0d2', INK, 1.5);
  polygon(ctx, [[-22, -20], [-14, -28], [-14, -14]], '#e6e0d2', INK, 1.5);
  curve(ctx, [[-35, -6], [-32, -3], [-29, -6]], INK, 1.4);
  curve(ctx, [[-27, -6], [-24, -3], [-21, -6]], INK, 1.4);
  if (!b) curve(ctx, [[36, -6], [56, -16], [50, -34]], '#e6e0d2', 7);
  else curve(ctx, [[36, 4], [50, 14], [30, 18]], '#e6e0d2', 7);
  ctx.restore();
}

// ---------------------------------------------------------------- Plate IV: The Clockwork Menagerie
function paintMenagerie(ctx, side) {
  const b = changed(side);
  ctx.fillStyle = verticalGradient(ctx, 0, 370, [[0, '#3a2230'], [1, '#5a3440']]);
  ctx.fillRect(0, 0, PLATE_W, 370);
  // striped wallpaper
  ctx.save();
  ctx.globalAlpha = 0.12;
  for (let x = 0; x < PLATE_W; x += 30) rect(ctx, x, 0, 12, 370, '#f0c98a', null, 0);
  ctx.restore();
  rect(ctx, 0, 366, PLATE_W, 12, '#3a2418', INK, 1.5);
  ctx.fillStyle = verticalGradient(ctx, 378, 480, [[0, '#5b3a26'], [1, '#3a241a']]);
  ctx.fillRect(0, 378, PLATE_W, 102);
  for (let x = 0; x < PLATE_W; x += 60) line(ctx, x, 378, x, 480, 'rgba(20,10,6,0.35)', 1.4);

  // big gear on the wall
  ctx.save();
  ctx.translate(300, 150);
  ctx.rotate(b ? 0.2 : 0);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    rect(ctx, -10, -92, 20, 22, '#b08a3c', INK, 1.6);
    ctx.restore();
  }
  circle(ctx, 0, 0, 76, '#c9a24a', INK, 2.2);
  circle(ctx, 0, 0, 56, '#8a6a2c', INK, 1.8);
  circle(ctx, 0, 0, 18, '#5a4420', INK, 1.6);
  circle(ctx, 0, -66, 6, '#b5453a', INK, 1.4);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    line(ctx, 0, -18, 0, -56, INK, 3);
    ctx.restore();
  }
  ctx.restore();

  // shelf
  rect(ctx, 30, 300, 540, 14, '#7a5032', INK, 2);

  // toy owl, left
  ctx.save();
  ctx.translate(90, 300);
  ellipse(ctx, 0, -40, 32, 40, '#b5793c', INK, 2);
  circle(ctx, -13, -52, 12, '#f1dfb0', INK, 1.6);
  circle(ctx, 13, -52, 12, '#f1dfb0', INK, 1.6);
  circle(ctx, -13, -52, 5, '#2a6f8f', INK, 1.2);
  circle(ctx, 13, -52, 5, '#2a6f8f', INK, 1.2);
  polygon(ctx, [[-5, -44], [5, -44], [0, -36]], '#e0a030', INK, 1.2);
  polygon(ctx, [[-30, -72], [-22, -90], [-14, -76]], '#b5793c', INK, 1.5);
  polygon(ctx, [[30, -72], [22, -90], [14, -76]], '#b5793c', INK, 1.5);
  for (let i = 0; i < 3; i++) curve(ctx, [[-16 + i * 4, -26], [-8 + i * 8, -20], [0 + i * 4, -26]], '#7a4c22', 1.4);
  circle(ctx, 0, -8, 5, '#c9a24a', INK, 1.2);
  ctx.restore();

  // clockwork bird in a cage? bird on a perch
  line(ctx, 190, 300, 190, 262, '#3a2a1a', 3);
  line(ctx, 170, 262, 212, 262, '#3a2a1a', 3);
  ctx.save();
  ctx.translate(190, 240);
  ellipse(ctx, 0, 0, 22, 16, b ? '#4f9a6a' : '#3f78b5', INK, 1.8);
  circle(ctx, 16, -12, 11, b ? '#4f9a6a' : '#3f78b5', INK, 1.8);
  polygon(ctx, [[26, -13], [36, -10], [26, -7]], '#e0a030', INK, 1.2);
  circle(ctx, 18, -14, 2.4, '#fff', INK, 1);
  polygon(ctx, [[-20, -2], [-38, -10], [-34, 6]], '#d9a441', INK, 1.4);
  ellipse(ctx, -2, 2, 11, 7, '#d9a441', INK, 1.2, 0.2);
  circle(ctx, -4, 2, 3, '#8a6a2c', INK, 1);
  line(ctx, -4, 14, -6, 22, INK, 1.6);
  line(ctx, 4, 14, 6, 22, INK, 1.6);
  ctx.restore();

  // elephant automaton
  ctx.save();
  ctx.translate(410, 300);
  ellipse(ctx, 0, -36, 44, 32, '#8d95a6', INK, 2);
  circle(ctx, 38, -52, 22, '#8d95a6', INK, 2);
  ellipse(ctx, 30, -52, 14, 18, '#a7afbf', INK, 1.5);
  if (b) curve(ctx, [[52, -40], [66, -34], [62, -18]], '#8d95a6', 8);
  else curve(ctx, [[52, -40], [70, -36], [76, -56], [70, -66]], '#8d95a6', 8);
  circle(ctx, 44, -56, 2.6, INK, null, 0);
  rect(ctx, -30, -12, 12, 14, '#7b8394', INK, 1.5);
  rect(ctx, 14, -12, 12, 14, '#7b8394', INK, 1.5);
  polygon(ctx, [[-20, -62], [20, -66], [22, -50], [-22, -48]], '#b5453a', INK, 1.5);
  circle(ctx, -6, -34, 7, '#c9a24a', INK, 1.4);
  circle(ctx, -6, -34, 2.5, '#5a4420', null, 0);
  ctx.restore();

  // hanging pendulum clock
  roundRect(ctx, 496, 40, 80, 150, 8, '#6b4428', INK, 2.2);
  circle(ctx, 536, 82, 28, '#f1e6c8', INK, 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(ctx, 536 + Math.cos(a) * 22, 82 + Math.sin(a) * 22, 536 + Math.cos(a) * 25, 82 + Math.sin(a) * 25, INK, 1.4);
  }
  line(ctx, 536, 82, 536, 64, INK, 2.2);
  line(ctx, 536, 82, 550, 88, INK, 2.2);
  const swing = b ? 0.45 : -0.25;
  line(ctx, 536, 112, 536 + Math.sin(swing) * 60, 112 + Math.cos(swing) * 60, '#c9a24a', 2.5);
  circle(ctx, 536 + Math.sin(swing) * 60, 112 + Math.cos(swing) * 60, 9, '#e0b84a', INK, 1.6);

  // floor: drum, ball, key
  ctx.save();
  ctx.translate(120, 430);
  rect(ctx, -34, -26, 68, 44, b ? '#3f6f9f' : '#c4513f', INK, 1.8);
  ellipse(ctx, 0, -26, 34, 10, '#f1e6c8', INK, 1.6);
  for (let x = -30; x <= 30; x += 12) line(ctx, x, -20, x + 6, 14, '#f1e6c8', 1.4);
  ctx.restore();
  circle(ctx, 250, 440, 24, b ? '#d9a441' : '#4f8f6a', INK, 1.8);
  curve(ctx, [[230, 432], [250, 444], [272, 432]], 'rgba(255,255,255,0.5)', 2);
  // wind-up key
  ctx.save();
  ctx.translate(500, 440);
  ctx.rotate(-0.3);
  circle(ctx, -16, 0, 9, null, '#c9a24a', 4);
  circle(ctx, 16, 0, 9, null, '#c9a24a', 4);
  line(ctx, -8, 0, 8, 0, '#c9a24a', 4);
  rect(ctx, 22, -4, 16, 8, '#c9a24a', INK, 1.2);
  ctx.restore();
  if (!b) moth(ctx, 340, 120, 0.9, '#f0d38a', 0.3);
}

// ---------------------------------------------------------------- Plate V: The Tidepool Observatory
function paintTidepool(ctx, side) {
  const b = changed(side);
  // night sky through the dome slit at top, rock pool below
  ctx.fillStyle = verticalGradient(ctx, 0, 150, [[0, '#0b1430'], [1, '#1d2f5a']]);
  ctx.fillRect(0, 0, PLATE_W, 150);
  scatter(ctx, makeRandom(31), 60, { x: 0, y: 0, w: PLATE_W, h: 140 }, [0.6, 1.6], '#fff6d8', 0.9);
  // constellation
  const stars = [[80, 40], [110, 60], [140, 44], [170, 70], [150, 100]];
  for (let i = 0; i < stars.length - 1; i++) line(ctx, stars[i][0], stars[i][1], stars[i + 1][0], stars[i + 1][1], 'rgba(200,220,255,0.45)', 1.2);
  for (const [x, y] of stars) sparkle(ctx, x, y, 5, '#fff6d8');
  crescentMoon(ctx, 520, 50, 24, '#f7e7b0');

  // observatory dome silhouette rim
  shape(ctx, (c) => { c.moveTo(0, 150); c.quadraticCurveTo(300, 90, 600, 150); c.lineTo(600, 170); c.lineTo(0, 170); c.closePath(); }, '#2a3148', INK, 2);
  // telescope on the left
  ctx.save();
  ctx.translate(250, 150);
  ctx.rotate(-0.55);
  roundRect(ctx, -10, -16, 110, 26, 8, '#b08a3c', INK, 2);
  rect(ctx, 92, -20, 14, 34, '#8a6a2c', INK, 1.6);
  rect(ctx, -18, -10, 10, 14, '#8a6a2c', INK, 1.4);
  ctx.restore();
  line(ctx, 246, 150, 226, 176, '#3a3f55', 4);
  line(ctx, 246, 150, 268, 176, '#3a3f55', 4);

  // pool water
  ctx.fillStyle = verticalGradient(ctx, 170, 480, [[0, '#1f6f86'], [0.5, '#1a5878'], [1, '#123a58']]);
  ctx.fillRect(0, 170, PLATE_W, 310);
  // rocks around
  const rocks = [[0, 200, 90, 60], [560, 190, 80, 70], [40, 440, 120, 60], [520, 450, 130, 60], [300, 470, 90, 30]];
  for (const [x, y, rx, ry] of rocks) ellipse(ctx, x, y, rx, ry, '#4d5566', INK, 2);
  ellipse(ctx, 20, 196, 60, 36, '#5d6678', null, 0);

  ctx.save();
  ctx.strokeStyle = 'rgba(200,240,250,0.25)';
  for (let i = 0; i < 18; i++) {
    const x = (i * 97) % 560 + 10;
    const y = 200 + ((i * 53) % 250);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 12, y - 4, x + 24, y);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();

  // anemones
  for (const [x, y, c] of [[120, 300, '#e07aa0'], [470, 330, b ? '#7ad0c0' : '#f0a05a'], [250, 400, '#d86a8a']]) {
    for (let i = -3; i <= 3; i++) curve(ctx, [[x, y], [x + i * 6, y - 16], [x + i * 9, y - 26]], c, 3.2);
    ellipse(ctx, x, y + 2, 16, 7, c, INK, 1.4);
  }

  starfish(ctx, 180, 370, 1.3, b ? '#5aa0d8' : '#f08a3c', 0.3);
  starfish(ctx, 520, 250, 0.8, '#e8c25a', 0.8);

  seashell(ctx, 330, 330, 1.2, '#f1dcc0', b);
  seashell(ctx, 90, 400, 0.8, '#e7c7d8', false);

  // crab
  ctx.save();
  ctx.translate(400, 410);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) line(ctx, s * 20, -4 + i * 5, s * 38, -10 + i * 10, INK, 2.4);
    curve(ctx, [[s * 18, -10], [s * 34, -24], [s * 30, -36]], '#d9483b', 4);
    circle(ctx, s * 30, -38, 7, '#d9483b', INK, 1.5);
  }
  ellipse(ctx, 0, 0, 26, 17, '#d9483b', INK, 1.8);
  line(ctx, -8, -14, -10, -24, INK, 1.8);
  line(ctx, 8, -14, 10, -24, INK, 1.8);
  circle(ctx, -10, -26, 3.5, '#fff', INK, 1.2);
  circle(ctx, 10, -26, 3.5, '#fff', INK, 1.2);
  if (!b) circle(ctx, 0, 2, 4, '#f7e7b0', INK, 1.2);
  ctx.restore();

  fish(ctx, 300, 240, 1.2, '#f2c14e', 0, false, '#e07a2a');
  fish(ctx, 150, 230, 0.9, '#8fd3e8', 0.1, true);
  if (!b) fish(ctx, 380, 220, 0.8, '#c9a0e8', -0.1, false);

  jellyfish(ctx, 520, 380, 1.0, b ? '#f3a6d0' : '#b9a6f0');
  jellyfish(ctx, 60, 280, 0.7, '#a6e0f0');

  // octopus hiding
  ctx.save();
  ctx.translate(230, 300);
  ellipse(ctx, 0, -10, 24, 22, '#c75b4a', INK, 1.8);
  for (let i = -2; i <= 2; i++) curve(ctx, [[i * 9, 6], [i * 14, 18], [i * 10 + 6, 28]], '#c75b4a', 5);
  circle(ctx, -8, -12, 4.5, '#fff', INK, 1.2);
  circle(ctx, 8, -12, 4.5, '#fff', INK, 1.2);
  circle(ctx, -7, -12, 2, INK, null, 0);
  circle(ctx, 9, -12, 2, INK, null, 0);
  ctx.restore();

  // bubbles
  for (const [x, y, r] of [[200, 200, 5], [212, 186, 3], [450, 210, 4], [440, 196, 2.5], [350, 440, 4]]) circle(ctx, x, y, r, 'rgba(220,245,255,0.35)', 'rgba(230,250,255,0.8)', 1.2);
}


export const PLATES = [
  {
    name: 'Harbour of Paper Lanterns',
    numeral: 'I',
    time: 120,
    hints: 3,
    paint: paintHarbour,
    differences: [
      { label: 'The second lantern changed colour', x: 150, y: 176, r: 26 },
      { label: 'A bird left the flock', x: 262, y: 116, r: 20 },
      { label: 'The sailboat drifted and its sail turned red', x: 444, y: 292, r: 58 },
      { label: 'The cat on the pier changed colour', x: 228, y: 380, r: 34 },
      { label: 'The coil of rope is gone', x: 300, y: 457, r: 24 },
      { label: 'The buoy changed colour', x: 392, y: 428, r: 22 },
    ],
  },
  {
    name: "The Cartographer's Study",
    numeral: 'II',
    time: 110,
    hints: 3,
    paint: paintStudy,
    differences: [
      { label: 'The compass rose moved across the map', x: 370, y: 168, r: 56 },
      { label: 'The globe changed colour', x: 250, y: 330, r: 38 },
      { label: 'The quill is missing from the inkwell', x: 102, y: 344, r: 30 },
      { label: 'The mug changed colour', x: 168, y: 388, r: 28 },
      { label: 'A book leans on the third shelf', x: 566, y: 222, r: 26 },
      { label: 'The moon moved in the window', x: 110, y: 78, r: 50 },
      { label: 'The ribbon on the scroll is gone', x: 373, y: 445, r: 18 },
    ],
  },
  {
    name: 'Greenhouse at Midnight',
    numeral: 'III',
    time: 100,
    hints: 2,
    paint: paintGreenhouse,
    differences: [
      { label: 'The cactus lost its flower', x: 236, y: 232, r: 18 },
      { label: 'The moonflower changed colour', x: 340, y: 258, r: 26 },
      { label: 'The watering can changed colour', x: 440, y: 310, r: 40 },
      { label: 'A moth changed colour', x: 410, y: 170, r: 22 },
      { label: "The sleeping cat's tail moved", x: 344, y: 424, r: 30 },
      { label: 'The hanging pot changed colour', x: 470, y: 52, r: 22 },
    ],
  },
  {
    name: 'The Clockwork Menagerie',
    numeral: 'IV',
    time: 95,
    hints: 2,
    paint: paintMenagerie,
    differences: [
      { label: 'The great gear turned', x: 300, y: 150, r: 90 },
      { label: 'The clockwork bird changed colour', x: 190, y: 236, r: 34 },
      { label: 'The elephant lowered its trunk', x: 474, y: 256, r: 30 },
      { label: 'The pendulum swung the other way', x: 540, y: 160, r: 44 },
      { label: 'The ball changed colour', x: 250, y: 440, r: 26 },
      { label: 'The golden moth flew away', x: 340, y: 120, r: 20 },
      { label: 'The drum changed colour', x: 120, y: 432, r: 36 },
    ],
  },
  {
    name: 'The Tidepool Observatory',
    numeral: 'V',
    time: 90,
    hints: 2,
    paint: paintTidepool,
    differences: [
      { label: 'The starfish changed colour', x: 180, y: 370, r: 28 },
      { label: 'The seashell grew stripes', x: 330, y: 324, r: 24 },
      { label: 'The crab lost its pearl', x: 400, y: 412, r: 18 },
      { label: 'A small fish swam away', x: 380, y: 220, r: 22 },
      { label: 'The jellyfish changed colour', x: 520, y: 390, r: 34 },
      { label: 'The anemone changed colour', x: 470, y: 318, r: 28 },
    ],
  },
];

/** Paint one plate into a PLATE_W by PLATE_H context. side is 'a' (original) or 'b' (altered). */
export function paintPlate(ctx, plateIndex, side) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PLATE_W, PLATE_H);
  ctx.clip();
  PLATES[plateIndex].paint(ctx, side);
  vignette(ctx, PLATE_W, PLATE_H, 0.25);
  ctx.restore();
}
