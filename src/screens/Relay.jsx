import React,{useState} from "react";
import './relay.css';

function Traverse({state}) {
 const points = [[70,135],[220,57],[384,126],[530,72]];
 const track = [0,...state.log.map(e=>sites.indexOf(e.name)).filter(i=>i>=0)];
 return <svg viewBox="0 0 600 200" className="traverse" aria-label={'Traverse: '+track.map(i=>sites[i]).join(' to ')} role="img">
   <defs>
    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
     <path d="M30 0H0V30" stroke="#244252" fill="none"/>
    </pattern>
   </defs>
   <rect width="600" height="200" fill="url(#grid)"/>
   {[[28,15,100],[302,192,88],[490,58,148],[170,132,35],[325,14,58]].map(([x,y,r])=>
    <g key={x} transform={`translate(${x},${y}) scale(1,.69)`}>
     {Array.from({length:13},(_,i)=>
      <polygon key={i} fill="none" stroke="#356073" opacity=".58" points={Array.from({length:101},(_,j)=>{
       const t=j*Math.PI/50, d=(r-i*r/17)*(1+.1*Math.sin(4*t+x)+.045*Math.cos(9*t+i*.1)+.017*Math.sin(23*t));
       return [Math.cos(t)*d,Math.sin(t)*d].join(',')
      }).join(' ')}/>)}
    </g>)}
   <polyline points={points.join(' ')} fill="none" stroke="#80a4b3" strokeDasharray="5 6"/>
   <polyline points={track.map(i=>points[i]).join(' ')} fill="none" stroke="#75f3d6" strokeWidth="3"/>
   {points.map(([x,y],i)=><g key={i} transform={`translate(${x},${y})`} fill={state.loc===i?'#ffc47b':'#d6edf7'}>
    {state.loc===i&&<circle r="17" fill="none" stroke="currentColor" className="ping"/>}
    <circle r="7" stroke="#07141c" strokeWidth="3"/>
    <text y={i%2?-24:38} textAnchor="middle" fontSize="19" fontWeight="bold" stroke="#07141c" strokeWidth="6" paintOrder="stroke">{sites[i].toUpperCase()}</text>
   </g>)}
 </svg>
}
const sites=['Lander','Ridge','Depot','Crater'];
export const start={loc:0,o2:100,power:74,comms:16,patch:false,cell:false,signal:false,delay:0,log:[],end:''};
export function actions(s){
 const options=sites.map((name,i)=>i===s.loc?null:[name,8+Math.abs(i-s.loc)*2,7,{loc:i}]).filter(Boolean);
 if(s.loc===0){
 if(!s.patch) options.push(['Seal leak',6,16,{patch:true}]);
 options.push(['Launch',4,34,{launch:true}]);
 }
 if(s.loc===1&&!s.signal) options.push(['Aim relay',6,12,{comms:98,signal:true,delay:2}]);
 if(s.loc===2&&!s.cell) options.push(['Fit battery',6,-46,{cell:true}]);
 if(s.loc===3) options.push(['Enter shelter',3,8,{shelter:true}]);
 return options;
}
export function advance(s,[name,air,watts,change]){
 const o2=s.o2-air-(s.patch?0:5),power=Math.min(100,s.power-watts);
 const delay=change.delay??Math.max(0,s.delay-1);
 const reply=s.delay===1;
 const fix=s.signal&&!delay;
 const end=o2<=0?'Oxygen depleted':power<=0?'Bus offline':change.launch?
 !s.patch?'Cabin depressurized':fix?'Orbital rendezvous':'Emergency ascent · recovery uncertain':
 change.shelter?fix?'Surface rescue':'Shelter sealed · no rescue fix':'';
 const log=[...s.log,{name,o2:Math.max(0,o2),power:Math.max(0,power),reply}];
 return {...s,...change,...log.at(-1),delay,log,end};
}
export function Panel({systems}){
 return <div className="relay-gauges">{['o2','power','comms'].map((key,i)=>{
 const v=systems[key]??0;
 return <div key={key} className={v<30?'low':''}>{['O₂','PWR','LINK'][i]} <b>{v}%</b><span><i style={{width:v+'%'}}/></span></div>
 })}</div>
}
let ctx;
function chirp(){
 if(!window.AudioContext)return;
 ctx??=new AudioContext();ctx.resume();
 const osc=ctx.createOscillator(),g=ctx.createGain();
 osc.connect(g).connect(ctx.destination);osc.frequency.value=420;g.gain.value=.025;
 g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.13);osc.start();osc.stop(ctx.currentTime+.14);
}
export default function Relay({exit}){
 const [s,set]=useState(start),[audio,sound]=useState(false);
 const fix=s.signal&&!s.delay;
 return <main className="relay"><article>
 <header><span>ARTEMIS LOST　/　REMASTERED</span><button aria-pressed={audio} onClick={()=>{if(!audio)chirp();sound(!audio)}}>Audio {audio?'on':'off'}</button>{exit&&<button onClick={exit}>Menu</button>}</header>

 <h1>Dark side relay</h1>
 <Panel systems={s}/><div className="station"><section><Traverse state={s}/>
 <div aria-live="polite"><h2>MET +{s.log.length*4} MIN　/　{sites[s.loc]}</h2>
 <p>{s.end||'Aim the relay at Ridge. Wait two orders for Earth’s fix, then enter the Crater shelter or launch from the sealed Lander.'}</p>
 <strong>{s.patch?'Hull sealed':'Leak −5 O₂ per order'}　·　{fix?'Earth: coordinates locked':s.delay?'Awaiting Earth · '+s.delay+' orders':'No fix'}</strong></div>
 </section><aside>{!s.end&&<>
<h2>Issue order</h2> <div className="relay-choices">{actions(s).map(a=><button key={a[0]} onClick={()=>{if(audio)chirp();set(advance(s,a))}}>{a[0]}<small>−{a[1]+(s.patch?0:5)} O₂ / {a[2]<0?'+':'−'}{Math.abs(a[2])} PWR</small></button>)}</div><h2>Crew channel</h2> <div className="relay-crew"><p>ENG / {s.patch?'Hull stable. Save 34 power for ascent.':'Seal the cabin before we fly.'}</p><p>NAV / {!s.signal?'Go straight to the ridge. Aim the relay.':!fix?'Use the delay to reposition.':'Crater shelter needs just 8 power.'}</p><p>MED / {s.o2<40?'Air critical. Take the shortest route.':'I’d shelter rather than risk ascent.'}</p><p>CDR / {s.cell?'Reserve fitted. No second battery.':'Depot has a spare cell. Worth the detour?'}</p></div>
</>}
 </aside></div><h2>Flight recorder</h2>{!s.log.length&&<p>Awaiting first order.</p>}
 {s.log.map((e,i)=><div key={i} className="relay-entry">{String(i+1).padStart(2,'0')}　{e.name} {e.reply?' / Earth replied':''}<span>{e.o2} O₂ · {e.power} PWR</span></div>)}
 <button onClick={()=>set(start)}>Restart drill</button>
 </article></main>
}
