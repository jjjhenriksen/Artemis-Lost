import {actions,advance,start} from '../src/screens/Relay.jsx';
function play(...steps){
 return steps.reduce((s,name)=>advance(s,actions(s).find(a=>a[0]===name)),start)
}
it('requires time for Earth to reply',()=>{
 expect(play('Ridge','Aim relay','Crater').delay).toBe(1);
 expect(play('Ridge','Aim relay','Depot','Crater','Enter shelter').end).toBe('Surface rescue')
})
it('requires a pressure seal and sufficient power for rendezvous',()=>{
 expect(play('Launch').end).toBe('Cabin depressurized');
 expect(play('Seal leak','Ridge','Aim relay','Depot','Fit battery','Lander','Launch').end).toBe('Orbital rendezvous')
})
