'use strict';
// De makelaar: een lijst van alle huizen en flats in de stad. Eén tik koopt het pand en zet meteen de route.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let makelaarSoort='alles',makelaarOp='dichtbij',makelaarN=12;
const MAKELAAR={alles:'Alles',huis:'Huizen',flat:'Flats',villa:'Villa’s',auto:'Garages',groot:'Bijzonder',nieuw:'Nieuwe wijken'};
const MAKELAAR_SOORT={hof:'huis',huis:'huis',gracht:'huis',student:'flat',flat:'flat',penthouse:'flat',villa:'villa',box:'auto',loods:'auto',showroom:'auto'};
const huisSoort=e=>MAKELAAR_SOORT[e.type]||'groot',teKoop=()=>world.estates.filter(e=>!state.properties[e.key]),verkoopWijk=e=>e.dorp||e.wijk?world.buildings[e.building].wijk:world.districtAt(e.cx,e.cy);
function koopHuis(e){const t=G.propertyTypes[e.type];if(state.properties[e.key])return;if(!G.buyProperty(state,e)){notify('Je komt '+money(t.price-state.money)+' tekort voor '+e.name+'.',true);return}
 refresh();save();if(dist(e,state)<75&&!state.vehicle){notify(e.name+' is van jou! '+money(t.rent)+' huur per uur.',true);naKoop(e.key);return}
 nav={key:e.key,x:e.x,y:e.y,color:'#7ff0bd',text:e.name};lastRoute=0;if(kaartOpen)sluitKaart();document.body.classList.add('wide');notify(e.name+' is van jou! Volg de blauwe lijn erheen.',true)}
function huisRij(e){const t=G.propertyTypes[e.type],arm=state.money<t.price;item(e.name,verkoopWijk(e)+' · '+Math.round(dist(e,state)/5.45)+' m · '+money(t.rent)+' huur per uur'+(arm?' · nog '+money(t.price-state.money)+' nodig':''),'Koop '+money(t.price),()=>koopHuis(e),arm)}
function makelaarItem(){item('Huizen te koop: '+teKoop().length,'Kies uit de lijst. Eén tik koopt het en zet de route.','Bekijk',()=>{makelaarN=12;setTab('makelaar')})}
function makelaarPaneel(){heading('Huizen te koop','Je hebt '+money(state.money)+'. Eén tik: gekocht, met route.');
 rows.push({knoppen:[...Object.keys(MAKELAAR).map(k=>({n:MAKELAAR[k],aan:k===makelaarSoort,doe(){makelaarSoort=k;makelaarN=12}})),{n:'Goedkoop eerst',aan:makelaarOp==='goedkoop',doe(){makelaarOp=makelaarOp==='goedkoop'?'dichtbij':'goedkoop';makelaarN=12}}]});
 const prijs=e=>G.propertyTypes[e.type].price,l=teKoop().filter(e=>makelaarSoort==='alles'||(makelaarSoort==='nieuw'?e.wijk||e.dorp:huisSoort(e)===makelaarSoort)).sort((a,b)=>(prijs(a)>state.money)-(prijs(b)>state.money)||(makelaarOp==='goedkoop'&&prijs(a)-prijs(b))||dist(a,state)-dist(b,state));
 sub(l.length+(l.length===1?' pand':' panden')+' te koop in '+state.city);l.slice(0,makelaarN).forEach(huisRij);if(!l.length)text('Hier is nu niets te koop. Kies een andere soort.');if(l.length>makelaarN)item('Nog '+(l.length-makelaarN)+' panden','','Toon meer',()=>makelaarN+=12)}
// Bewoners op straat in Tuinwijk en Hoogzicht, alleen als jij er in de buurt bent.
let zuidTik=0,zuidMensen=[];
function stepZuid(dt){if((zuidTik-=dt)>0)return;zuidTik=.6;const Z=world.zuid;if(room||state.x>world.cityW||state.y<world.H-250){for(const p of zuidMensen)sim.remove(p);zuidMensen=[];return}
 zuidMensen=zuidMensen.filter(p=>sim.peds.includes(p));
 if(zuidMensen.length<9){const n=[...Array(9).keys()].find(i=>!zuidMensen.some(p=>p.id===7600+i)),l=world.estates.filter(e=>e.wijk),e=l[Math.floor(Math.random()*l.length)],p=sim.figuur(['kantoor','winkel','toerist'][n%3],e,{klus:'woont hier',act:'woont hier'});p.id=7600+n;zuidMensen.push(p)}
 for(const p of zuidMensen)if(!p.taak||p.idle&&Math.random()<.3)sim.taak(p,{x:Math.max(Z.sx[0],Math.min(Z.sx[2],p.x+(Math.random()-.5)*420)),y:p.y},36+Math.random()*14)}
