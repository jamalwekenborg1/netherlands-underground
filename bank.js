'use strict';
// Banken met een kluis, een geldwagen die steeds naar een andere bank rijdt, en de missie De Bankkraak.
// Alles is spelmatig (naald in het groen, volgen en vluchten). Wordt vóór game.js geladen.
let geld={v:null,van:null,naar:null,stop:0,klem:0,t:0,volg:0,uit:0};
const bankNaam=k=>{const b=world.banken.find(b=>b.key===k);return b?b.name:'de bank'};
const geldwagen=()=>geld.v&&sim.vehicles.includes(geld.v)?geld.v:null;
const roofHier=()=>state.roof&&state.roof.city===state.city?state.roof:null;
const bankTeam=()=>state.wapen!==null||partyOf().length>0||vermomd()&&state.vermom.aan==='bewaker';
const GEEN_TEAM='Pak een wapen, neem je gang mee of vermom je als bewaker.';
// --- De geldwagen ---
function geldKies(){const l=world.banken.filter(b=>b!==geld.van);geld.naar=l[Math.floor(Math.random()*l.length)];sim.setGoal(geld.v,geld.naar)}
function geldStart(){if(world.banken.length<2)return;const l=world.banken.filter(b=>dist(b,state)>250),b=(l.length?l:world.banken)[Math.floor(Math.random()*(l.length||world.banken.length))],v=sim.pilot('geldwagen',b.x,b.y);if(!v)return;Object.assign(v,{id:7001,throttle:1});geld={v,van:b,naar:null,stop:0,klem:0,t:0,volg:geld.volg,uit:0,lading:G.geldLading()};geldKies()}
function stepGeldwagen(dt){const v=geldwagen();if(!v){if((geld.uit+=dt)>2){geld.uit=0;geldStart()}return}
 if(safe&&safe.geldwagen||geld.klem>0){geld.klem=Math.max(0,geld.klem-dt);v.throttle=0;return}
 if(geld.stop>0){v.throttle=0;if((geld.stop-=dt)<=0){geld.van=geld.naar;geld.t=0;geldKies();v.throttle=1;const r=roofHier();if(r&&(r.stap===1||r.stap===2))notify('De geldwagen vertrekt naar '+geld.naar.name+'.')}return}
 v.throttle=1;geld.t+=dt;if(v.arrived&&v.v<4){geld.stop=16;G.bankStort(state,geld.naar.key,geld.lading);geld.lading=G.geldLading();return}
 // Loopt hij ergens vast, dan begint hij opnieuw zodra je hem niet ziet.
 if(geld.t>200&&dist(v,state)>500)sim.unpilot(v)}
const geldWaar=()=>{const v=geldwagen();return !v?'Vertrekt zo':geld.stop>0?'Staat nu bij '+geld.naar.name:geld.klem>0?'Staat klem':'Rijdt nu naar '+geld.naar.name};
function geldBeroof(){if(!bankTeam())return notify(GEEN_TEAM,true);klus('Geldwagen openen',3,()=>{const v=geldwagen();if(!v||state.jail||state.zaak)return;const n=G.geldRoof(state,geld.lading),r=roofHier();geld.lading=0;geld.klem=4;if(r&&r.stap===2){G.roofStap(state);notify('Je hebt '+money(n)+' en de sleutelkaart! Schud de politie af en ga dan naar '+bankNaam(r.key)+'.',true)}else notify('Je pakt '+money(n)+' uit de geldwagen. Wegwezen!',true);startChase(2);refresh();panel();save()});
 safe.vrij=true;safe.geldwagen=true;safe.width=20+Math.min(4,partyOf().length)*2;safe.mis=()=>{geld.klem=0;geld.stop=Math.min(geld.stop,.1);G.addHeat(state,30);notify('Het alarm van de geldwagen gaat af!',true);startChase(1);save()}}
// --- De kluis van de bank ---
function bankKamer(){const n=NURoom.pand('bank',{seed:room.seed,name:room.name,kas:G.bankKas(state,room.key)});Object.assign(n,{key:room.key,tabblad:room.tabblad,own:false,seed:room.seed,buit:null,klok:45,px:room.px,py:room.py});room=n}
function bankBinnen(q){if(!room||room.soort!=='bank'||!q||q.id!=='kluis')return null;const r=roofHier(),hier=r&&r.key===room.key,n=G.bankKas(state,room.key);
 if(hier&&r.stap===0)return {label:'Bekijk de kluis',run(){G.roofStap(state);notify('Drie sloten met een kaartlezer. De bewakers van de geldwagen hebben zo’n sleutelkaart: volg de wagen.',true);refresh();panel();save()}};
 if(n<1)return {label:'De kluis is leeg',run(){notify('De kluis is leeg. De geldwagen brengt straks nieuw geld.')}};
 if(!G.crook(state))return {label:'De kluis',run(){notify('In de kluis ligt '+money(n)+'. Alleen personeel mag erin.')}};
 if(hier&&r.stap<3)return {label:'De kluis',run(){notify('Voor de missie heb je eerst de sleutelkaart uit de geldwagen nodig.')}};
 const kaart=hier&&r.stap===3;return {label:(kaart?'Open met sleutelkaart':'Kraak de kluis')+' · '+money(n+(kaart?G.ROOF_BONUS:0)),run(){if(!kaart&&!bankTeam())return notify(GEEN_TEAM,true);klus('Bankkluis',kaart?4:5,()=>{const key=room.key;
   if(kaart){const l=world.homes.filter(h=>dist(h,state)>700&&dist(h,state)<1500),h=l[Math.floor(Math.random()*l.length)]||world.homes[0];const m=G.roofKluis(state,h);notify('De kluis is open! Breng '+money(m)+' naar de schuilplaats.',true)}else notify('Gekraakt! Je hebt '+money(G.bankRoof(state,key))+'. Ren naar buiten!',true);bankKamer();refresh();panel();save()});
  safe.width=(kaart?22:17)+Math.min(4,partyOf().length)*2;safe.mis=()=>{state.heat=Math.max(state.heat,70);vermomWeg();notify('Het slot blokkeert en het alarm gaat af. Wegwezen!',true);save()}}}}
// --- Missie De Bankkraak ---
function roofStart(){if(!G.crook(state))return notify('In deze rol kan dat niet.');const b=[...world.banken].sort((a,c)=>dist(a,state)-dist(c,state))[0];if(!b||!G.startRoof(state,b))return notify('Je bent al met een bankkraak bezig.');geld.volg=0;nav=null;lastRoute=0;notify('De Bankkraak begint. Ga naar '+b.name+' en bekijk de kluis.',true);refresh();save()}
function stepBank(dt){stepGeldwagen(dt);if(safe&&safe.geldwagen&&(state.jail||state.zaak||room))stopSafe();const r=roofHier();if(!r)return;const v=geldwagen();
 if(r.stap===1&&v&&!room&&!state.jail&&!state.zaak&&dist(v,state)<330){geld.volg=Math.min(100,geld.volg+dt*5);if(geld.volg>=100){G.roofStap(state);notify('Je kent nu de route. Beroof de geldwagen als hij bij een bank stopt, of klem hem met je auto.',true);refresh();panel();save()}}
 if(r.stap===4&&!room&&!state.zaak&&!state.jail&&dist(r.hide,state)<62){if(chase){if(!me.wacht||elapsed>me.wacht){me.wacht=elapsed+6;notify('Schud eerst de politie af!')}return}const q=G.klaarRoof(state);notify('De Bankkraak is gelukt! '+money(q.buit)+(q.pot?', waarvan '+money(q.pot)+' in de gangpot':'')+' en 8 reputatie.',true);state.heat=Math.min(state.heat,30);refresh();panel();save()}}
function bankContext(){if(ride||room||safe||siege||heist||beleg||state.job||state.jail||state.zaak||me.under)return null;
 const v=geldwagen();if(v&&G.crook(state)&&geld.lading>0){const d=dist(v,state);if(state.vehicle){if(d<75&&geld.stop<=0&&geld.klem<=0&&me.speed>5)return {label:'Klem de geldwagen',run(){geld.klem=25;notify('De geldwagen staat klem! Stap uit en maak hem open.',true)}}}else if(d<52&&v.v<6&&(geld.stop>0||geld.klem>0)&&!world.banken.some(b=>dist(b,state)<d&&dist(b,state)<30))return {label:'Beroof de geldwagen · '+money(geld.lading),run:geldBeroof}}
 return null}
// De deur van de bank: alleen als er geen ander pand dichterbij is.
function bankDeur(){const b=world.banken.find(b=>dist(b,state)<45);return b&&!(estate&&dist(estate,state)<dist(b,state))?{label:'Ga naar binnen · '+b.name,run(){goPand(b,'bank','shop');if(room)bankKamer()}}:null}
function bankMarkers(){const r=roofHier();if(!r||room||state.job)return null;if(r.stap===4)return [{x:r.hide.x,y:r.hide.y,color:'#64e3bb',text:'Schuilplaats'}];const v=geldwagen();if(r.stap===1||r.stap===2)return v?[{x:v.x,y:v.y,moving:true,color:'#7fe0a0',text:'Geldwagen'}]:null;const b=world.banken.find(b=>b.key===r.key);return b?[{x:b.x,y:b.y,color:'#ffd95a',text:b.name}]:null}
function bankHint(){const r=roofHier();if(room&&room.soort==='bank'){if(r&&r.key===room.key&&(r.stap===0||r.stap===3))return 'De kluis staat achterin: loop rechts langs de balie';if(r&&r.stap===4)return 'Naar buiten met het geld! Ga naar de groene mat';return 'Balie: je rekening · achterin: de kluis · groene mat: naar buiten'}if(!r||room||state.job)return '';return ['Bankkraak: ga naar '+bankNaam(r.key)+' en bekijk de kluis','Bankkraak: blijf bij de geldwagen om de route te leren','Bankkraak: beroof de geldwagen bij een bank, of klem hem met je auto','Bankkraak: ga met de sleutelkaart naar '+bankNaam(r.key),chase?'Bankkraak: schud de politie af':'Bankkraak: breng het geld naar de schuilplaats'][r.stap]}
function bankBalk(){const r=roofHier();if(!r||r.stap!==1||beleg||heist||siege||chase||room)return;const v=geldwagen();$('siege').hidden=false;$('siegebar').style.width=geld.volg+'%';$('siegetext').textContent=v&&dist(v,state)<330?'Route leren · '+Math.round(geld.volg)+'%':'Ga dichter bij de geldwagen'}
function bankPaneel(){sub('Banken en geldwagen');const r=state.roof;
 item('De Bankkraak',r?r.city!==state.city?'Bezig in '+r.city:bankHint()||'Stap '+(r.stap+1)+' van 5':'Verken de kluis, volg de geldwagen, pak de sleutelkaart en kraak de bank · '+money(G.ROOF_BONUS)+' extra',r?'Stop':'Start',()=>{if(!r)return roofStart();state.roof=null;notify('Je stopt met de Bankkraak.')},!r&&!G.crook(state)||!world.banken.length);
 const v=geldwagen();if(v)item('Geldwagen',geldWaar()+(geld.lading?' · '+money(geld.lading)+' aan boord':' · leeg'),nav&&nav.ped===v?'Stop route':'Volg',()=>{nav=nav&&nav.ped===v?null:{key:'geldwagen',ped:v,x:v.x,y:v.y,color:'#7fe0a0',text:'Geldwagen'};lastRoute=0});
 for(const b of world.banken)item(b.name,'In de kluis: '+money(G.bankKas(state,b.key)),nav&&nav.key===b.key?'Stop route':'Route',()=>kaartRoute({key:b.key,x:b.x,y:b.y,soort:'bank',name:b.name}))}
