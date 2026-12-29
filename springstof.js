'use strict';
// Springstof uit het spel (C1, D3, C4): maken aan de werkbank in je huis, plakken op auto's en gebouwen, en van een afstand laten afgaan.
// Verzonnen spelspullen zonder recept. Mensen in de buurt rennen altijd eerst weg; er raakt niemand gewond.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let knal=null,knalBuit=null,knalFlits=null,wrakId=0;
const KNAL_VEILIG=75,KNAL_NAAM={auto:'auto',politie:'politieauto',poort:'poort',huis:'huisdeur',winkel:'winkel',rivaal:'hoofdkwartier',bank:'bank',pin:'pinautomaat'};
// --- Paneel ---
// 0.62: de werkbank staat in elk pand van jou: huis, lab, plantage, wapenhuis, kantoor en garage.
const boemHuis=()=>pcBinnen()&&G.crook(state),boemThuis=()=>world.estates.filter(e=>state.properties[e.key]).sort((a,b)=>dist(a,state)-dist(b,state))[0];
const bankKnop=()=>boemHuis()&&!pcOpen&&!keus&&!safe&&!beleg&&!state.inval,naarWerkbank=()=>{G.zetWerkbank(state);setTab('springstof');showPanel()};
// Zet de werkbank in de kamer, vlak voordat die voor het eerst getekend wordt.
function bankInKamer(){if(!room||room.bankGezet)return;room.bankGezet=true;if(!boemHuis())return;G.zetWerkbank(state);NURoom.metBank(room)}
const boemItem=()=>item('Werkbank: C1, D3 en C4',G.zetWerkbank(state)?'Je hebt '+Object.entries(G.BOEM).map(([k,B])=>state.boem[k]+'× '+B.name).join(' · '):'Staat in al je huizen zodra je er een koopt','Open',()=>setTab('springstof'));
function boemPaneel(){heading('Werkbank','Staat in al je panden. Plak het op een auto of gebouw, loop weg en laat het afgaan.');if(!G.crook(state))return text('In deze rol kan dat niet.');const h=boemThuis(),hier=boemHuis();
 if(!G.zetWerkbank(state)){item('Je hebt nog geen huis','In elk huis van jou staat vanzelf een werkbank','Koop huis',()=>setTab('estate'));return}
 if(!hier)item(h?h.name:'Je hebt nog geen huis',h?'Hier staat je werkbank · '+Math.round(dist(h,state)/5.45)+' m':'Koop er eerst een bij Vastgoed',h?nav&&nav.key===h.key?'Stop route':'Route':'Naar Vastgoed',()=>h?routeTo(h,'#ffb36b'):setTab('estate'));
 if(!hier)pinRij();
 boemPloegItems();sub(hier?'Maken':'Jouw voorraad');for(const [k,B] of Object.entries(G.BOEM)){const nee=G.boemNee(state,k);item(B.name+' · je hebt er '+state.boem[k]+' van '+G.BOEM_MAX,B.info,hier?nee||'Maak · '+money(B.prijs):'In je pand',()=>boemMaak(k),!hier||!!nee)}
 text('Werk je zonder fouten, dan krijg je er twee. Bij drie fouten mislukt het.');text('Daarna: loop naar een auto of gebouw en tik op de oranje knop Plak.');if(hier)pinRij()}
function boemMaak(k){const B=G.BOEM[k];if(!boemHuis()||safe||!G.boemStart(state,k))return notify('Dat kan nu niet.');klus(B.name+' maken',B.need,n=>{const v=G.boemKlaar(state,k,n);notify(v+'× '+B.name+' gemaakt!'+(v>1?' Perfect werk.':''),true);refresh();setTab('springstof');showPanel();save()});safe.vrij=true;safe.width=24-B.kracht*2;safe.mis=()=>{notify('Mislukt! Er komt alleen rook uit. Je spullen zijn op.',true);G.addHeat(state,4);refresh();save()}}
// --- Plakken ---
function plakDoel(){if(!G.crook(state)||state.vehicle||ride||room||safe||keus||siege||heist||beleg||state.jail||state.zaak||me.under||knal||knalBuit)return null;const l=[],p=(soort,x,y,naam,r,o={})=>{const d=Math.hypot(x-state.x,y-state.y);if(d<r)l.push({soort,x,y,naam,d,z:14,...o})},gebouw=(soort,g,r,o={})=>{if(G.knalKan(state,g.key||o.key))p(soort,g.x,g.y,g.name||o.naam,r,{key:g.key,...o})};
 if(chase)for(const v of chase.cops)p('politie',v.x,v.y,'politieauto',46,{v});for(const v of sim.straat||[])if(v.type!=='scooter')p('auto',v.x,v.y,STEEL_NAAM(v.type),34,{v});
 for(const q of poortWijken())if(q.id==='kroon'&&!q.open&&!G.kroonVrij(state))p('poort',q.gx,q.y,'poort van '+q.naam,64,{q,z:24});
 for(const b of pinPlekken())gebouw('pin',b,34,{z:16});
 for(const b of world.banken)gebouw('bank',b,48,{z:20});for(const b of world.businesses)if(!state.businesses[b.key])gebouw('winkel',b,48,{z:18});for(const h of world.hqs)if(!state.areas[G.areaKey(state,h.district)])gebouw('rivaal',h,48,{key:'hq-'+G.areaKey(state,h.district),naam:'hoofdkwartier '+h.district,naamvol:h.district,z:18});
 if(estate&&!state.properties[estate.key]&&dist(estate,state)<40)gebouw('huis',estate,40,{z:16});return l.sort((a,b)=>a.d-b.d)[0]||null}
function plakKnop(){{const k=!knal&&valkDroneKnop();if(k)return k}if(knal)return {label:'Laat afgaan',run:knalNu};if(!G.boemTotaal(state))return null;const d=plakDoel();if(!d)return null;const k=G.boemKies(state,d.soort);return k?{label:'Plak '+G.BOEM[k].name+' · '+KNAL_NAAM[d.soort],run(){plakNu(d)}}:{label:G.boemSter(d.soort)+' nodig · '+KNAL_NAAM[d.soort],run(){notify('Hiervoor heb je '+G.boemSter(d.soort)+' nodig. Maak het aan je werkbank.')}}}
function plakNu(d){const k=G.plakBoem(state,d.soort);if(!k)return;knal={sim,...d,k,t:60};lastRoute=0;sim.scare(d.x,d.y,170);notify(G.BOEM[k].name+' zit vast op '+(d.naam||'het doel')+'. Loop weg en tik op Laat afgaan!',true);save()}
const knalPlek=()=>knal.v&&knal.soort==='politie'?knal.v:knal;
function knalNu(){const k=knal;if(!k)return;const p=knalPlek(),d=Math.hypot(p.x-state.x,p.y-state.y);if(d<KNAL_VEILIG){sim.scare(p.x,p.y,170);return notify('Je staat te dichtbij! Ga nog '+Math.ceil((KNAL_VEILIG-d)/5.45)+' meter verder weg.')}knalDoe()}
function knalDoe(){const k=knal,p=knalPlek(),x=p.x,y=p.y;knal=null;sim.scare(x,y,240);knalFlits={x,y,z:k.z||14,t:4.5};flitsBeeld();
 if(k.soort==='auto'){sim.straat=(sim.straat||[]).filter(v=>v!==k.v);wrakBij(k.v)}if(k.soort==='politie'&&chase&&chase.cops.includes(k.v)){const v=k.v;wrakBij({type:'auto',x:v.x,y:v.y,a:v.a});sim.unpilot(v);chase.cops=chase.cops.filter(c=>c!==v)}
 const n=G.knalAf(state,k.soort,{key:k.key,d:k.naamvol});let t={auto:'Boem! De auto is kapot.',politie:'Boem! Die politieauto rijdt niet meer. De agenten zijn op tijd uitgestapt.',poort:'Boem! De poort is open.',rivaal:'Boem! De rivalen vluchten. Jouw invloed in '+k.naamvol+' gaat 25% omhoog.',pin:'Boem! De pinautomaat is open. Raap snel het geld op!'}[k.soort]||'Boem! De deur is open. Pak snel de buit!';
 if(k.soort==='poort'){G.kraakKroon(state);k.q.open=true;stadSync()}if(k.soort==='auto'&&n){state.money+=n;t+=' Je verkoopt de losse onderdelen voor '+money(n)+'.'}if(['winkel','huis','bank','pin'].includes(k.soort))knalBuit={sim,x:k.x,y:k.y,n,t:45,naam:k.naam,soort:k.soort};
 if(k.soort==='pin')stadSync();const pol={winkel:2,huis:1,bank:3,pin:2}[k.soort];if(pol&&!chase)startChase(pol);lastRoute=0;notify(t,true);refresh();panel();save()}
function wrakBij(v){sim.wrak=[...(sim.wrak||[]),{id:wrakId++,type:v.type==='scooter'?'auto':v.type,kleur:'#1c1e21',x:v.x,y:v.y,a:v.a,tot:elapsed+90}].slice(-6)}
function flitsBeeld(){const f=$('knalflits')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'knalflits'}));f.style.cssText='position:fixed;inset:0;background:#ffb36b;pointer-events:none;z-index:40;opacity:.35;transition:opacity .7s';requestAnimationFrame(()=>requestAnimationFrame(()=>f.style.opacity=0))}
const knalVuur=()=>knalFlits&&!room?{x:knalFlits.x,y:knalFlits.y,z:knalFlits.z,left:Math.min(1,knalFlits.t/3)}:null;
function stepKnal(dt){stepPin(dt);if(knalFlits&&(knalFlits.t-=dt)<=0)knalFlits=null;if(sim.wrak&&sim.wrak.some(w=>w.tot<elapsed))sim.wrak=sim.wrak.filter(w=>w.tot>=elapsed);
 const k=knal;if(k){k.t-=dt;if(k.sim!==sim||state.jail||state.zaak||k.t<=0||k.soort==='politie'&&!(chase&&chase.cops.includes(k.v))||k.soort==='auto'&&!(sim.straat||[]).includes(k.v)){knal=null;if(k.sim===sim){state.boem[k.k]=Math.min(G.BOEM_MAX,state.boem[k.k]+1);notify('Je haalt je '+G.BOEM[k.k].name+' weer weg.')}lastRoute=0;save()}}
 const b=knalBuit;if(b){b.t-=dt;if(b.sim!==sim||b.t<=0||state.jail||state.zaak){knalBuit=null;lastRoute=0;if(b.t<=0)notify(b.soort==='pin'?'Te laat, het geld is weg.':'Te laat, de deur is weer dicht.')}}}
const knalContext=()=>knalBuit&&!room&&!ride&&!state.vehicle&&dist(knalBuit,state)<52?{label:'Pak de buit · '+money(knalBuit.n),run(){const b=knalBuit;knalBuit=null;lastRoute=0;const pot=G.deelBuit(state,b.n);notify('Je hebt '+money(b.n)+' gepakt'+(pot?', waarvan '+money(pot)+' voor de gangpot':'')+'. Wegwezen!',true);refresh();panel();save()}}:null;
const knalMarkers=()=>room?null:knalBuit?[{x:knalBuit.x,y:knalBuit.y,color:'#ffd95a',text:'Buit'}]:knal?[{x:knalPlek().x,y:knalPlek().y,color:'#ff7a3d',text:G.BOEM[knal.k].name}]:null,knalHint=()=>knalBuit?'Pak de buit · nog '+Math.ceil(knalBuit.t)+' tellen':knal?dist(knalPlek(),state)<KNAL_VEILIG?'Loop weg van de '+G.BOEM[knal.k].name:'Je bent ver genoeg. Tik op Laat afgaan':'';
