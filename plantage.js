'use strict';
// Plantage voor 3kauwgom (verzonnen) en de telefoon: klanten appen je, jij antwoordt en ze komen naar je toe.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let foonOpen=false,foonSig='',foonTik=0,klantPed=new Map(),plantSig='';
const FOON_TEKST=['Yo! Heb je nog {n}x 3kauwgom?','Hoi, kan ik {n}x 3kauwgom halen?','Iedereen heeft het over jouw 3kauwgom. Doe mij {n}x!','{n}x 3kauwgom, waar moet ik heen?','Ben je er? Ik wil {n}x 3kauwgom.','Vriend van me zei dat jij de beste 3kauwgom hebt. {n}x graag!'];
const foonTekst=o=>FOON_TEKST[o.id%FOON_TEKST.length].replace('{n}',o.n);
const plantKamer=()=>!!room&&room.kind==='plantage',ditPlant=()=>G.plantBij(state,room.key);
// --- De kweekkamer ---
function plantKijk(P){return JSON.stringify([P.bakken.map(b=>[b.g<0?0:b.g>=100?3:b.g>=45?2:1,b.g>=0&&b.g<100&&b.w<=0&&!P.sproeier]),P.sproeier,Math.min(3,Math.ceil((P.voorraad||0)/20)),G.werkers(state,P.key).map(m=>m.id)])}
function plantBouw(P){plantSig=plantKijk(P);return Object.assign(NURoom.plantage(P),{key:P.key,name:'3kauwgom-plantage',own:true,people:werkMensen(P.key,NURoom.plantage(P).spots.filter((_,i)=>i%2===1))})}
function goPlant(key){const P=G.plantBij(state,key);if(room||state.vehicle||ride||siege||!P)return;if(!G.crook(state))return notify('Als hulpverlener kom je hier niet binnen.');keys.clear();room=plantBouw(P);room.px=room.start.x;room.py=room.start.y;if(view3){yaw0=view3.yaw;view3.yaw=-Math.PI/2}me.angle=-Math.PI/2;me.z=0;document.body.classList.add('wide');notify('Je plantage! Zaai, geef water en oogst je 3kauwgom.')}
function plantDoe(i){const u=G.plantActie(state,room.key,i);if(!u)return notify('Niet genoeg geld voor zaadjes.');const t=[];if(u.gezaaid)t.push(u.gezaaid+' gezaaid');if(u.water)t.push(u.water+' water gegeven');if(u.oogst)t.push(u.oogst+'× 3kauwgom geoogst');notify(t.length?t.join(' · ')+'.':u.vol?'Je tas is vol. Verkoop eerst wat.':'Alles groeit goed. Kom straks terug.');refresh();save()}
function plantContext(p){const P=ditPlant();if(!P)return {label:'Naar buiten',run:goOut};if(dist(p,room.door)<26){const o=klantBij();return o?{label:'Verkoop '+o.n+'× aan '+o.naam+' · '+money(o.pay),run(){foonVerkoop(o)}}:{label:'Naar buiten',run:goOut}}
 if(dist(p,room.stockAt)<16)return {label:'Pak voorraad mee · '+(P.voorraad||0),run(){const n=G.pakVoorraad(state,room.key);notify(n?n+'× 3kauwgom in je tas.':P.voorraad?'Je tas is vol.':'Hier legt je gang de oogst neer. Nu is het leeg.');refresh();save()}};
 const s=room.spots.map((s,i)=>({...s,i})).filter(s=>dist(s,p)<17).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(s){const b=P.bakken[s.i];return b.g<0?{label:'Zaai · '+money(G.zaadP(state)),run(){plantDoe(s.i)}}:b.g>=100?{label:'Oogst 3kauwgom',run(){plantDoe(s.i)}}:b.w<=0&&!P.sproeier?{label:'Geef water',run(){plantDoe(s.i)}}:{label:'Groeit · '+Math.round(b.g)+'%',run(){notify('Deze plant groeit goed.')}}}
 return {label:'Verzorg alle planten',run(){plantDoe()}}}
// --- Klanten ---
const klantHier=o=>o.city===state.city&&o.status==='komt';
function klantBij(){return state.foon.lijst.find(o=>klantHier(o)&&o.er&&klantPed.get(o.id)&&dist(klantPed.get(o.id),state)<(room?75:48))||null}
function klantWeg(o){const p=klantPed.get(o.id);klantPed.delete(o.id);if(p&&sim.peds.includes(p)){const h=world.homes.filter(h=>dist(h,p)>200&&dist(h,p)<500)[0]||world.homes[0];sim.taak(p,h,60);p.act='gaat naar huis';p.goneAt=sim.time+9}}
function foonKom(o){if(!G.foonAntwoord(state,o.id,true))return;notify(o.naam+' komt naar je toe.');foonSig='';refresh();save()}
function foonNee(o){klantWeg(o);G.foonAntwoord(state,o.id,false);foonSig='';refresh();save()}
function foonVerkoop(o){if(!klantBij()||klantBij()!==o&&!(o.er&&klantHier(o)))return notify(o.naam+' is er nog niet.');const zag=!room&&sim.peds.some(q=>q.role==='agent'&&!q.inside&&dist(q,state)<150),pay=G.foonLever(state,o.id,zag);if(!pay)return notify('Je hebt geen '+o.n+'× 3kauwgom bij je. Oogst eerst in je plantage.');klantWeg(o);foonSig='';notify(o.naam+' betaalt '+money(pay)+' voor '+o.n+'× 3kauwgom.'+(zag?' Een agent zag het!':''),true);refresh();panel();save()}
function klantContext(){if(room||ride||state.vehicle||heist||siege||beleg||chase)return null;const o=klantBij();return o?{label:'Geef '+o.n+'× 3kauwgom · '+money(o.pay),run(){foonVerkoop(o)}}:null}
const klantMarkers=()=>state.foon.lijst.filter(klantHier).map(o=>{const p=klantPed.get(o.id);return p&&!room?{x:p.x,y:p.y,moving:true,color:'#8be36b',text:o.naam+' · '+o.n+'× 3kauwgom'}:null}).filter(Boolean);
function stepPlant(dt){
 if(plantKamer()){const P=ditPlant();if(P&&plantKijk(P)!==plantSig){const n=plantBouw(P);n.px=room.px;n.py=room.py;room=n}}
 if(!state.jail&&!state.zaak){const o=!G.viaGang(state)&&G.nieuwBericht(state);if(o){notify(o.naam+': “'+foonTekst(o)+'” Antwoord bij Handel → Berichten.');foonSig='';refresh();save()}}
 for(const o of G.foonVerlopen(state)){klantWeg(o);if(o.status==='komt')notify(o.naam+': “Dit duurt me te lang, ik ga.”');foonSig=''}
 // Een klant loopt naar de plek waar jij bent. Ben je binnen, dan wacht hij voor de deur.
 for(const o of state.foon.lijst.filter(klantHier)){let p=klantPed.get(o.id);if(!p||!sim.peds.includes(p)){const l=world.homes.filter(h=>dist(h,state)>130&&dist(h,state)<280),h=l[Math.floor(Math.random()*l.length)]||world.homes[0];p=sim.figuur('toerist',h,{name:o.naam,act:'komt voor 3kauwgom'});p.id=8000+o.id%900;klantPed.set(o.id,p);p.tik=0}
  if((p.tik=(p.tik||0)-dt)<=0){p.tik=.8;const d=dist(p,state);if(d>34&&!state.vehicle&&!ride)sim.taak(p,world.nearestFree(state.x+(o.id%2?16:-16),state.y+12),88);if(d<48&&!o.er){o.er=true;foonSig='';notify(o.naam+(room?' staat voor de deur!':' is er!')+' '+o.n+'× 3kauwgom voor '+money(o.pay)+'.',true)}}}
 if(foonOpen){if(state.jail||state.zaak||keus||safe||beleg)sluitFoon();else if((foonTik-=dt)<=0){foonTik=.4;foonTeken()}}}
// --- De telefoon ---
const foonZien=()=>!state.jail;
function openFoon(){if(kaartOpen)sluitKaart();if(pcOpen)sluitPc();if(camOpen)sluitCam();foonOpen=true;foonSig='';foonTik=0;document.body.classList.add('wide');$('foon').hidden=false}
function sluitFoon(){foonOpen=false;$('foon').hidden=true}
// De telefoon is er alleen om je helikopter of een auto te laten komen.
function foonTeken(){const l=autoLijst(),nee=autoNee(),sig=JSON.stringify([roepNee(),G.heliMag(state),nee,l.map(w=>w.naam),state.members.length>0]);$('foonklok').textContent=klok();if(sig===foonSig)return;foonSig=sig;
 const maak=(t,k,x)=>{const q=document.createElement(t);if(k)q.className=k;if(x)q.textContent=x;return q},d=maak('section','gesprek'),k=maak('div','knoppen veel');$('foontas').textContent='Wat moet er naar je toe komen?';
 d.append(maak('strong','','Auto'),maak('p','leeg',nee?nee+'.':'Hij staat meteen voor je klaar langs de weg.'));for(const w of l){const b=maak('button','',w.naam);b.disabled=!!nee;b.onclick=()=>{autoRoep(w);foonSig='';sluitFoon()};k.append(b)}d.append(k);$('foonlijst').replaceChildren(roepFoon(maak),d)}
function foonBadge(){const b=$('foonknop');b.hidden=!foonZien();if(b.textContent!=='Telefoon')b.textContent='Telefoon';b.classList.remove('nieuw')}
// Bestellingen van 3kauwgom, als je zelf de verkoop doet. Staan bij Handel → Berichten.
function kauwBerichten(){const l=state.foon.lijst;if(!state.plantages.length&&!l.length)return;sub('3kauwgom · '+state.kauw+' bij je');if(!l.length)text('Nog geen berichten. Klanten appen je vanzelf.');for(const o of [...l].reverse()){const kan=G.kanLever(state,3,o.n),hier=o.city===state.city;item(o.naam+' · '+o.n+'× · '+money(o.pay),o.status==='nieuw'?foonTekst(o):!hier?'Wacht in '+o.city:o.er?(kan?'Staat naast je':'Je hebt te weinig'):'Loopt naar je toe',o.status==='nieuw'?'Kom maar':'Verkoop',()=>o.status==='nieuw'?foonKom(o):foonVerkoop(o),o.status!=='nieuw'&&(!o.er||!kan||!hier));item('Afzeggen','','Nee',()=>foonNee(o))}}
// --- Panelen ---
function plantItem(k,e){const P=G.plantBij(state,k);if(P){const r=P.bakken.filter(b=>b.g>=100).length,dr=P.sproeier?0:P.bakken.filter(b=>b.g>=0&&b.g<100&&b.w<=0).length;item('3kauwgom-plantage',P.bakken.length+' bakken · '+r+' klaar · '+dr+' droog · voorraad '+(P.voorraad||0),e?'Route':'',()=>routeTo(e,'#8be36b'),!e);if(!P.sproeier)item('Automatische sproeier','Je hoeft nooit meer water te geven',money(G.SPROEIER),()=>notify(G.koopSproeier(state,k)?'De sproeier werkt!':'Niet genoeg geld.'),state.money<G.SPROEIER)}
 huisItem(k);zaakItem(k)}
