import { memo, useEffect, useRef } from "react";
import { antenna, dice, earth, glow, lander, line, pixel, ridge, rocks, sky } from "./lunar/landscape.js";

function paint(c) {
  const random = dice(7129);
  sky(c, random, "#93cb99");
  earth(c, 454, 61, 43);
  ridge(c,random,119,26,"#354f45","#b4c7ab",1);
  ridge(c,random,136,17,"#20372c","#677f67",5);
  ridge(c,random,152,4,"#516957","#cedcc0",2);
  // Small tracking array, wheel tracks and long, low-angle shadows.
  for(const x of [519,540]) {
    line(c,x,153,x,131,"#12251c",2);
    line(c,x,137,x-8,153,"#a6bba2");
    antenna(c,x,133,-.8,.65);
  }
  for(const offset of [0,13]) {
    for(let j=0;j<26;j++) {
      pixel(c,402+offset+Math.floor(j*j*.12),153+j,6,1,"#162924");
    }
  }
  rocks(c,random,150,112);
  lander(c,337,165,1.13);
  ridge(c,random,187,10,"#081b15","#354f42",2);
  rocks(c,random,187,58);
  glow(c,325,73,4,"#ff9a48");
}

export default memo(function LunarVista() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return;
    const c = ref.current.getContext("2d");
    if (c) paint(c);
  }, []);
  return <canvas aria-hidden="true" ref={ref} width="600" height="200" className="lunar-vista" />;
});
