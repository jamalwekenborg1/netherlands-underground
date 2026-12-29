'use strict';
// Team Havik: het speciale team van de politie (verzonnen). Ze komen bij grote invallen en lange achtervolgingen.
// Werk je zelf bij de politie, dan geef jij leiding aan het team. Wordt vóór game.js geladen.
const HAVIK_KLEUR='#14181f',HAVIK_MOED=5;
let inzet=null;
const havikAgent=e=>Object.assign(e,{havik:true,vest:true,schild:true,moed:HAVIK_MOED,max:HAVIK_MOED,act:'Team Havik'});
// Een schild vangt klappen op tot het breekt.
function havikRaak(e){if(e.schild&&e.moed<=2){e.schild=false;if(e.vijand)notify('Het schild van '+(e.name||'de agent')+' breekt!')}}
// Bij aankomst roepen ze door een megafoon: je gang schrikt even.
function havikKomt(){notify('Team Havik is er! Ze hebben schilden, zijn sneller en je gang schrikt even. Blijf schieten tot het schild breekt.',true);for(const q of partyOf())q.uit=Math.max(q.uit||0,elapsed+3)}
// --- Achtervolging: snelle zwarte bus, wegversperringen en ze raken je minder snel kwijt ---
function havikJacht(dt){const c=chase;if(!c||c.stop)return;
 if(!c.havik){if(!c.stoor&&(c.t>25&&state.heat>=80||c.t>50)&&!room&&!me.under){c.havik={blok:9};for(let i=0;i<2;i++)havikBus();notify('Team Havik jaagt nu ook op je! Pas op voor wegversperringen.',true)}return}
 const h=c.havik;for(const b of sim.blok)if(b.havik&&state.vehicle&&dist(b,state)<27){sim.blok=sim.blok.filter(q=>q!==b);me.vel=(me.vel||0)*.3;if(pilot)pilot.v*=.3;G.deuk(state,6);notify('Je knalt langs de versperring en verliest snelheid!',true)}
 sim.blok=sim.blok.filter(b=>!b.havik||elapsed-b.t<16&&dist(b,state)<700);
 if(state.vehicle&&!RAIL.includes(state.vehicle)&&!room&&me.speed>70&&(h.blok-=dt)<=0){h.blok=13;const l=sim.lane(state.x+Math.cos(me.angle)*290,state.y+Math.sin(me.angle)*290,me.angle);if(l&&dist(l,state)>190&&world.onRoad(l.x,l.y)&&!sim.vehicles.some(v=>dist(v,l)<45)){sim.blok.push({id:40+Math.floor(elapsed)%50,type:'politie',kleur:HAVIK_KLEUR,havik:true,t:elapsed,x:l.x,y:l.y,a:l.a+Math.PI/2});notify('Wegversperring vooruit! Stuur eromheen.',true)}}}
function havikBus(){const n=chase.cops.length;addCop();const v=chase.cops[n];if(v)Object.assign(v,{havik:true,color:HAVIK_KLEUR})}
function havikWeg(){sim.blok=sim.blok.filter(b=>!b.havik)}
// Een stoorzender uit de spullenwinkel schakelt het team uit.
const stoorKnop=()=>chase&&(chase.havik||chase.valk)&&state.kit.stoor?{label:'Stoorzender · '+state.kit.stoor,run(){if(!chase||!(chase.havik||chase.valk)||!state.kit.stoor)return;state.kit.stoor--;if(chase.valk){chase.valk=null;chase.valkKlaar=true;if(!chase.havik){notify('Je stoorzender werkt: de helikopter is je kwijt!',true);refresh();return save()}}for(const v of chase.cops.filter(v=>v.havik))sim.unpilot(v);chase.cops=chase.cops.filter(v=>!v.havik);chase.havik=null;chase.stoor=true;havikWeg();notify('Je stoorzender werkt: Team Havik is je kwijt! Schud nu de gewone politie af.',true);refresh();save()}}:null;
// --- Jij bij de politie: een inzet leiden ---
const isPolitie=()=>state.person.role==='politie';
function inzetNee(i){return !isPolitie()?'Kies eerst de rol Politieagent bij Ik':inzet?'Je bent al bezig':state.job||siege||heist||beleg||chase||thief||patrol?'Rond eerst af waar je mee bezig bent':G.rankOf(state)<G.HAVIK_INZET[i].rang?'Vanaf rang '+G.persona.politie.ranks[G.HAVIK_INZET[i].rang]:''}
function inzetStart(i){const nee=inzetNee(i);if(nee)return notify(nee);const l=world.homes.filter(h=>dist(h,state)>280&&dist(h,state)<900),h=l[Math.floor(Math.random()*l.length)]||world.homes[0];inzet={i,x:h.x,y:h.y,fase:'heen',golf:0,vast:0,pauze:1.5};nav=null;document.body.classList.add('wide');notify('Inzet: '+G.HAVIK_INZET[i].name+'. Ga naar de rode markering, je team wacht daar.',true)}
function inzetVecht(){const I=inzet;I.fase='vecht';if(state.vehicle)exit();for(let k=0;k<3;k++){const a=sim.figuur('agent',I,{maat:true,name:G.firstNames[Math.floor(Math.random()*G.firstNames.length)]});havikAgent(a);a.id=9940+k;Object.assign(a,world.nearestFree(state.x+(k-1)*16,state.y+16));sim.taak(a,{x:a.x,y:a.y},115)}notify('Team Havik staat klaar. Houd Schiet ingedrukt en verjaag de verdachten!',true)}
function inzetGolf(){const I=inzet,n=G.HAVIK_INZET[I.i].golven[I.golf++],l=world.homes.filter(h=>dist(h,I)>70&&dist(h,I)<210);for(let k=0;k<n;k++){const e=sim.figuur('bewaker',l[Math.floor(Math.random()*l.length)]||I,{vijand:true,moed:I.i>1?3:2,act:'verdachte',name:G.firstNames[Math.floor(Math.random()*G.firstNames.length)]});e.id=9920+k;sim.taak(e,plekRond(I,20,70)||I,95);e.taakTot=elapsed+4}I.pauze=2;notify('Groep '+I.golf+' van '+G.HAVIK_INZET[I.i].golven.length+': '+n+' verdachten!',true)}
// Wie opgeeft wordt aangehouden: handen omhoog, daarna gaat hij mee.
function inzetGepakt(e){if(inzet&&inzet.vip){vluchtWeg(e);return notify((e.name||'De aanvaller')+' geeft op en rent weg.')}Object.assign(e,{vijand:false,mik:false,wapen:null,handen:true,act:'aangehouden',goneAt:sim.time+9});sim.taak(e,{x:e.x,y:e.y},60);if(inzet)inzet.vast++;notify((e.name||'De verdachte')+' geeft zich over en is aangehouden.')}
function inzetUit(ok,tekst=''){const I=inzet;if(!I)return;inzet=null;for(const p of sim.peds){if(p.vijand&&p.role==='bewaker')vluchtWeg(p);if(p.maat){p.mik=false;p.goneAt=sim.time+6}}if(ok){const r=G.havikLoon(state,I.i,I.vast);notify('Inzet geslaagd! '+I.vast+' aangehouden, je verdient '+money(r)+'.',true)}else notify(tekst||'De inzet is mislukt. De verdachten zijn weg.',true);refresh();panel();save()}
function stepHavik(dt){havikJacht(dt);if(!chase&&!beleg&&sim.blok.some(b=>b.havik))havikWeg();const I=inzet;if(!I||I.vip)return;if(!isPolitie()||state.jail||state.zaak)return inzetUit(false,'De inzet is gestopt.');
 if(I.fase==='heen'){if(!room&&!ride&&dist(I,state)<80)inzetVecht();return}
 if(dist(I,state)>380)return inzetUit(false,'Je bent te ver weg. Team Havik breekt de inzet af.');if(room)return;
 if(!sim.peds.some(p=>p.vijand&&!p.weg&&!p.goneAt)&&(I.pauze-=dt)<=0){if(I.golf>=G.HAVIK_INZET[I.i].golven.length)return inzetUit(true);inzetGolf()}}
const inzetMarkers=()=>inzet&&!inzet.vip?dist(inzet,state)>100?[{x:inzet.x,y:inzet.y,color:'#ff5a4f',text:'Inzet · '+G.HAVIK_INZET[inzet.i].name}]:[]:null;
const inzetHint=()=>!inzet?'':inzet.fase==='heen'?'Ga naar de rode markering voor de inzet':'Houd Schiet ingedrukt tot alle verdachten opgeven';
function inzetBalk(){if(!inzet||inzet.vip||inzet.fase!=='vecht')return;const n=G.HAVIK_INZET[inzet.i].golven.length;$('siege').hidden=false;$('siegebar').style.width=Math.max(5,inzet.golf/n*100)+'%';$('siegetext').textContent='Team Havik · groep '+Math.max(1,inzet.golf)+' van '+n+' · '+inzet.vast+' aangehouden'}
function havikPaneel(){heading('Team Havik','Het speciale team van de politie: schilden, helmen, snelle bussen en wegversperringen.');
 if(inzet&&!inzet.vip){item('Bezig: '+G.HAVIK_INZET[inzet.i].name,inzet.vast+' aangehouden','Stop',()=>inzetUit(false,'Je blaast de inzet af.'))}
 sub('Geef zelf leiding');G.HAVIK_INZET.forEach((I,i)=>{const nee=inzetNee(i);item(I.name,nee||I.golven.length+' groepen · beloning '+money(I.loon),'Start',()=>inzetStart(i),!!nee)});
 if(!isPolitie())item('Word politieagent','Kies je rol bij Ik','Naar Ik',()=>setTab('role'));
 sub('Komt het team achter jou aan?');text('Ze komen in de laatste golf van een inval als je veel aandacht of meer dan één lab, plantage of wapenhuis hebt, en bij een lange achtervolging.');text('Tip: een versterkte deur, een geheime uitgang en een stoorzender helpen. Kijk bij Verbouwen en bij de spullenwinkel.')}
const havikItem=()=>item('Team Havik','Leid het speciale team van de politie','Open',()=>setTab('havik'));
