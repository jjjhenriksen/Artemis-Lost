import React,{useState} from "react";
import './relay.css';

import Traverse from "../components/Traverse.jsx";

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
 <Panel systems={s}/><div className="station"><section><Traverse state={s} sites={sites}/>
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
