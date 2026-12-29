import { box, capsule, ease, glow, landscape, segment, WIDTH, HEIGHT } from "./art.js";

function nightSide(c, random) {
  const space = c.createLinearGradient(0, 0, WIDTH, HEIGHT);
  space.addColorStop(0, "#061725");
  space.addColorStop(.6, "#100f23");
  space.addColorStop(1, "#03080f");
  box(c, 0, 0, WIDTH, HEIGHT, space);
  for (let i=0; i<6500; i++) {
    const x = random()*WIDTH;
    const y = 205 - x*.48 + (random()+random()-1)*64 + 11*Math.sin(x*.04);
    box(c, x, y, 1, 1, i%5 ? "#d49ed02e" : "#84bbff54");
  }
  for (let i=0; i<580; i++) {
    const x = random()*WIDTH, y = random()*HEIGHT;
    box(c, x, y, 1, 1, i%3 ? "#97acccaa" : "#fff5db");
    if (i%41===0) {
      glow(c, x, y, 5, "#a8d2ff");
      box(c, x-2, y, 5, 1, "#e0fffb");
      box(c, x, y-2, 1, 5, "#e0fffb");
    }
  }
  // Atmospheric scattering at the limb; lights trace a coastline below.
  const limb = x => 42 + (x+30)**2 / 900;
  for (let x=0; x<WIDTH; x++) {
    const y = Math.round(limb(x));
    const g = c.createLinearGradient(0, y-18, 0, y+125);
    g.addColorStop(0, "#24d5fc00");
    g.addColorStop(.1, "#398aa8");
    g.addColorStop(.13, "#aaf9fa");
    g.addColorStop(.15, "#4885a6");
    g.addColorStop(.23, "#123453");
    g.addColorStop(.47, "#0b1e39");
    g.addColorStop(1, "#040b19");
    box(c, x, y-18, 1, HEIGHT, g);
    for (let i=0; i<28; i++) {
      const h = 7 + random()*123;
      const coast = 58 + 14*Math.sin(x*.042) + 10*Math.sin(x*.11) + 4*Math.sin(x*.27);
      if (Math.abs(h-coast)<random()*12) {
        box(c, x, y+h, 1, 1, random()>.68 ? "#ffe5a0" : "#d98343");
      } else if (Math.cos(h*.19+Math.sin(x*.07)+x*.025) > .63) {
        box(c, x, y+h, 2+random()*7, 1, "#96cbeb2b");
      }
    }
  }
  for (const x of [20,62,96,141,186,230,260]) {
    const y = limb(x)+58+14*Math.sin(x*.042)+10*Math.sin(x*.11);
    glow(c, x, y, 8, "#f49a4a");
    box(c, x-1, y, 3, 1, "#ffe5aa");
  }
  // A sliver of daylight beyond the far edge.
  glow(c, 107, 62, 35, "#ffb086");
  box(c, 79, 62, 58, 1, "#f9bd85a9");
  glow(c, 107, 62, 10, "#fff8ba");
}

export function drift() {
  const background = landscape(nightSide);
  return (c, t) => {
    c.drawImage(background, 0, 0);
    const u = ease(t/7);
    const pulse = Math.pow((1+Math.cos(t*4.5))/2, 4) * (1-.73*u);
    for (let i=0; i<11; i++) {
      const x = 106 + (i*73)%307 + t*(i%3-1)*4;
      const y = 16 + i*29%161 + t*(i%2 ? 1 : -1);
      segment(c, x, y, 4*Math.sin(i+t), 3*Math.cos(i+t), "#8fa9ba90");
    }
    capsule(c, 250+99*u, 137-43*u, 1.78-.63*u, -.35+1.29*u, true, pulse);
  };
}
