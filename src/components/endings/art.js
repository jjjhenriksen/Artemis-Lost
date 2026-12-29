// Pixel coordinates for the wide flight-recorder display.
export const WIDTH = 480;
export const HEIGHT = 198;

export function ease(t) {
  const u = Math.max(0, Math.min(t, 1));
  return u * u * (3 - 2 * u);
}

export function landscape(paint) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  let seed = 701;
  const random = () => (seed = (16807 * seed) % 2147483647) / 2147483647;
  paint(canvas.getContext("2d"), random);
  return canvas;
}

export function box(c, x, y, w, h, ink) {
  c.fillStyle = ink;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function segment(c, x, y, dx, dy, ink) {
  c.beginPath();
  c.moveTo(x + .5, y + .5);
  c.lineTo(x + dx + .5, y + dy + .5);
  c.strokeStyle = ink;
  c.stroke();
}

export function glow(c, x, y, radius, ink) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, ink);
  g.addColorStop(.22, ink + "75");
  g.addColorStop(1, ink + "00");
  box(c, x - radius, y - radius, 2 * radius, 2 * radius, g);
}

// One vehicle for both films. Local origin is the centre of the heat shield.
export function capsule(c, x, y, size, roll, night, pulse) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(roll);
  c.scale(size, size);
  const tiles = night
    ? ["#d1f9e3", "#80d4a8", "#447c62", "#275440", "#163528", "#0f271e", "#563744"]
    : ["#fff6c1", "#fff8da", "#d4e2ce", "#98b2ab", "#607d6d", "#3f5f4f", "#223e31"];
  const hull = "#0f291d";
  const stripe = night ? "#a74c38" : "#ea6431";
  // Docking collar, aerial and hatch.
  segment(c, -5, -39, -10, -15, "#bfd6c8");
  segment(c, -5, -39, -17, -6, "#93ada1");
  box(c, -8, -45, 16, 8, hull);
  box(c, -10, -43, 20, 2, tiles[1]);
  box(c, -6, -44, 2, 5, tiles[3]);
  for (let j = 0; j < 36; j++) {
    const r = 11 + Math.floor(j * .61);
    for (let i = -r; i < r; i++) {
      const index = Math.floor((i / r + 1) * 3.5);
      const ink = i === -r ? tiles[0] : tiles[index];
      box(c, i, j - 39, 1, 1, j === 12 || j === 30 ? "#395346" : ink);
    }
  }
  for (const side of [-1, 1]) {
    const edge = side * 11;
    box(c, edge - 4, -26, 9, 8, tiles[1]);
    box(c, edge - 3, -25, 7, 6, hull);
    box(c, edge - 3, -25, 5, 2, "#6ed19a");
    box(c, edge - 3, -20, 2, 1, "#d1ffef");
    segment(c, side * 16, -27, side * 11, 20, tiles[4]);
    box(c, side * 22 - 2, -12, 5, 4, hull);
  }
  box(c, -6, -19, 12, 13, hull);
  box(c, -5, -18, 10, 11, tiles[3]);
  box(c, -3, -16, 6, 4, hull);
  box(c, -2, -10, 4, 1, tiles[1]);
  box(c, -10, -35, 20, 3, stripe);
  box(c, -32, -7, 64, 5, hull);
  box(c, -33, -6, 66, 2, stripe);
  box(c, -29, -2, 58, 3, "#0a2217");
  for (let i = -27; i <= 27; i += 6) box(c, i, -3, 1, 1, tiles[1]);
  box(c, 7, -46, 2, 3, "#ff7146");
  if (pulse > 0) {
    glow(c, 8, -45, 2 + pulse * 11, "#ff522e");
    box(c, 7, -46, 2, 2, "#fff7cf");
  }
  c.restore();
}
