'use strict';
// Manieren van overvallen voor je gang: een winkel, een pakketbus of een auto, en eventueel verkleed als nep-agent.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let nepAgent=false;
const RAAK_NAAM={pakketbus:'Pakketbus',auto:'Auto'},BUS_KLEUR='#e08a2c';
// De wijk met de minste politie; waar een afleiding loopt kies je liever niet.
const rustigeWijk=()=>camPlekken().map(p=>({d:p.d,n:camPolitie(p)+(lokHier(p.d)?99:0)})).sort((a,b)=>a.n-b.n)[0].d;
// De camera kijkt schuin van voren: staat er een huis tussen, dan zie je het doelwit niet.
const camZicht=(x,y)=>{for(let t=10;t<=90;t+=8)if(world.buildings.some(b=>x+t>b.x&&x+t<b.x+b.w&&y+t>b.y&&y+t<b.y+b.h))return false;return true};
// Een doelwit staat geparkeerd langs de weg in de gekozen wijk.
function raakDoel(soort,d){let nood=null;const l=world.homes.filter(h=>world.districtAt(h.x,h.y)===d);for(let i=0;i<60&&l.length;i++){const h=l[Math.floor(Math.random()*l.length)],q=sim.lane(h.x,h.y),n=dist(q,h);if(n<15||(sim.straat||[]).some(e=>dist(e,q)<45))continue;const auto=['auto','auto','stads','stads','luxe','sport'][Math.floor(Math.random()*6)];
  const b={key:state.city+':'+soort+'-'+Math.round(h.x)+'-'+Math.round(h.y),type:soort,auto,kleur:soort==='auto'?G.vehicles[auto].color:BUS_KLEUR,name:(soort==='auto'?'de auto':'de pakketbus')+' in '+d,x:h.x,y:h.y,vx:q.x+(h.x-q.x)*13/n,vy:q.y+(h.y-q.y)*13/n,va:q.a};if(camZicht(b.vx,b.vy))return b;nood=nood||b}
 return nood}
const raakKans2=(ids,b)=>G.kraakKans(state,ids,camPlus(b)+(nepAgent?G.NEP_PLUS:0));
// Stuur leden op een overval. Geeft het doelwit terug, of null.
function gangOverval(ids,b){if(!b){notify('Hier staat nu niets. Kies een andere wijk.');return null}const nee=G.kraakNee(state,ids,b.key);if(nee){notify(nee,true);return null}const kans=raakKans2(ids,b),n=G.kraakTeam(state,ids).slice(0,4).length;if(!G.stuurKraak(state,ids,b,camPlus(b),nepAgent))return null;
 for(const id of ids){const m=state.members.find(m=>m.id===id),p=m&&pcPed(m);if(p&&p.party)sim.unfollow(p)}sim.syncGang(state);notify(n+' leden'+(nepAgent?', verkleed als agent,':'')+' overvallen '+b.name+'. Kans '+Math.round(kans*100)+'%.',true);refresh();save();return b}
const nepTekst=()=>['Nep-agent: '+(nepAgent?'aan':'uit'),nepAgent?'+15% kans, maar meer aandacht als het misgaat':'Verkleed je gang als politie',()=>{nepAgent=!nepAgent}];
const buitTekst=(ids,b)=>b.type==='auto'?'De auto komt in je garage':'Buit ± '+money(G.kraakBuit(state,Math.max(1,ids.length),b.type));
// Dezelfde keuzes voor de camera en de gangcomputer.
function overvalKeuzes(ids,d,gaan){const w=d||rustigeWijk(),p=camPlekken().find(p=>p.d===w),k=t=>{const b={type:t,x:p.x,y:p.y};return [RAAK_NAAM[t]+' in '+w,buitTekst(ids,b)+' · kans '+Math.round(raakKans2(ids,b)*100)+'%',ids.length<2?null:()=>gaan(raakDoel(t,w))]};return [nepTekst(),k('pakketbus'),k('auto')]}
// In het tabblad Gang: met één tik op pad, ook zonder camera of computer.
function overvalPaneel(){if(!state.members.length)return;sub('Stuur je gang op overval');const vrij=G.werkVrij(state),team=vrij.slice(0,4),ids=team.map(m=>m.id),weg=ids.length<2;text(weg?'Je hebt minstens 2 vrije leden nodig.':team.length+' leden gaan zonder jou. Er zit geen wachttijd meer tussen overvallen.');const n=nepTekst();item(n[0],n[1],nepAgent?'Zet uit':'Zet aan',n[2]);
 for(const [t,u,f] of overvalKeuzes(ids,null,b=>gangOverval(ids,b)).slice(1))item(t,u,'Stuur',f||(()=>{}),weg);
 const b=world.businesses.filter(b=>!G.kraakNee(state,ids,b.key)&&winkelWijk(b)).sort((a,b)=>G.kraakBuit(state,1,b.type)-G.kraakBuit(state,1,a.type))[0];if(b)item(b.name,buitTekst(ids,b)+' · kans '+Math.round(raakKans2(ids,b)*100)+'%','Stuur',()=>gangOverval(ids,b),weg)}
// De bus of auto staat echt op straat zolang de overval duurt, en nep-agenten zien eruit als agenten.
let raakTik=0;function stepOverval(dt){if((raakTik+=dt)<.4)return;raakTik=0;const l=new Map();for(const m of state.members){const t=m.task,k=t&&t.kind==='kraak';const p=pcPed(m);if(p)p.vermomd=!!(k&&t.nep);if(k&&t.city===state.city&&RAAK_NAAM[t.type]&&Number.isFinite(t.vx))l.set(t.key,{id:t.key,type:t.type==='auto'?t.auto:'pakketbus',kleur:t.kleur,x:t.vx,y:t.vy,a:t.va})}sim.doelen=[...l.values()]}
