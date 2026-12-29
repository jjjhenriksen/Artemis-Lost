import { box, capsule, ease, glow, landscape, segment, WIDTH, HEIGHT } from "./art.js";

const waterline = 119;
const sun = 145;
const impact = 3.25;
const sea = 164;

function coast(c, random) {
  const sky = c.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#103f29");
  sky.addColorStop(.32, "#68a579");
  sky.addColorStop(.54, "#b6cd83");
  sky.addColorStop(.6, "#ffe6a5");
  sky.addColorStop(.61, "#408b60");
  sky.addColorStop(.76, "#155336");
  sky.addColorStop(1, "#062713");
  box(c, 0, 0, WIDTH, HEIGHT, sky);
  glow(c, sun, 104, 76, "#ffab68");
  for (let y = -18; y < 16; y++) {
    const r = Math.round(Math.sqrt(324 - y * y));
    box(c, sun - r, 104 + y, 2 * r, 1, "#fff5bd");
  }
  for (let i = 0; i < 45; i++) {
    const x = random() * WIDTH, y = 18 + random() * 94;
    const width = 15 + random() * 66;
    for (let j = 0; j < 7; j++) {
      box(c, x + random() * width, y + random() * 4, width * random(), 1 + random() * 3, "#345e444d");
    }
    box(c, x + 8, y + 6, width, 1, "#ffdfaa77");
  }
  for (let x = 0; x < WIDTH; x++) {
    const hills = Math.max(0, Math.abs(x - 173) - 50) / 9;
    const h = hills * (.7 + .2 * Math.sin(x * .065) + .06 * Math.sin(x * .18)) + random() * 2;
    box(c, x, waterline - h, 1, h + 1, "#375e4b");
    box(c, x, waterline - h * .52, 1, h * .52 + 1, "#18432d");
  }
  for (let i = 0; i < 1300; i++) {
    const y = random() * 78;
    const x = random() * WIDTH;
    const gold = Math.abs(x - sun) < random() * (15 + .6 * y);
    box(c, x, y + waterline + 1, random() * (3 + y * .2), 1,
      gold ? "#ffce83ac" : i%2 ? "#93deb245" : "#07352060");
  }
  // Recovery ship: deck crane, mast, lit bridge and sloping bow.
  box(c, 27, 120, 91, 5, "#0b2e1d");
  box(c, 31, 125, 81, 4, "#173628");
  box(c, 34, 128, 77, 2, "#e46b41");
  box(c, 28, 119, 91, 1, "#fff6bf");
  box(c, 58, 106, 34, 13, "#d5c6a1");
  box(c, 55, 104, 36, 2, "#132f20");
  box(c, 60, 110, 31, 2, "#d2512e");
  for (let i = 0; i < 6; i++) box(c, 60 + 5*i, 106, 3, 3, "#1d4230");
  box(c, 68, 84, 2, 20, "#173427");
  box(c, 61, 90, 16, 1, "#173427");
  segment(c, 69, 85, -17, 32, "#163425");
  segment(c, 69, 85, 17, 19, "#163425");
  segment(c, 41, 118, -20, -18, "#163425");
  segment(c, 41, 106, -20, -6, "#163425");
  box(c, 40, 105, 2, 14, "#173628");
  box(c, 21, 100, 1, 14, "#173628");
  glow(c, 69, 84, 4, "#ff693e");
}

function chute(c, dx, dy, radius, angle) {
  c.save();
  c.translate(dx, dy);
  c.rotate(angle);
  for (let i = -3; i <= 3; i++) {
    const x = i * radius / 3;
    segment(c, x, 0, -dx * Math.cos(angle) - dy * Math.sin(angle) - x,
      dx * Math.sin(angle) - dy * Math.cos(angle), "#fdf6d2ac");
  }
  for (let y = 0; y <= radius; y++) {
    const r = Math.round(Math.sqrt(radius * radius - y * y));
    for (let x = -r; x <= r; x++) {
      const lane = Math.floor((x / (r + 1) + 1) * 4.5);
      const shade = x > .42 * r || y < 3;
      box(c, x, -y, 1, 1, lane % 2 ? (shade ? "#e4cab0" : "#fffde3") : (shade ? "#ad3825" : "#ff5c29"));
    }
  }
  c.restore();
}

function helicopter(c, t) {
  c.save();
  c.translate(427 - 69 * ease(t / 7), 55 + 9 * ease(t / 7) + 1.5 * Math.sin(4*t));
  c.fillStyle = "#fff6b529";
  c.beginPath();
  c.moveTo(-12, 6);
  c.lineTo(-91, 94);
  c.lineTo(-42, 94);
  c.fill();
  box(c, -14, 9, 31, 1, "#123122");
  box(c, -9, 5, 2, 5, "#123122");
  box(c, 9, 5, 2, 5, "#123122");
  box(c, -15, -7, 31, 13, "#e75027");
  box(c, -20, -2, 11, 7, "#fff0cc");
  box(c, -17, -5, 10, 5, "#113724");
  box(c, -4, -5, 7, 5, "#153123");
  box(c, -16, 4, 31, 3, "#21362e");
  box(c, 11, -4, 25, 3, "#ce4522");
  box(c, 33, -11, 3, 10, "#183827");
  box(c, -2, -12, 3, 6, "#183324");
  const blade = 10 + 26 * Math.abs(Math.sin(18*t));
  box(c, -blade, -12, blade*2, 1, "#152b21");
  glow(c, -14, 5, 6, "#fff5bd");
  c.restore();
}

function splash(c, t) {
  if (t < 0) return;
  for (let n = 0; n < 4; n++) {
    const r = 22 + (t * 23 + n * 20) % 80;
    c.strokeStyle = "#b4f9e5ac";
    c.beginPath();
    c.ellipse(240, sea, r, r * .105, 0, 0, 2*Math.PI);
    c.stroke();
  }
  if (t > 1.45) return;
  for (let i = 0; i < 230; i++) {
    const arc = 1 - Math.abs(Math.sin(i * 337.1)) * .7;
    const u = t / (arc * 1.45);
    if (u > 1) continue;
    const x = (i%2 ? 1 : -1) * (16 + u * (39 + 28 * Math.sin(i)));
    const y = 4 * u * (1-u) * arc * 54;
    box(c, 240+x, sea-y, i%3+1, i%4+1, i%3 ? "#eeffe9" : "#7cca9e");
  }
}

export function recovery() {
  const background = landscape(coast);
  return (c, t) => {
    c.drawImage(background, 0, 0);
    for (let i = 0; i < 90; i++) {
      const x = (i * 83 + 4 * t) % WIDTH;
      box(c, x, 122 + i * 31 % 74 + Math.sin(t*3+i), i%8+2, 1, "#e1ffef78");
    }
    helicopter(c, t);
    const since = t - impact;
    const y = since < 0 ? sea + since*26 : sea + 9*Math.sin(since*9)*Math.exp(-since*2) + Math.sin(t*3);
    const x = since < 0 ? 240 + 8*Math.sin(2*since) : 240;
    if (since < .92) {
      c.save();
      const collapse = ease(since / .92);
      c.translate(x - 68*collapse, y-30 + 25*collapse);
      c.scale(1, 1 - .97*collapse);
      chute(c, -49, -52, 25, -.36);
      chute(c, 49, -52, 25, .36);
      chute(c, 0, -64, 29, 0);
      c.restore();
    }
    capsule(c, x, y, .72, .07*Math.sin(2*t), false, 0);
    if (since >= 0) {
      box(c, 216, sea-2, 48, 4, "#ef6928");
      box(c, 214, sea+1, 52, 2, "#e5fff4");
      splash(c, since);
    }
    // Inflatable pickup boat with a trailing wake.
    const boat = 83 + 110 * ease((t-1)/6);
    for (let i = 0; i < 38; i++)
      box(c, boat-i, 161 + i*.17*Math.sin(i+t*8), 3, 1, "#c5efdd");
    box(c, boat-12, 157, 29, 4, "#0e2f1e");
    box(c, boat-11, 156, 30, 2, "#ff7432");
    box(c, boat-5, 151, 11, 5, "#f4e8ca");
    box(c, boat-3, 152, 8, 2, "#1a4d33");
  };
}
