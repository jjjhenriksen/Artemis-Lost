import { antenna, dice, earth, glow, lander, line, pixel, ridge, rocks, sky } from "./landscape.js";

// Location takes precedence if the crew moves. Older saves may have only a seed.
export function terrainFor(location, seed) {
  if (/vent|ice shelf/i.test(location)) return "cryovent-whisper";
  if (/array|regolith fan/i.test(location)) return "buried-array";
  if (/blackglass|fracture|north wall/i.test(location)) return "blackglass-breach";
  if (/shackleton|crater rim/i.test(location)) return "apollo-signal";
  return seed || "apollo-signal";
}

function rover(c, x, y, power, comms) {
  c.save();
  c.translate(x,y);
  for (let i=0;i<35;i++) {
    pixel(c,-34-i*4,i*.23-2,2,1,"#122b28");
    pixel(c,-37-i*4,i*.23-6,2,1,"#122b28");
  }
  pixel(c,-60,-1,93,3,"#091515");
  line(c,-20,-14,-20,-45,"#e4e3bb",2);
  antenna(c,-20,-41,comms < 40 ? 1.15 : -.43,.7);
  pixel(c,-28,-19,57,10,"#c7be90");
  pixel(c,-30,-14,61,4,"#383e3e");
  pixel(c,-12,-31,31,17,"#d9e4cf");
  pixel(c,-9,-33,22,3,"#ecebd6");
  pixel(c,-11,-28,30,9,"#1f5355");
  for(const i of [-10,0,10]) {
    pixel(c,i,-28,2,10,"#131e21");
    pixel(c,i+2,-27,6,2,power>20 ? "#9fd7c7" : "#223636");
  }
  pixel(c,-12,-18,36,3,"#fd9e46");
  for (let i=0;i<3;i++) {
    const dx=i*22-22;
    line(c,dx,-8,dx+6,-15,"#aab599",2);
    for(const [r,color] of [[7,"#051518"],[4,"#9aaca3"],[2,"#313d42"]]) {
      c.fillStyle=color;
      c.beginPath();
      c.arc(dx,-6,r,0,Math.PI*2);
      c.fill();
    }
  }
  if (power>0) {
    glow(c,29,-16,Math.max(3,power*.14),"#f7f4be");
    for(let i=0;i<power*.85;i++) {
      pixel(c,30+i,-16+i*.06,1,1+i*.2,"#fff6b624");
    }
  }
  c.restore();
}

function ice(c, random) {
  for (const x of [98,123,144,178,206,238]) {
    const h=10+random()*33;
    for(let i=0;i<h;i++) {
      const edge=x-i*.35;
      pixel(c,edge,105-i,Math.ceil((h-i)*.32),1,"#b8ffff");
      pixel(c,edge+2,105-i,Math.ceil((h-i)*.18),1,"#437e93");
    }
  }
  for(const x of [129,201]) {
    for(let i=0;i<780;i++) {
      const h=random()*71;
      pixel(c,x+h*.22+(random()-.5)*(6+h*.6),101-h,1,2,"#b8f6f645");
    }
    glow(c,x,101,24,"#a2fffa");
  }
}

function array(c) {
  for (const [x,y,scale,angle] of [[95,87,.89,-.6],[152,74,1.56,-.85],[216,91,1.1,1.24]]) {
    for(const sign of [-1,1]) line(c,x,y,x+sign*10,112,"#c9bb92",2);
    pixel(c,x-2,y,5,108-y,"#4c5354");
    antenna(c,x,y,angle,scale);
  }
  for(let i=0;i<94;i++) pixel(c,108+i,103+8*Math.sin(i*.06),2,2,"#c88548");
}

function glass(c, random) {
  for(let j=0;j<32;j++) {
    const x=61+random()*194, h=6+random()*65;
    for(let y=0;y<h;y++) {
      const edge=x+y*.32;
      pixel(c,edge,108-y,Math.ceil((h-y)*.32),1,"#0a1122");
      pixel(c,edge,108-y,1,1,"#f9ad90");
      pixel(c,edge+1,108-y,Math.ceil((h-y)*.085),1,"#644366");
    }
  }
  for(let i=0;i<54;i++) {
    const x=110+i*2;
    pixel(c,x,110+Math.sin(i*.4)*4,4,2,"#ff8c55");
    if(i%8===0)glow(c,x,110+Math.sin(i*.4)*4,12,"#ff6e32");
  }
}

function crater(c, random) {
  for(let i=0;i<22;i++) {
    c.fillStyle=["#8faaa0","#485c55","#1c3234","#0c2025","#061619"][Math.min(4,Math.floor(i/3))];
    c.beginPath();
    c.ellipse(155,96+i*.18,113-i*2,16-i*.32,0,0,Math.PI*2);
    c.fill();
  }
  for(let i=0;i<60;i++) pixel(c,80+random()*149,109+random()*5,4,1,"#b7c3b3");
  for(let i=0;i<3;i++) {
    const x=125+i*30;
    line(c,x,100,x,91,"#b5c898");
    glow(c,x,91,5,"#ffc575");
  }
}

export function paintField(c, terrain, systems, danger) {
  const random=dice(1707);
  const frozen=terrain==="cryovent-whisper";
  const broken=terrain==="blackglass-breach";
  sky(c, random, frozen ? "#95e1ef" : broken ? "#ffbd91" : "#8cb9a0");
  earth(c,broken ? 257 : 62,32,broken ? 14 : 21);
  ridge(c,random,73,broken ? 34 : 21,"#203839",frozen ? "#d1f6ff" : "#96ada2",frozen ? 4 : 1);
  ridge(c,random,87,11,"#122529","#4b7166",broken ? 3 : 0);
  ridge(c,random,102,5,broken ? "#443746" : frozen ? "#466978" : "#435a52","#afbea4",2);
  if(frozen) ice(c,random);
  else if(broken) glass(c,random);
  else if(terrain==="buried-array") array(c);
  else crater(c,random);
  rocks(c,random,107,115);
  const power = systems.power ?? 0;
  const distress = danger==="critical" || power < 25 || systems.o2 < 30;
  lander(c,380,112,.95,power>25,distress);
  if(systems.o2 < 65) {
    for(let i=0;i<120;i++) {
      const dx=random()*42;
      pixel(c,401+dx,91-dx*.68+(random()-.5)*dx*.41,2,1,"#d1ffe551");
    }
  }
  rover(c,281,127,power,systems.comms);
  ridge(c,random,141,8,"#071617","#30463e",3);
  rocks(c,random,140,72);
  if(systems.comms < 40) {
    for(let j=0; j<Math.ceil((40-systems.comms)/4); j++) {
      pixel(c,random()*450,random()*128,12+random()*70,1,"#dfecdd57");
    }
  }
}
