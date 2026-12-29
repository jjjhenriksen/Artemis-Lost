import { memo, useEffect, useRef } from "react";

// Each layer is drawn at instrument resolution. The sky and pad are cached:
// only the exhaust, lights and tracking transform need to change each frame.
const W = 480;
const H = 400;
const cx = W / 2;
const deck = 339;
const step = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function layer(paint) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  let seed = 7351;
  paint(c, () => (seed = seed * 16807 % 2147483647) / 2147483647);
  return canvas;
}

function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}

function line(c, x, y, u, v, color, width = 1) {
  c.beginPath();
  c.moveTo(x + .5, y + .5);
  c.lineTo(u + .5, v + .5);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function light(c, x, y, radius, color) {
  const glow = c.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(.16, color + "80");
  glow.addColorStop(1, color + "00");
  rect(c, x - radius, y - radius, radius * 2, radius * 2, glow);
}

function paintSky(c, random) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#020c12");
  sky.addColorStop(.46, "#0a3438");
  sky.addColorStop(.74, "#439380");
  sky.addColorStop(.81, "#ffd6a2");
  sky.addColorStop(1, "#174135");
  rect(c, 0, 0, W, H, sky);
  for (let i = 0; i < 670; i++) {
    const x = random() * W, y = random() * 248;
    rect(c, x, y, 1, 1, i % 6 ? "#b5efce61" : "#f3f7e7");
    if (!(i % 45)) light(c, x, y, 3, "#c7ffe9");
  }
  // Waxing moon, with faint earthshine on its dark side.
  light(c, 306, 83, 54, "#7dcab1");
  for (let y = -17; y <= 17; y++) {
    const r = Math.sqrt(289 - y*y);
    for (let x = -Math.floor(r); x <= r; x++) {
      const lit = x > .45*r + .38*y;
      rect(c, 306+x, 83+y, 1, 1, lit ? random() > .2 ? "#fffce2" : "#ccdfc5" : "#244e4e");
    }
  }
  for (let i = 0; i < 90; i++) {
    const y = 170 + random()*150;
    rect(c, random()*W, y, 8 + random()*68, 1 + random()*3, "#0c424450");
  }
}

function lattice(c, x, y, width, height, color) {
  for (let i = 0; i < height - width + 1; i += width) {
    line(c, x, y+i, x+width, y+i+width, color);
    line(c, x+width, y+i, x, y+i+width, color);
    rect(c, x, y+i, width, 1, color);
  }
  for (const dx of [0, width]) {
    rect(c, x+dx, y, 3, height, color);
    rect(c, x+dx, y, 1, height, "#96bba0");
  }
}

function paintPad(c, random) {
  // Distant tank farm, reflecting lagoon and the launch mount.
  rect(c, 0, 316, W, 84, "#0e3433");
  for (let i = 0; i < 125; i++) {
    const x = random()*W;
    const h = 2 + Math.floor(random()*10);
    rect(c, x, 317-h, 8, h, "#1b3d3b");
    rect(c, x, 318+random()*14, 15, 1, "#72c8a66b");
    if (i%3) rect(c, x, 315, 2, 1, "#ffe6a0");
  }
  for (const [x, y] of [[130,222], [316,198], [361,236]]) {
    lattice(c, x, y, 5, 320-y, "#133638");
    rect(c, x+2, y-24, 1, 24, "#93b7a6");
    light(c, x+2, y-24, 5, "#ff7050");
    line(c, x+2, y, x-31, 319, "#143e3e91");
    line(c, x+2, y, x+34, 319, "#143e3e91");
  }
  for (const x of [155, 302]) {
    line(c, x, 278, x, 337, "#0b2329", 3);
    line(c, x, 278, x < cx ? 219 : 261, 335, "#ddfff136", 18);
    rect(c, x-6, 276, 13, 4, "#ffffe4");
    light(c, x, 278, 30, "#ceffda");
  }
  // Elevator shaft, truss, ladder, galleries and lightning rod.
  rect(c, 180, 110, 17, 230, "#092025");
  rect(c, 182, 110, 3, 229, "#305856");
  lattice(c, 191, 110, 16, 230, "#12262c");
  for (let y = 110; y < 338; y += 16) {
    rect(c, 176, y, 37, 4, "#0b1c20");
    rect(c, 176, y, 37, 1, "#799886");
    rect(c, 186, y+6, 3, 4, "#ffca75");
    rect(c, 183, y+6, 2, 4, "#73968b");
    for (let n = 0; n < 5; n++) rect(c, 207, y+4+n*2, 4, 1, "#bdd1af");
    light(c, 187, y+8, 7, "#ffac56");
  }
  rect(c, 184, 88, 3, 23, "#a3b4a1");
  rect(c, 185, 67, 1, 22, "#c4d2bc");
  line(c, 185, 87, 200, 110, "#bfd6b8");
  rect(c, 0, 333, W, 70, "#0c2626");
  for (let i = 0; i < 48; i++) {
    const x = Math.floor(random()*W);
    rect(c, x, 329+random()*13, 18, 17, "#071a1c");
    rect(c, x, 339, 1, 1, "#f8d393");
  }
  rect(c, 164, 339, 145, 13, "#071516");
  rect(c, 164, 339, 145, 2, "#9eb29a");
  for (const x of [172,196,217,261,282,300]) {
    rect(c, x, 345, 4, 2, "#ffc77d");
    light(c, x, 345, 10, "#ffad51");
  }
  for (let y = 356; y < H; y+=8) {
    rect(c, 0, y, W, 4, "#071618");
    line(c, 115, y, 365, y, "#39625a");
  }
}

function paintOrbit(c, random) {
  rect(c, 0, 0, W, H, "#030e17");
  for (let i=0; i<500; i++) rect(c, random()*W, random()*H, 1, 1, "#c5f6ff96");
  for (let x=0; x<W; x++) {
    const y = Math.round(242 + (x-110)**2/1100 - x*.19);
    const air = c.createLinearGradient(0,y-40,0,y+140);
    air.addColorStop(0,"#12273700");
    air.addColorStop(.2,"#32898e");
    air.addColorStop(.23,"#defbe8");
    air.addColorStop(.31,"#429aa8");
    air.addColorStop(1,"#092434");
    rect(c,x,y-40,1,240,air);
    for (let i=0; i<12; i++) {
      const h = random()*148;
      if (Math.sin(h*.19+x*.05+Math.sin(x*.08)) > .12)
        rect(c,x,y+6+h,random()*9+1,2,"#d6fff442");
    }
  }
}

const ceramic = ["#9eafa2","#dfe3ca","#ffffe8","#e8ebd9","#bfd4c8","#81a29c","#416567"];
const copper = ["#8c4629","#da7339","#ffb15e","#ed8d42","#ce622e","#98482d","#662e22"];
function cylinder(c, x, y, radius, height, colors) {
  for (let i = -radius; i < radius; i++) {
    const index = Math.floor((i + radius)*colors.length/(2*radius));
    rect(c, x+i, y, 1, height, colors[index]);
  }
}

function paintVehicle(c, separation) {
  // Origin at the nozzle plane. Twin solid boosters straddle the insulated core.
  cylinder(c, 0, -142, 11, 131, copper);
  for (const y of [-139,-128,-69,-21]) {
    rect(c,-11,y,22,2,"#482e28a6");
    rect(c,-11,y+2,22,1,"#ffcc8f");
  }
  rect(c,-8,-131,2,116,"#ffbe7b");
  rect(c,5,-126,2,106,"#6b3c2c");
  for (let i=0; i<17; i++) cylinder(c,0,-159+i,6+Math.floor(i/3),1,ceramic);
  cylinder(c,0,-178,6,20,ceramic);
  rect(c,-6,-175,12,4,"#143136");
  rect(c,-6,-160,12,2,"#375150");
  for (let i=0; i<16; i++) cylinder(c,0,-194+i,1+Math.floor(i/3),1,ceramic);
  cylinder(c,0,-209,2,17,ceramic);
  rect(c,-1,-217,2,10,"#e9f6da");
  rect(c,-3,-195,6,3,"#495856");
  for (const side of [-1,1]) {
    rect(c,side*5-4,-7,8,6,"#263739");
    if (separation >= 1) continue;
    c.save();
    c.translate(side*65*separation, 330*separation*separation);
    c.rotate(side*separation*.32);
    const x = side*16;
    for (let i=0; i<21; i++) cylinder(c,x,-133+i,1+Math.floor(i/5),1,ceramic);
    cylinder(c,x,-112,5,102,ceramic);
    for (const y of [-108,-91,-74,-55,-36,-19]) {
      rect(c,x-5,y,10,2,"#1c3437");
      rect(c,x-5,y+2,10,1,"#6b8c81");
    }
    rect(c,x-4,-87,6,3,"#b45739");
    cylinder(c,x,-11,6,6,ceramic);
    for (let k=0;k<6;k++) rect(c,x-4-k/2,-5+k,8+k,1,"#303e42");
    c.restore();
  }
  cylinder(c,0,-15,11,7,ceramic);
  for (let x=-10;x<10;x+=4) rect(c,x,-14,2,6,"#466464");
}

function vapor(c, t, amount, source, y, size) {
  for (let i=0; i<54; i++) {
    const age = (t*.46 + i*.271) % 1;
    const x = source + (i%2 ? 1 : -1)*age*size*(1+.3*Math.cos(i));
    const r = (2 + age*size*.24)*(1+.4*Math.sin(i*131));
    c.globalAlpha = amount * (1-age)*.73;
    c.fillStyle = i%3 ? "#bdddcf" : "#e7e7ce";
    c.beginPath();
    c.ellipse(x,y-age*size*(.09+.21*Math.sin(i*4)),r*1.6,r,0,0,Math.PI*2);
    c.fill();
  }
  c.globalAlpha = 1;
}

function paintFlame(c, t, power, separated) {
  if (power <= 0) return;
  c.save();
  light(c,0,22,69*power,"#ff943b");
  for (const x of separated ? [0] : [-16,0,16]) {
    const height = (76 + 8*Math.sin(51*t+x))*power;
    for (let y=0; y<height; y++) {
      const f = y/height;
      const w = Math.ceil((x ? 6 : 9)*(1-f)*(1+.16*Math.sin(y*.38+t*34)));
      rect(c,x-w,y,w*2,1,f<.2 ? "#ffea91" : f<.68 ? "#ff9b44" : "#ef5729");
      if (f<.72) rect(c,x-w+1,y,2*w-2,1,f<.48 ? "#ffffed" : "#ffcb69");
    }
  }
  c.restore();
}

function makeCamera(c) {
  const sky = layer(paintSky);
  const pad = layer(paintPad);
  const orbit = layer(paintOrbit);
  c.imageSmoothingEnabled = false;

  return (t, progress) => {
    const follow = step(.12,.46,progress);
    const rise = step(0,.55,progress);
    const bank = step(.45,1,progress);
    const fire = step(0,.07,progress);
    const release = step(-2,0,t);
    c.drawImage(sky,0,0);
    c.globalAlpha = step(.31,.79,progress);
    c.drawImage(orbit,0,0);
    c.globalAlpha = 1;
    if (follow < 1) {
      c.save();
      c.translate(0,Math.round(337*follow));
      c.drawImage(pad,0,0);
      light(c,185,67,5+3*Math.sin(t*4),"#ff5136");
      for (const y of [162,204,292]) {
        const length = Math.round((y===292 ? 8 : 22)*(1-release));
        rect(c,207,y,length,6,"#1b3532");
        rect(c,207,y,length,1,"#e7b876");
      }
      if (!fire) vapor(c,t+10,.48,247,196,36);
      if (fire) {
        light(c,cx,deck,97*fire,"#ffab5c");
        vapor(c,t,fire,cx,deck+6,114);
      }
      c.restore();
    }
    c.save();
    c.translate(cx-36*bank,deck-111*rise-37*bank);
    c.rotate(bank*1.04);
    const zoom = 1 - .26*rise - .31*bank;
    c.scale(zoom,zoom);
    const separation = step(.54,.82,progress);
    paintFlame(c,t,fire*(1-step(.9,1,progress)),separation>0);
    paintVehicle(c,separation);
    c.restore();
  };
}

export default memo(function PadCamera({ startRef, countdownMs, ascentMs }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const ctx = ref.current.getContext("2d");
    if (!ctx) return;
    const render = makeCamera(ctx);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function draw(now) {
      const elapsed = now - startRef.current - countdownMs;
      const progress = Math.min(1,Math.max(0,elapsed/ascentMs));
      if (motion.matches) {
        render(ascentMs/1000,1);
        return;
      }
      render(elapsed/1000,progress);
      if (progress<1) frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    sync();
    motion.addEventListener?.("change",sync);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener?.("change",sync);
    };
  }, [startRef, countdownMs, ascentMs]);
  return <canvas className="pad-camera" aria-hidden="true" width={W} height={H} ref={ref} />;
});
