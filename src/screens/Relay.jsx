import React,{useState} from "react";
import './relay.css';

export function Horizon(){
 return <svg className="horizon" viewBox="0 0 600 200" aria-hidden="true" shapeRendering="crispEdges">
 <defs><pattern id="dust" width="37" height="17" patternUnits="userSpaceOnUse"><path d="M2 3h4v1H2M28 11h2v2h-2" fill="#c3cbcc" opacity=".4"/></pattern></defs>
 <rect width="600" height="200" fill="#071119"/>
 {Array.from({length:147},(_,i)=><rect key={i} x={(i*i*17+i*31)%599} y={(i*37)%135} width={i%8?1:2} height="1" fill="#fff"/>)}
 <g className="earth"><circle cx="448" cy="65" r="43" fill="#90e6dd"/><path fill="#328697" d="M410 49h29v7h18v11h-12v8h-12v16h-8V70h-15zM443 25h17v9h14v12h-31z"/><path d="M422 35h26m-38 26h37m-11 22h38" stroke="#faf6df" strokeWidth="4"/><path d="M454 22a43 43 0 0 1-22 83Q493 81 454 22" fill="#143043"/></g>
 <path fill="#566471" d="M0 89l52 31 66-12 57 34 88-31 63 16 38-24 66 30 97-52 73 33v86H0"/>
 <path fill="#adb5b3" d="M0 89l52 31-20-4zm118 19 57 34-34-10zm245-5 67 30-41-9zm164-22 73 33-54-12 12 12z"/>
 <path fill="#273741" d="M0 136l89-18 124 30 133-14 114 6 140-21v81H0"/>
 <path fill="#75848a" d="M0 155l180-12 102 15 174-15 144 25v32H0"/>
 <path fill="#182935" d="M0 165l156 14 127-21-52 23 231-10 138-3v32H0"/>
 <rect y="153" width="600" height="47" fill="url(#dust)"/>
 <g transform="translate(120 78)" stroke="#ebeee2" strokeWidth="3" fill="none"><path d="M-49 83l35-47h28l35 47m-105 0h16m80 0h16M0 20V-9m0 10 17-13"/><path fill="#f2a450" stroke="#1a2934" d="M-28 38h56v24h-56z"/><path fill="#cbd3cb" d="M-19 38V19L-8 8H9l10 11v19Z"/><path stroke="#10232c" strokeWidth="8" d="M-15 24h11m8 0h11M0 39v23"/><circle className="beacon" cy="-10" r="3" fill="#ff7642" stroke="none"/></g>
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
 <Horizon/>
 <h1>Dark side relay</h1>
 <Panel systems={s}/>
 <div aria-live="polite"><h2>MET +{s.log.length*4} MIN　/　{sites[s.loc]}</h2>
 <p>{s.end||'Four crew. One leaking lander. Get a rescue fix from Earth, then reach shelter or launch.'}</p>
 <strong>{s.patch?'Hull sealed':'Leak −5 O₂ per order'}　·　{fix?'Earth: coordinates locked':s.delay?'Awaiting Earth · '+s.delay+' orders':'No fix'}</strong></div>
 {!s.end&&<>
 <div className="relay-crew"><p>ENG / {s.patch?'Hull stable. Save 34 power for ascent.':'Seal the cabin before we fly.'}</p><p>NAV / {!s.signal?'Go straight to the ridge. Aim the relay.':!fix?'Use the delay to reposition.':'Crater shelter needs just 8 power.'}</p><p>MED / {s.o2<40?'Air critical. Take the shortest route.':'I’d shelter rather than risk ascent.'}</p><p>CDR / {s.cell?'Reserve fitted. No second battery.':'Depot has a spare cell. Worth the detour?'}</p></div>
 <div className="relay-choices">{actions(s).map(a=><button key={a[0]} onClick={()=>{if(audio)chirp();set(advance(s,a))}}>{a[0]}<small>−{a[1]+(s.patch?0:5)} O₂ / {a[2]<0?'+':'−'}{Math.abs(a[2])} PWR</small></button>)}</div></>}
 <h2>Flight recorder</h2>
 {s.log.map((e,i)=><div key={i} className="relay-entry">{String(i+1).padStart(2,'0')}　{e.name} {e.reply?' / Earth replied':''}<span>{e.o2} O₂ · {e.power} PWR</span></div>)}
 <button onClick={()=>set(start)}>Restart drill</button>
 </article></main>
}
