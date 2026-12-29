'use strict';
// Deurbelcamera's bij je eigen panden: ophangen als missie, live meekijken, een melding vóór een inval en je gang erop af sturen.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let belDoel=null,belKijk=null,belGemeld=null,belTeam=null,belTik=0;
const BEL_KLEUR='#6fd3ff';
const belPanden=()=>[...world.estates.filter(e=>state.properties[e.key]),...world.businesses.filter(b=>state.businesses[b.key]&&isNacht(b))].map(e=>({key:e.key,x:e.x,y:e.y,name:(state.properties[e.key]||state.businesses[e.key]).name||e.name}));
const belHangt=()=>belPanden().filter(p=>state.bellen[p.key]||state.properties[p.key]&&(G.camMuur(state,state.city)||G.hondWaakt(state,p.key))),belOver=()=>belPanden().filter(p=>!state.bellen[p.key]);
// Plek van een pand, ook als het in een andere stad staat.
function belPlek(q){const w=q.city===state.city?world:NUWorld.get(q.city,G.cities),e=[...w.estates,...w.businesses].find(e=>e.key===q.key);return e?{x:e.x,y:e.y}:null}
const belHier=()=>state.dreiging&&state.dreiging.city===state.city?state.dreiging:null;
// --- Missie: ophangen ---
function belWijs(p){belDoel=p?p.key:null;nav=p?{key:'bel-'+p.key,x:p.x,y:p.y,color:BEL_KLEUR,text:'Deurbel · '+p.name}:null;lastRoute=0}
function belVolgende(){belWijs(belOver().sort((a,b)=>dist(a,state)-dist(b,state))[0]||null)}
function belStart(){if(!belPanden().length)return notify('Koop eerst een huis of ander pand.');belVolgende();notify('Hang bij elk pand een deurbelcamera op. Volg de blauwe stippen.',true)}
function belContext(){if(!belDoel||!camVrij()||safe)return null;const p=belOver().find(p=>p.key===belDoel);if(!p){belDoel=null;return null}if(dist(p,state)>46)return null;if(state.vehicle)return me.speed<60?{label:'Stap uit bij je deur',run:exit}:null;return {label:'Hang deurbel op · '+(state.kit.belset?'op zak':money(G.BEL_PRIJS)),run(){belHang(p)}}}
function belHang(p){if(!state.kit.belset&&state.money<G.BEL_PRIJS){belWijs(null);return notify('Je hebt '+money(G.BEL_PRIJS)+' nodig.')}klus('Deurbel ophangen',3,()=>{if(!G.hangBel(state,p.key))return;const klaar=!belOver().length&&G.belBeloning(state);belVolgende();notify(klaar?'Missie geslaagd! Al je panden hebben een deurbelcamera. Je krijgt '+money(klaar)+' en 3 reputatie.':'Deurbel hangt bij '+p.name+'! Je krijgt nu een melding als er politie aankomt.',true);refresh();panel();save()});safe.vrij=true;safe.width=25;safe.mis=()=>notify('De schroef valt. Probeer het nog eens.')}
// --- Politie die je pand verkent ---
function belTeamWeg(){if(!belTeam)return;if(belTeam.sim===sim){if(belTeam.auto)sim.unpilot(belTeam.auto);for(const p of belTeam.l)if(sim.peds.includes(p)){sim.klaar(p);p.goneAt=sim.time+12}}belTeam=null}
function belTeamKomt(q,p){belTeam={q,sim,l:[],auto:null};const l=world.homes.filter(h=>dist(h,p)>170&&dist(h,p)<330);for(let i=0;i<2;i++){const h=l[Math.floor(Math.random()*l.length)]||p,a=sim.figuur('agent',h,{act:'verkent je pand',verkent:true,name:G.firstNames[Math.floor(Math.random()*G.firstNames.length)]});sim.taak(a,world.nearestFree(p.x+(i?20:-20),p.y+10),42);belTeam.l.push(a)}
 const h=world.homes.filter(h=>dist(h,p)>260&&dist(h,p)<600)[0];if(h){const v=sim.pilot('politie',h.x,h.y);if(v){Object.assign(v,{id:7030,throttle:.6});sim.setGoal(v,p);belTeam.auto=v}}}
function belVraag(q){const n=Math.min(3,G.werkVrij(state).length),p=belPlek(q);
 vraag('Deurbel · '+q.name+(q.city===state.city?'':' in '+q.city),'Er lopen agenten rond bij je deur. Misschien komt er een inval! Je hebt ongeveer '+belSec(q)+' tellen.',[[q.city===state.city?'Kijk live mee':'Dit pand is in een andere stad',()=>openBel(q.key),q.city!==state.city],[n?'Stuur '+n+' gangleden erheen':'Geen ganglid vrij',()=>belStuur(q,n),!n],['Ik ga zelf · toon route',()=>{if(p)belRoute(q,p)},q.city!==state.city],['Negeer de melding',()=>{}]])}
const belSec=q=>Math.ceil(Math.max(0,q.tot-state.minute)/2);
function belRoute(q,p){nav={key:q.key,x:p.x,y:p.y,color:'#ff9b7a',text:q.name};lastRoute=0}
function belStuur(q,n=1){const p=belPlek(q);if(!p||state.dreiging!==q)return;const l=G.belGang(state,n,p);if(!l.length)return notify('Er is nu geen ganglid vrij.');for(const m of l){const c=pcPed(m);if(c&&c.party)sim.unfollow(c)}sim.syncGang(state);camSig='';notify(l.map(m=>m.name).join(', ')+(l.length>1?' bewaken ':' bewaakt ')+q.name+'. Kans dat de politie doorrijdt: '+Math.round(G.belKans(state)*100)+'%.',true);refresh();save()}
function stepBel(dt){const q=state.dreiging;if(!q&&!belTeam)return;if((belTik+=dt)<.3)return;belTik=0;if(belTeam&&(belTeam.q!==q||belTeam.sim!==sim))belTeamWeg();if(!q)return;
 if(state.jail)q.tot+=.6;if(!belTeam&&belHier()){const p=belPlek(q);if(p)belTeamKomt(q,p)}
 if(belGemeld!==q&&!belegBezet()&&!chase&&!camOpen){belGemeld=q;belVraag(q)}}
// --- Live meekijken: zelfde scherm als de stadscamera's ---
function openBel(key){const p=belHangt().find(p=>p.key===key);if(!p)return;if(kaartOpen)sluitKaart();if(pcOpen)sluitPc();if(foonOpen)sluitFoon();belKijk=key;belGemeld=state.dreiging||belGemeld;camOpen=true;camSig='';camTik=0;camMenu=false;camKijk={x:p.x,y:p.y,name:p.name};if(!camView)camView=NURender.create($('cambeeld'));keys.clear();stick.x=stick.y=0;document.body.classList.add('wide');$('cam2').hidden=false}
const belPolitie=p=>sim.peds.filter(q=>q.role==='agent'&&!q.inside&&!q.ride&&!q.goneAt).map(q=>dist(q,p)).filter(d=>d<330).sort((a,b)=>a-b);
function belTeken(){const p=belHangt().find(p=>p.key===belKijk);if(!p)return sluitCam();const l=belPolitie(p),q=state.dreiging&&state.dreiging.key===p.key?state.dreiging:null;$('camlive').textContent='● DEURBEL · '+p.name+' · '+klok()+' · '+(l.length?l.length+(l.length>1?' agenten':' agent')+' · dichtste op '+Math.round(l[0]/5.45)+' m':'niemand van de politie te zien')+(q?' · mogelijke inval over '+belSec(q)+' tellen':'');$('camlive').classList.toggle('alarm',!!q||l.length>0);
 const b=belHangt().slice(0,8),sig='bel'+JSON.stringify([belKijk,b.map(p=>[p.key,belPolitie(p).length])]);if(sig===camSig)return;camSig=sig;$('camkies').replaceChildren(...b.map(p=>{const n=belPolitie(p).length,k=document.createElement('button');k.textContent=p.name+(n?' · '+n+' politie':' · rustig');k.className=(p.key===belKijk?'active':'')+(n?' alarm':'');k.onclick=()=>openBel(p.key);return k}))}
function belOpdrachten(){const q=state.dreiging&&state.dreiging.key===belKijk?state.dreiging:null,p=belHangt().find(p=>p.key===belKijk),w=G.opWacht(state,belKijk),n=G.werkVrij(state).length;if(!p)return [];
 const stuur=k=>()=>q?belStuur(q,k):belWacht(p,k);return [['Stuur 1 ganglid',w+' op wacht · '+n+' vrij',n?stuur(1):null],['Stuur '+Math.max(2,Math.min(4,n))+' gangleden',q?'Kans dat de politie doorrijdt nu '+Math.round(G.belKans(state)*100)+'%':'Ze bewaken de deur',n>1?stuur(Math.min(4,n)):null],['Ik ga erheen','Toon de route',()=>{sluitCam();belRoute(p,p)}]]}
function belWacht(p,n){const l=G.werkVrij(state).slice(0,n);G.geefOrder(state,l.map(m=>m.id),'post',{key:p.key,name:p.name,x:p.x,y:p.y});camStuur(l);notify(l.length+(l.length>1?' leden bewaken ':' lid bewaakt ')+p.name+'.',true)}
// --- Knop, tekst en paneel ---
const belKnop=()=>state.dreiging&&!camOpen&&!belegBezet()&&!chase?{label:'Deurbel · '+belSec(state.dreiging),run(){belVraag(state.dreiging)}}:null;
function belKnopTeken(){const k=belKnop();$('belknop').hidden=!k;if(k&&$('belknop').textContent!==k.label)$('belknop').textContent=k.label}
function belHint(){const q=state.dreiging;if(q)return 'Mogelijke inval bij '+q.name+' · tik op Deurbel';const p=belDoel&&belOver().find(p=>p.key===belDoel);return p&&!room?'Deurbelcamera: ga naar '+p.name:''}
const belMarkers=()=>{const q=belHier(),p=q&&belPlek(q);return p?[{x:p.x,y:p.y,color:'#ff9b7a'}]:[]};
function belPaneel(){sub('Deurbelcamera’s');const over=belOver(),op=belHangt(),q=state.dreiging;if(q)item('Mogelijke inval bij '+q.name,'Nog '+belSec(q)+' tellen · '+G.opWacht(state,q.key)+' gangleden op wacht','Bekijk',()=>belVraag(q),belegBezet());
 if(!over.length&&!op.length)return item('Slimme deur','Koop een pand en hang er een deurbelcamera op','Naar Bezit',()=>setTab('estate'));
 if(over.length)item('Missie: Slimme deur',op.length+' van '+(op.length+over.length)+' panden klaar · '+money(G.BEL_PRIJS)+' per deurbel'+(state.belKlaar?'':' · beloning '+money(G.BEL_LOON)),belDoel?'Stop':'Start',()=>belDoel?belWijs(null):belStart());
 for(const p of op)item('✓ '+p.name,G.opWacht(state,p.key)?G.opWacht(state,p.key)+' gangleden op wacht':'Geeft een melding vóór een inval','Kijk live',()=>openBel(p.key));
 for(const p of over.slice(0,6))item(p.name,'Nog geen deurbel',belDoel===p.key?'Stop route':'Route',()=>belWijs(belDoel===p.key?null:p))}
