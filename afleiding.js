'use strict';
// Vanaf het camerascherm je gang op pad sturen: een afleiding, een overval of op wacht. De politie loopt echt naar de afleiding toe.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let camLeden=2,camMenu=false,camKijk=null,lokTik=0,lokWas=false;
const camPlek=()=>camPlekken().find(p=>p.d===camKeus);
// Loopt er een afleiding, dan heeft de politie in de andere wijken geen tijd voor jou.
const lokRust=()=>G.lokBezig(state)&&world.districtAt(state.x,state.y)!==state.lok.d;
const camVrijeLeden=()=>G.werkVrij(state),camTeam=()=>camVrijeLeden().slice(0,camLeden);
const winkelWijk=b=>world.districtAt(b.x,b.y);
// Zelfde kans als waarmee de overval straks wordt uitgerekend.
const camPlus=b=>(G.lokElders(state,winkelWijk(b),state.city)?.25:0)-(camPolitie(b)&&!lokHier(winkelWijk(b))?.1:0);
const lokHier=d=>!!state.lok&&state.lok.city===state.city&&state.lok.d===d;
function camStuur(l){for(const m of l){const p=pcPed(m);if(p&&p.party)sim.unfollow(p)}camMenu=false;camSig='';camTik=0;sim.syncGang(state);refresh();save()}
function camLok(){const p=camPlek(),l=camTeam(),nee=G.lokNee(state,l.map(m=>m.id));if(nee)return notify(nee,true);G.stuurLok(state,l.map(m=>m.id),p);camKijk=null;camStuur(l);notify(l.map(m=>m.name).join(' en ')+(l.length>1?' gaan':' gaat')+' lawaai maken in '+p.d+'. Kies nu een andere wijk voor de overval!',true)}
function camKraak(b){const l=camTeam();if(!gangOverval(l.map(m=>m.id),b))return;camKijk={x:b.vx??b.x,y:b.vy??b.y,name:b.name[0].toUpperCase()+b.name.slice(1)};camStuur(l)}
function camPost(){const p=camPlek(),l=camTeam();if(!l.length)return notify('Er is nu geen ganglid vrij.');G.geefOrder(state,l.map(m=>m.id),'post',{key:null,name:p.d,x:p.x,y:p.y});camKijk=null;camStuur(l);notify(l.length+(l.length>1?' leden gaan':' lid gaat')+' op wacht in '+p.d+'.',true)}
const lokTekst=()=>{const L=state.lok;if(!L||L.city!==state.city)return '';return state.minute<L.van?'Afleiding in '+L.d+' begint over '+Math.ceil(L.van-state.minute)+' min':'Afleiding in '+L.d+' · nog '+Math.ceil(L.tot-state.minute)+' min'};
// De knoppen onder het camerabeeld.
function camOpdrachten(){if(belKijk)return belOpdrachten();if(spionKijk)return spionOpdrachten();if(!state.members.length)return [['Werf eerst gangleden','Dat doe je bij Gang',null]];const vrij=camVrijeLeden().length,n=camTeam().length,ids=camTeam().map(m=>m.id);
 if(camMenu){const w=world.businesses.filter(b=>winkelWijk(b)===camKeus&&!G.kraakNee(state,ids,b.key)).slice(0,4);return [['‹ Terug','',()=>{camMenu=false}],...overvalKeuzes(ids,camKeus,camKraak),...(w.length?w.map(b=>[b.name,'Buit ± '+money(G.kraakBuit(state,n,b.type))+' · kans '+Math.round(raakKans2(ids,b)*100)+'%'+(camPolitie(b)&&!lokHier(camKeus)?' · politie dichtbij':''),()=>camKraak(b)]):[[n<2?'Kies minstens 2 leden':'Geen winkel hier',n<2?'':'Kies een andere wijk',null]])]}
 const nee=G.lokNee(state,ids);return [['Leden: '+n,vrij+' vrij · tik voor meer of minder',vrij?()=>{camLeden=camTeam().length>=Math.min(4,vrij)?1:camTeam().length+1}:null],['Afleiding in '+camKeus,nee||'Politie gaat erheen',nee?null:camLok],['Overval in '+camKeus,n<2?'Minstens 2 leden':state.lok&&lokHier(camKeus)?'Liever een andere wijk':'Winkel, pakketbus of auto',n<2?null:()=>{camMenu=true}],['Op wacht in '+camKeus,'Ze blijven daar staan',n?camPost:null]]}
function camOpTeken(){const vak=$('camop'),l=camOpdrachten(),sig=JSON.stringify([camMenu,l.map(o=>[o[0],o[1],!o[2]])]);if(vak.dataset.sig===sig)return;vak.dataset.sig=sig;
 vak.replaceChildren(...l.map(([t,u],i)=>{const b=document.createElement('button'),a=document.createElement('strong'),c=document.createElement('small');a.textContent=t;c.textContent=u;b.append(a,c);b.disabled=!l[i][2];b.onclick=()=>{const o=camOpdrachten()[i];if(o&&o[0]===t&&o[2])o[2]();camSig='';camTik=0;camOpTeken()};return b}))}
// Agenten lopen naar de afleiding en gaan daarna weer hun gang.
function stepLok(dt){if((lokTik+=dt)<.6)return;lokTik=0;const aan=G.lokBezig(state),L=state.lok;if(aan&&!lokWas){sim.scare(L.x,L.y,90);notify('De afleiding in '+L.d+' is begonnen! De politie gaat eropaf.',true)}
 if(aan){let i=0;for(const p of sim.peds)if(p.role==='agent'&&!p.inside&&!p.ride&&!p.goneAt&&!p.uc&&!p.stopt&&!p.party&&!beleg){const k=i++;if(!p.lok){p.lok=true;p.chasing=false;p.act='gaat naar de afleiding';const h=k*2.4;sim.taak(p,world.nearestFree(L.x+Math.cos(h)*(26+k%3*12),L.y+Math.sin(h)*(26+k%3*12)),95)}}}
 else if(lokWas)for(const p of sim.peds)if(p.lok){p.lok=false;if(p.role==='agent')sim.klaar(p)}lokWas=aan}
const lokMarkers=()=>state.lok&&state.lok.city===state.city?[{x:state.lok.x,y:state.lok.y,color:'#ffb703'}]:[];
