import { memo, useEffect, useRef } from "react";

// Fixed logical pixels keep the ridgeline, terrain noise and Earth stable across turns.
function paint(ctx) {
  let seed = 7129;
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const block = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  };
  const sky = ctx.createLinearGradient(0, 0, 0, 126);
  sky.addColorStop(0, "#020905");
  sky.addColorStop(.72, "#0b2a1d");
  sky.addColorStop(1, "#74b594");
  block(0, 0, 600, 200, sky);
  for (let n = 0; n < 480; n++) {
    const x = roll() * 600, y = roll() * 120;
    block(x, y, 1, 1, n % 6 ? "#789eb180" : "#fff1d9");
    if (!(n % 67)) {
      block(x - 2, y, 5, 1, "#97deff66");
      block(x, y - 2, 1, 5, "#97deff66");
    }
  }
  const glow = ctx.createRadialGradient(449, 65, 41, 449, 65, 87);
  glow.addColorStop(0, "#74ddb098");
  glow.addColorStop(.2, "#28986436");
  glow.addColorStop(1, "#28aa7500");
  block(355, 0, 190, 160, glow);
  for (let y = -43; y <= 43; y++) {
    for (let x = -43; x <= 43; x++) {
      const z = Math.sqrt(43 ** 2 - x*x - y*y);
      if (!Number.isFinite(z)) continue;
      const sun = (x - y * .67 - z * .43) / 43;
      const cloud = Math.sin(y*.74 + Math.sin(x*.16) + x*.18) +
        Math.cos(x*.21 + y*.3) + roll()*.9;
      const sea = cloud > 1.32 ? "#e3f7fa" : cloud > .86 ? "#95ecbc" :
        Math.sin(x*.19 + y*.05) + Math.cos(y*.25) > .9 ? "#449998" : "#2d6a4f";
      block(449+x, 65+y, 1, 1, sun < -.09 ? "#05160f" :
        sun < roll()*.13 ? "#125338" : z < 12 ? "#defbe8" : sea);
    }
  }
  // Sun-facing scree, deep shadow and progressively coarser foreground strata.
  const layers = [
    [124, 20, "#30483f", "#92ac99"], [139, 17, "#152e24", "#547563"],
    [155, 5, "#516957", "#c6d5bc"], [181, 10, "#0b1b12", "#314e3b"],
  ];
  layers.forEach(([height, relief, shade, light], i) => {
    let jitter = 0, last = height;
    for (let x = 0; x < 600; x++) {
      jitter = jitter*.94 + (roll()-.5)*2;
      const edge = height + jitter + relief * (.64*Math.sin(x*.035+i*4) +
        .3*Math.sin(x*.091+i) + .12*Math.sin(x*.24));
      block(x, edge, 1, 200, shade);
      const face = Math.max(0, edge-last);
      block(x, edge, 1, Math.floor(face*5+roll()*2), light);
      last = edge;
      for (let n = 0; n < 4; n++) {
        block(x, edge+roll()*38, n+1, 1, roll()>.5 ? "#00051444" : "#d9eff521");
      }
    }
  });
  // Long cast shadow, foil descent stage, struts, hatch and antenna.
  block(248, 166, 112, 2, "#101927");
  block(290, 164, 58, 2, "#111b29");
  for (const side of [-1, 1]) {
    for (let n = 0; n < 21; n++) {
      block(331+side*(10+n*.82), 145+n, 2, 1, "#e5dcca");
      block(331+side*(7+n*.8), 157+n*.36, 1, 1, "#897b6c");
    }
    block(327+side*27, 165, 10, 2, "#152134");
  }
  block(315, 142, 34, 15, "#1a1d26");
  for (let i = 0; i < 185; i++) {
    block(316+roll()*30, 143+roll()*11, 2, 2, ["#90502b","#ffb548","#ffe5a2","#502f25"][i%4]);
  }
  block(315, 141, 35, 2, "#d7dee0");
  block(320, 127, 24, 14, "#97a9b6");
  block(324, 122, 16, 19, "#e2e1d6");
  block(320, 128, 9, 13, "#465063");
  block(322, 130, 7, 5, "#0a1726");
  block(335, 130, 7, 5, "#142433");
  block(330, 137, 5, 20, "#323846");
  for (let j = 0; j < 7; j++) block(330, 140+j*3, 5, 1, "#cbc6a9");
  block(326, 106, 1, 17, "#d4e4ec");
  block(325, 105, 3, 2, "#ff7340");
  for (let n = 0; n < 10; n++) block(336+n, 122-n, 2, 1, "#fff6d9");
}

export default memo(function LunarVista() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const context = ref.current.getContext("2d");
    if (context) paint(context);
  }, []);
  return <canvas aria-hidden="true" ref={ref} width="600" height="200" className="lunar-vista" />;
});
