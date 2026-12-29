// Stable scenery: replaying a turn must not reshuffle the terrain.
export function dice(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

export function pixel(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function line(c, x, y, u, v, color, weight = 1) {
  c.strokeStyle = color;
  c.lineWidth = weight;
  c.beginPath();
  c.moveTo(x + .5, y + .5);
  c.lineTo(u + .5, v + .5);
  c.stroke();
}

export function glow(c, x, y, r, color) {
  const halo = c.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, color);
  halo.addColorStop(.17, color + "72");
  halo.addColorStop(1, color + "00");
  pixel(c, x-r, y-r, 2*r, 2*r, halo);
}

export function sky(c, random, tint) {
  const { width, height } = c.canvas;
  const gradient = c.createLinearGradient(0, 0, 0, height*.76);
  gradient.addColorStop(0, "#020b06");
  gradient.addColorStop(.65, "#082817");
  gradient.addColorStop(1, tint);
  pixel(c, 0, 0, width, height, gradient);
  for (let i = 0; i < width; i++) {
    const x = random()*width, y = random()*height*.62;
    pixel(c, x, y, 1, 1, i%6 ? "#b1ead766" : "#fff6dd");
    if (!(i%73)) {
      glow(c, x, y, 4, "#a2eac9");
      pixel(c, x-2, y, 5, 1, "#e6fff399");
    }
  }
}

export function earth(c, x0, y0, radius) {
  const random = dice(6752);
  glow(c, x0, y0, radius*1.8, "#70dbbb");
  for (let j = -radius; j <= radius; j++) {
    for (let i = -radius; i <= radius; i++) {
      const x = i/radius, y = j/radius, z = Math.sqrt(1-x*x-y*y);
      if (!Number.isFinite(z)) continue;
      const sun = .92*x - .67*y - z*.21;
      const band = Math.sin(33*y + x*9 + 2*Math.cos(x*4 + y*3)) +
        Math.sin(17*x - 8*y + 1.6*Math.sin(y*11)) + random()*.95;
      const land = Math.sin(7*x + y*4) + Math.cos(10*y + x*3) + random()*.78;
      const color = sun < -.12 ? "#04150b" : sun < random()*.12 ? "#104433"
        : z < .28 ? "#ddfff7" : band > 1.48 ? "#f6ffec" : band > 1.04 ? "#9fe2ce"
        : land > .91 ? "#6ba979" : sun > .35 ? "#328655" : "#1a5232";
      pixel(c, x0+i, y0+j, 1, 1, color);
    }
  }
}

export function ridge(c, random, y, relief, shade, face, phase) {
  const {width,height} = c.canvas;
  let last = y, noise = 0;
  for (let x = 0; x < width; x++) {
    noise = noise*.92 + (random()-.5)*2.4;
    const edge = y + noise + relief * (.55*Math.sin(x*.038+phase) +
      .24*Math.cos(x*.091+phase) + .14*Math.sin(x*.23+phase));
    pixel(c,x,edge,1,height,shade);
    pixel(c,x,edge,1,Math.max(0,edge-last)*5+random(),face);
    last = edge;
    for (let k=0;k<4;k++) {
      pixel(c,x,edge+1+random()*29,1+k,1,k%2 ? "#08171042" : "#efffdb21");
    }
  }
}

export function rocks(c, random, y, amount) {
  for (let i=0;i<amount;i++) {
    const x=random()*c.canvas.width, v=y+random()*(c.canvas.height-y);
    const r=Math.ceil((v-y)*random()*.12);
    pixel(c,x-r*2,v,r*3,1,"#020f08");
    pixel(c,x,v-r,r+2,r,"#142924");
    pixel(c,x+1,v-r,r,1,"#99ad91");
    pixel(c,x+r,v-r+1,2,r-1,"#4f6658");
  }
}

export function antenna(c,x,y,angle,scale=1) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(scale,scale);
  for(let i=-16;i<=16;i++) {
    const v = Math.round(-i*i/33);
    pixel(c,i,v,1,3,i%5 ? "#cde0cc" : "#6b8074");
    pixel(c,i,v+3,1,2,"#273a2f");
  }
  for(const n of [-15,0,15]) line(c,n,-Math.round(n*n/33),0,-15,"#d1ebd2");
  pixel(c,-2,-17,4,3,"#ef9055");
  c.restore();
}

export function lander(c,x,y,scale,lit=true,damaged=false) {
  const random=dice(702);
  c.save();
  c.translate(x,y);
  c.scale(scale,scale);
  pixel(c,-102,0,148,2,"#03110a");
  for (const side of [-1,1]) {
    const foot = side*43;
    line(c,foot,0,side*16,-39,"#e4dec2",3);
    line(c,foot,-1,side*18,-16,"#b4884a",2);
    line(c,foot,-2,side*31,-16,"#e3c997");
    pixel(c,foot-6,-2,13,3,"#ece1ae");
    pixel(c,foot-8,0,16,2,"#2e302d");
    pixel(c,side*19-4,-49,9,15,"#a2afa4");
  }
  pixel(c,-24,-37,49,23,"#33291f");
  for (let i=0; i<620; i++) {
    const dx=random()*45;
    pixel(c,dx-23,-36+random()*19,2,2,
      ["#82461e","#ffbb53","#ffd995","#bc6826","#643d25"][i%5]);
  }
  pixel(c,-25,-38,51,3,"#c6cdbc");
  pixel(c,-16,-58,32,20,"#91a79f");
  pixel(c,-11,-65,22,27,"#eef1d8");
  pixel(c,-16,-56,8,18,"#4e6457");
  pixel(c,-9,-60,20,4,"#9ea997");
  pixel(c,-12,-55,9,8,"#0a1f13");
  pixel(c,4,-55,9,8,"#0a1f13");
  if(lit) {
    for(const dx of [-11,5]) {
      pixel(c,dx,-54,7,4,"#95f7de");
      glow(c,dx+3,-52,6,"#96e7c1");
    }
  }
  pixel(c,-6,-44,12,29,"#28352e");
  for (let i=0;i<10;i++) pixel(c,-4,-39+i*4,8,1,"#e8ceb0");
  for (const dx of [-5,4]) pixel(c,dx,-38,1,36,"#cec7ad");
  pixel(c,8,-83,1,19,"#eeddbb");
  antenna(c,9,-74,damaged ? 1.46 : .62,.59);
  pixel(c,-11,-81,1,17,"#d6dbcb");
  if(damaged) {
    for(let i=0;i<6;i++) line(c,14,-27,29+i,-26+i*3,"#242220",2);
    line(c,17,-30,29,-19,"#ff9843");
  }
  if(lit || damaged) glow(c,-11,-81,6,damaged ? "#ff5325" : "#ff9356");
  c.restore();
}
