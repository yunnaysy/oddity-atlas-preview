// Brush: small drawing helpers shared by every plate painter (shapes, gradients, text, ink outlines).

export const INK = '#1b1a24';

/** Fill (and optionally ink-outline) any path drawn by the callback. */
export function shape(ctx, drawPath, fill, stroke = INK, lineWidth = 2) {
  ctx.beginPath();
  drawPath(ctx);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke = INK, lineWidth = 2, rotation = 0) {
  shape(ctx, (c) => c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rotation, 0, Math.PI * 2), fill, stroke, lineWidth);
}

export function circle(ctx, x, y, r, fill, stroke = INK, lineWidth = 2) {
  ellipse(ctx, x, y, r, r, fill, stroke, lineWidth);
}

export function rect(ctx, x, y, w, h, fill, stroke = INK, lineWidth = 2) {
  shape(ctx, (c) => c.rect(x, y, w, h), fill, stroke, lineWidth);
}

export function roundRect(ctx, x, y, w, h, radius, fill, stroke = INK, lineWidth = 2) {
  shape(ctx, (c) => c.roundRect(x, y, w, h, radius), fill, stroke, lineWidth);
}

export function polygon(ctx, points, fill, stroke = INK, lineWidth = 2) {
  shape(ctx, (c) => {
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
  }, fill, stroke, lineWidth);
}

/** A stroked curve through the given points, drawn as a smooth polyline of quadratic segments. */
export function curve(ctx, points, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2;
    const my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function line(ctx, x1, y1, x2, y2, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function radialGlow(ctx, x, y, radius, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

/** Draw text centred on x (or aligned) with a single font shorthand. */
export function label(ctx, text, x, y, font, fill, align = 'center', baseline = 'middle') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}

/** Run a drawing callback translated, rotated and optionally mirrored around a pivot. */
export function posed(ctx, x, y, rotation, draw, mirror = false, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(mirror ? -scale : scale, scale);
  draw(ctx);
  ctx.restore();
}

/** Scatter small dots (stars, speckles, bubbles) from a seeded generator. */
export function scatter(ctx, random, count, area, radiusRange, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = area.x + random() * area.w;
    const y = area.y + random() * area.h;
    const r = radiusRange[0] + random() * (radiusRange[1] - radiusRange[0]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A soft vignette darkening the plate edges, for depth. */
export function vignette(ctx, w, h, strength = 0.28) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
