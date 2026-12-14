// Props: reusable illustrated objects (stars, lanterns, fish, plants, furniture) drawn by the plate painters.
import { INK, circle, curve, ellipse, line, polygon, posed, rect, roundRect, shape } from './brush.js';

export function starShape(ctx, x, y, outer, inner, points, fill, stroke = null, lineWidth = 1.5, rotation = -Math.PI / 2) {
  shape(ctx, (c) => {
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rotation + (i * Math.PI) / points;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }, fill, stroke, lineWidth);
}

export function sparkle(ctx, x, y, size, color) {
  shape(ctx, (c) => {
    c.moveTo(x, y - size);
    c.quadraticCurveTo(x, y, x + size, y);
    c.quadraticCurveTo(x, y, x, y + size);
    c.quadraticCurveTo(x, y, x - size, y);
    c.quadraticCurveTo(x, y, x, y - size);
  }, color, null, 0);
}

export function crescentMoon(ctx, x, y, r, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  circle(ctx, x, y, r, color, null, 0);
  ctx.globalCompositeOperation = 'destination-out';
  circle(ctx, x + r * 0.45, y - r * 0.25, r * 0.85, '#000', null, 0);
  ctx.restore();
}

export function cloud(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  shape(ctx, (c) => {
    c.moveTo(-40, 10);
    c.arc(-24, 2, 14, Math.PI * 0.6, Math.PI * 1.6);
    c.arc(-6, -10, 18, Math.PI * 1.05, Math.PI * 1.9);
    c.arc(16, -4, 15, Math.PI * 1.2, Math.PI * 0.1);
    c.arc(34, 6, 10, Math.PI * 1.5, Math.PI * 0.5);
    c.closePath();
  }, color, null, 0);
  ctx.restore();
}

export function bird(ctx, x, y, s, color = INK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  curve(ctx, [[-12, 0], [-6, -6], [0, 0], [6, -6], [12, 0]], color, 2.2);
  ctx.restore();
}

export function fish(ctx, x, y, s, body, rotation = 0, mirror = false, stripe = null) {
  posed(ctx, x, y, rotation, (c) => {
    polygon(c, [[-16, 0], [-28, -11], [-25, 0], [-28, 11]], body, INK, 1.8);
    ellipse(c, 0, 0, 20, 11, body, INK, 1.8);
    if (stripe) {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
      c.clip();
      rect(c, -6, -12, 5, 24, stripe, null, 0);
      rect(c, 5, -12, 5, 24, stripe, null, 0);
      c.restore();
    }
    polygon(c, [[-4, -10], [4, -18], [8, -9]], body, INK, 1.6);
    circle(c, 11, -3, 2.6, '#fff', INK, 1.2);
    circle(c, 11.6, -3, 1.3, INK, null, 0);
  }, mirror, s);
}

export function roundLantern(ctx, x, y, s, color, ribs = '#7a1f1f') {
  posed(ctx, x, y, 0, (c) => {
    line(c, 0, -30, 0, -22, INK, 1.6);
    rect(c, -6, -24, 12, 4, '#3a2a1a', INK, 1.4);
    ellipse(c, 0, 0, 20, 17, color, INK, 1.8);
    c.save();
    c.strokeStyle = ribs;
    c.lineWidth = 1.2;
    for (const dx of [-10, 0, 10]) {
      c.beginPath();
      c.ellipse(dx, 0, Math.abs(dx) < 1 ? 0.1 : 7 + (10 - Math.abs(dx)) * 0.6, 16.5, 0, 0, Math.PI * 2);
      if (dx !== 0) c.stroke();
    }
    c.beginPath();
    c.moveTo(0, -17);
    c.lineTo(0, 17);
    c.stroke();
    c.restore();
    rect(c, -6, 16, 12, 4, '#3a2a1a', INK, 1.4);
    line(c, 0, 20, 0, 30, '#e8c25a', 1.6);
    line(c, -3, 30, 3, 30, '#e8c25a', 1.6);
  }, false, s);
}

export function pottedPlant(ctx, x, y, s, potColor, leafColor, tall = false) {
  posed(ctx, x, y, 0, (c) => {
    const top = tall ? -58 : -40;
    for (const [dx, lean, len] of [[-12, -0.5, 30], [0, 0, 40], [12, 0.5, 30], [-6, -0.2, 36], [7, 0.25, 34]]) {
      posed(c, 0, -14, lean, (cc) => {
        shape(cc, (p) => {
          p.moveTo(0, 0);
          p.quadraticCurveTo(-7, -len * 0.5, 0, -len * (tall ? 1.35 : 1));
          p.quadraticCurveTo(7, -len * 0.5, 0, 0);
        }, leafColor, INK, 1.5);
      });
    }
    polygon(c, [[-15, -14], [15, -14], [11, 8], [-11, 8]], potColor, INK, 1.8);
    rect(c, -17, -18, 34, 6, potColor, INK, 1.6);
    void top; void dx0;
  }, false, s);
}
const dx0 = 0;

export function fern(ctx, x, y, s, color, mirror = false) {
  posed(ctx, x, y, 0, (c) => {
    curve(c, [[0, 0], [4, -30], [16, -56]], color, 2.2);
    for (let i = 1; i <= 7; i++) {
      const t = i / 8;
      const bx = 4 * t + 12 * t * t;
      const by = -56 * t;
      const len = 16 * (1 - t * 0.6);
      line(c, bx, by, bx - len, by - len * 0.35, color, 3);
      line(c, bx, by, bx + len * 0.9, by - len * 0.6, color, 3);
    }
  }, mirror, s);
}

export function cat(ctx, x, y, s, fur, eye = '#9be37a', mirror = false) {
  posed(ctx, x, y, 0, (c) => {
    curve(c, [[16, -4], [34, -10], [30, -30]], fur, 7);
    ellipse(c, 0, -16, 17, 18, fur, INK, 1.8);
    circle(c, 0, -40, 13, fur, INK, 1.8);
    polygon(c, [[-12, -47], [-11, -60], [-3, -51]], fur, INK, 1.6);
    polygon(c, [[12, -47], [11, -60], [3, -51]], fur, INK, 1.6);
    ellipse(c, -5, -41, 2.4, 3.4, eye, INK, 1);
    ellipse(c, 5, -41, 2.4, 3.4, eye, INK, 1);
    polygon(c, [[-2, -36], [2, -36], [0, -33.5]], '#e58a9a', null, 0);
    ellipse(c, -8, -1, 6, 3.5, fur, INK, 1.4);
    ellipse(c, 8, -1, 6, 3.5, fur, INK, 1.4);
  }, mirror, s);
}

export function moth(ctx, x, y, s, wing, rotation = 0) {
  posed(ctx, x, y, rotation, (c) => {
    ellipse(c, -9, -3, 10, 7, wing, INK, 1.4, -0.4);
    ellipse(c, 9, -3, 10, 7, wing, INK, 1.4, 0.4);
    ellipse(c, -7, 6, 6, 5, wing, INK, 1.2, 0.3);
    ellipse(c, 7, 6, 6, 5, wing, INK, 1.2, -0.3);
    ellipse(c, 0, 1, 2.4, 8, '#3b2c22', INK, 1.2);
    curve(c, [[0, -6], [-3, -12], [-6, -13]], INK, 1.1);
    curve(c, [[0, -6], [3, -12], [6, -13]], INK, 1.1);
  }, false, s);
}

export function jellyfish(ctx, x, y, s, bell) {
  posed(ctx, x, y, 0, (c) => {
    c.save();
    c.globalAlpha = 0.9;
    shape(c, (p) => {
      p.arc(0, 0, 18, Math.PI, 0);
      p.quadraticCurveTo(12, 8, 6, 5);
      p.quadraticCurveTo(0, 10, -6, 5);
      p.quadraticCurveTo(-12, 8, -18, 0);
    }, bell, INK, 1.6);
    c.restore();
    for (const dx of [-10, -4, 3, 10]) curve(c, [[dx, 6], [dx + 3, 18], [dx - 2, 30], [dx + 2, 40]], bell, 1.6);
  }, false, s);
}

export function starfish(ctx, x, y, s, color, rotation = 0) {
  posed(ctx, x, y, rotation, (c) => {
    starShape(c, 0, 0, 18, 8, 5, color, INK, 1.8);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      circle(c, Math.cos(a) * 9, Math.sin(a) * 9, 1.4, 'rgba(255,255,255,0.7)', null, 0);
    }
  }, false, s);
}

export function seashell(ctx, x, y, s, color, stripes = false) {
  posed(ctx, x, y, 0, (c) => {
    shape(c, (p) => {
      p.moveTo(-16, 6);
      p.quadraticCurveTo(-18, -16, 0, -18);
      p.quadraticCurveTo(18, -16, 16, 6);
      p.closePath();
    }, color, INK, 1.6);
    for (const dx of [-10, -5, 0, 5, 10]) line(c, dx * 0.4, 5, dx, -15 + Math.abs(dx) * 0.3, stripes ? '#c2553f' : 'rgba(27,26,36,0.45)', stripes ? 2.2 : 1.2);
    rect(c, -17, 5, 34, 4, color, INK, 1.4);
  }, false, s);
}
