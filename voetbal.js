'use strict';
// Voetbalclub met een groot stadion naast de snelweg bij Utrecht: kopen, spelers halen, bouwen en zelf een wedstrijd spelen.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
let duel=null,trainers=[],clubNaam='',voetTik=0;
const WIJ='#d8342c',ZIJ='#2f6fe0',DUEL_TIJD=75;
const opVeld=()=>{const c=world.club;return !!c&&NUWorld.inside(c.veld,state.x,state.y,14)};
const clubKan=()=>!state.vehicle&&!ride&&!room&&!chase&&!siege&&!heist&&!beleg&&!thief&&!gijzelaar&&!state.jail&&!state.zaak&&!state.job;
// --- Zelf spelen: jij met twee veldspelers en een keeper tegen drie en een keeper ---
function duelSpeler(team,rol,x,y){const p=sim.figuur('voetballer',{x,y},{name:rol==='keeper'?'Keeper':'Speler',klus:'voetbalt',act:'voetbalt',shirt:rol==='keeper'?team?'#ffd24a':'#64e3bb':team?ZIJ:WIJ});p.x=x;p.y=y;p.id=7800+duel.spelers.length;p.duel=true;duel.spelers.push({p,team,rol,hx:x,hy:y})}
function startDuel(soort){const c=world.club;if(duel||!c)return;if(!opVeld()||!clubKan())return notify('Ga eerst te voet het veld op in het stadion.');
 trainersWeg();const v=c.veld,x=v.x,y=v.y+v.h/2,w=v.w,t=G.clubTegen(state);duel={soort,tegen:t,t:DUEL_TIJD,ik:0,zij:0,stil:1.2,rust:0,stap:0,spelers:[],houder:null,laatst:null,wacht:0,bal:{x:x+w/2,y,vx:0,vy:0}};
 duelSpeler(0,'keeper',x+16,y);duelSpeler(0,'veld',x+w*.3,y-90);duelSpeler(0,'veld',x+w*.3,y+90);duelSpeler(1,'keeper',x+w-16,y);duelSpeler(1,'veld',x+w*.68,y-100);duelSpeler(1,'veld',x+w*.68,y+100);duelSpeler(1,'veld',x+w*.62,y);
 state.x=x+w*.44;state.y=y;keys.clear();if(view3){view3.yaw=0;view3.snap=true}document.body.classList.add('wide');notify('Aftrap tegen '+t.name+'! Scoor in het doel rechts.',true)}
function stopDuel(){if(!duel)return;for(const q of duel.spelers)sim.remove(q.p);duel=null}
function duelOpstel(){const v=world.club.veld;for(const q of duel.spelers){q.p.x=q.hx;q.p.y=q.hy;q.p.taak=null}state.x=v.x+v.w*.44;state.y=v.y+v.h/2;Object.assign(duel,{houder:null,laatst:null,wacht:0,stil:1.2});Object.assign(duel.bal,{x:v.x+v.w/2,y:v.y+v.h/2,vx:0,vy:0})}
function duelGoal(wij){if(wij)duel.ik++;else duel.zij++;notify((wij?'GOAL! ':'Tegengoal. ')+duel.ik+' – '+duel.zij,true);duelOpstel()}
function trap(x,y,snel){const d=duel,b=d.bal,n=Math.hypot(x-b.x,y-b.y)||1;b.vx=(x-b.x)/n*snel;b.vy=(y-b.y)/n*snel;d.laatst=d.houder;d.houder=null;d.wacht=.45}
// De knop: schieten in je kijkrichting. Kijk je ongeveer naar het doel, dan helpt het spel een beetje met richten.
function duelSchiet(){const d=duel;if(!d||d.houder!=='ik')return;const v=world.club.veld,gx=v.x+v.w+8,gy=v.y+v.h/2,k=d.spelers.find(q=>q.team&&q.rol==='keeper').p,hoek=Math.atan2(gy-state.y,gx-state.x),da=Math.atan2(Math.sin(me.angle-hoek),Math.cos(me.angle-hoek));
 if(Math.abs(da)<.8)trap(gx,gy+(k.y>gy?-1:1)*world.club.goal*(.3+Math.random()*(.5+Math.min(1,Math.hypot(gx-state.x,gy-state.y)/260)*.9)),380);else trap(d.bal.x+Math.cos(me.angle)*200,d.bal.y+Math.sin(me.angle)*200,330)}
function duelKlaar(){const d=duel,r=G.clubUitslag(state,d.soort,d.ik,d.zij);stopDuel();notify('Afgelopen: '+d.ik+' – '+d.zij+'. '+(d.ik>d.zij?'Gewonnen!':d.ik<d.zij?'Verloren.':'Gelijkspel.')+(r.geld?' Je verdient '+money(r.geld)+'.':'')+(r.titel?' Jullie zijn kampioen!':''),true);refresh();panel();save()}
function stepDuel(dt){const d=duel,c=world.club;if(!c||!clubKan()||!NUWorld.inside(c.veld,state.x,state.y,70)){stopDuel();return notify('De wedstrijd is gestopt.')}
 const v=c.veld,b=d.bal,gy=v.y+v.h/2,ik={x:state.x,y:state.y};state.x=Math.max(v.x-8,Math.min(v.x+v.w+8,state.x));state.y=Math.max(v.y-8,Math.min(v.y+v.h+8,state.y));
 if(d.stil>0){d.stil-=dt;return}if((d.t-=dt)<=0)return duelKlaar();d.wacht=Math.max(0,d.wacht-dt);d.rust=Math.max(0,d.rust-dt);
 const plek=h=>h==='ik'?ik:h.p,alle=['ik',...d.spelers];
 if(d.houder){const h=plek(d.houder),a=d.houder==='ik'?me.angle:d.houder.p.a||0;b.x=h.x+Math.cos(a)*8;b.y=h.y+Math.sin(a)*8;b.vx=b.vy=0;
  if(d.rust<=0)for(const q of alle){const t=q==='ik'?0:q.team,ht=d.houder==='ik'?0:d.houder.team;if(t===ht||dist(plek(q),h)>13)continue;if(d.houder.rol==='keeper')continue;if(Math.random()<dt*(q==='ik'?5:1.2+(q.team?d.tegen.kr:5)*.12)){d.houder=q;d.rust=.9;if(q==='ik')notify('Je hebt de bal!');break}}}
 else{const f=Math.exp(-dt*.75);b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=f;b.vy*=f;const doel=Math.abs(b.y-gy)<c.goal;
  for(const q of d.spelers)if(q.rol==='keeper'&&!(d.wacht>0&&d.laatst===q)&&dist(q.p,b)<20){if(Math.hypot(b.vx,b.vy)>240&&Math.random()<(q.team?.32-d.tegen.kr*.02:.2)){q.mis=.5}if(!(q.mis>0)){d.houder=q;d.rust=.8;q.houdt=.8;break}}
  if(!d.houder){if(b.x<v.x||b.x>v.x+v.w){if(doel)return duelGoal(b.x>v.x);b.x=Math.max(v.x+1,Math.min(v.x+v.w-1,b.x));b.vx*=-.6}if(b.y<v.y||b.y>v.y+v.h){b.y=Math.max(v.y+1,Math.min(v.y+v.h-1,b.y));b.vy*=-.6}
   let best=null,bd=14;for(const q of alle){if(q.rol==='keeper'||d.wacht>0&&d.laatst===q)continue;const n=dist(plek(q),b);if(n<bd){bd=n;best=q}}if(best){d.houder=best;d.rust=.5}}}
 for(const q of d.spelers)if(q.mis>0)q.mis-=dt;
 // De anderen kiezen vier keer per seconde waar ze naartoe rennen.
 if((d.stap-=dt)>0)return;d.stap=.25;const ht=d.houder===null?-1:d.houder==='ik'?0:d.houder.team;
 for(const team of[0,1]){const kr=team?d.tegen.kr:state.club?G.clubKracht(state):4,snel=(team?80:78)+kr*3.5,vooruit=team?-1:1,dx=team?v.x-8:v.x+v.w+8,l=d.spelers.filter(q=>q.team===team),veld=l.filter(q=>q.rol==='veld').sort((x,y)=>dist(x.p,b)-dist(y.p,b)),k=l.find(q=>q.rol==='keeper');
  if(d.houder===k){if((k.houdt-=.25)<=0){const m=veld[veld.length-1].p;trap(m.x+vooruit*30,m.y,300)}}else sim.taak(k.p,{x:k.hx+vooruit*4,y:Math.max(gy-c.goal,Math.min(gy+c.goal,b.y))},62+kr*4);
  veld.forEach((q,i)=>{const p=q.p;if(d.houder===q){const ver=Math.abs(p.x-dx);if(ver<210||ver<330&&Math.random()<.12)return trap(dx,gy+(Math.random()-.5)*c.goal*2.5,340);if(Math.random()<.05){const m=team?veld[1]:Math.random()<.5?{p:ik}:veld[1];if(m)return trap(m.p.x+vooruit*20,m.p.y,280)}return sim.taak(p,{x:dx,y:gy+(q.hy-gy)*.4},snel)}
   if(ht===team)return sim.taak(p,{x:Math.max(v.x+30,Math.min(v.x+v.w-30,b.x+vooruit*(70+i*40))),y:q.hy},snel);
   if(i===0)return sim.taak(p,{x:b.x+b.vx*.25,y:b.y+b.vy*.25},snel*(team&&ht===0?1.02:1));
   sim.taak(p,{x:(b.x+q.hx)/2,y:(b.y+q.hy)/2},snel)})}}
// --- Training op de velden naast het stadion ---
function trainersWeg(){for(const p of trainers)sim.remove(p);trainers=[]}
function stepVoetbal(dt){if(duel)stepDuel(dt);const c=world.club;if(!c||duel){if(!c)trainers=[];return}if((voetTik-=dt)>0)return;voetTik=.7;const bij=!room&&Math.hypot(state.x-c.veld.x-c.veld.w/2,state.y-c.veld.y-c.veld.h/2)<1500;if(!bij){if(trainers.length)trainersWeg();return}
 trainers=trainers.filter(p=>sim.peds.includes(p));if(!trainers.length)for(let i=0;i<8;i++){const v=c.oefen[i%2],p=sim.figuur('voetballer',v,{name:'Speler',klus:'traint',act:'traint',shirt:i<4?WIJ:'#f4f4f4'});p.id=7820+i;p.oefen=v;p.x=v.x+v.w*Math.random();p.y=v.y+v.h*Math.random();trainers.push(p)}
 for(const p of trainers)if(!p.taak||p.idle||Math.random()<.15)sim.taak(p,{x:p.oefen.x+20+Math.random()*(p.oefen.w-40),y:p.oefen.y+20+Math.random()*(p.oefen.h-40)},55+Math.random()*35)}
function voetbalContext(){if(duel)return duel.houder==='ik'?{label:'Schiet!',run:duelSchiet}:{label:duel.houder&&duel.houder.team===0?'Loop je vrij':'Pak de bal af',run(){}};const c=world.club;if(!c||!clubKan())return null;if(opVeld())return {label:state.club&&!G.clubGespeeld(state)?'Speel de wedstrijd':'Speel een potje',run(){startDuel(state.club&&!G.clubGespeeld(state)?'echt':'oefen')}};return dist(c,state)<95?{label:state.club?'Jouw voetbalclub':'Voetbalclub',run(){setTab('voetbal');showPanel()}}:null}
const voetbalHint=()=>duel?'Jij '+duel.ik+' – '+duel.zij+' '+duel.tegen.name+' · nog '+Math.max(0,Math.ceil(duel.t))+' tellen · '+(duel.houder==='ik'?'ren naar rechts en schiet':'pak de bal'):'';
// --- Paneel ---
const clubWeg=()=>{const c=world.club;if(c)routeTo({key:'voetbal',x:c.x,y:c.y,name:'Voetbalstadion'},'#ff8a5c')};
function clubItem(){const C=state.club;item(C?C.name:'Voetbalclub',C?C.w+' gewonnen · '+C.punten+' punten · kas '+money(C.kas):'Koop je eigen club met een reuzenstadion','Open',()=>setTab('voetbal'))}
function voetbalPaneel(){const C=state.club,c=world.club,t=G.clubTegen(state);heading(C?C.name:'Voetbalclub','Het complex langs de snelweg bij Utrecht is bijna zo breed als de stad.');
 if(c)item('Stadion',Math.round(dist(c,state)/5.45)+' m · langs de A2',nav&&nav.key==='voetbal'?'Stop route':'Route',clubWeg);else text('Het stadion staat bij Utrecht. Reis daar eerst naartoe.');
 if(!C){text('Je krijgt elf spelers, het stadion en elke dag een wedstrijd met publiek.');rows.push({input:'Naam van je club',value:clubNaam,action(v){clubNaam=v}});item('Koop de club','Je kunt hem overal vandaan kopen',money(G.CLUB_PRIJS),()=>{if(!G.clubKoop(state,clubNaam))return notify('Niet genoeg geld.');notify(state.club.name+' is van jou!',true);save()},state.money<G.CLUB_PRIJS);return item('Oefenwedstrijd','Ga het veld op en verdien '+money(G.OEFEN_GELD)+' als je wint','',()=>{},true)}
 item('Kas: '+money(C.kas),'Kaartjes'+(C.bouw.shop?' en fanshop':''),'Haal op',()=>{notify(money(G.clubKas(state))+' opgehaald.',true);save()},C.kas<1);
 sub('Wedstrijd van vandaag');item('Tegen '+t.name,'Zij zijn '+t.kr+' sterk, jullie '+G.clubKracht(state).toFixed(1),G.clubGespeeld(state)?'Gespeeld':opVeld()?'Speel zelf':'20:00',()=>startDuel('echt'),G.clubGespeeld(state)||!opVeld());text(G.clubGespeeld(state)?'Laatste uitslag: '+C.laatst+'.':'Speel zelf op het veld, of wacht: om 20:00 speelt je team vanzelf.');
 item('Stand','Gewonnen '+C.w+' · gelijk '+C.g+' · verloren '+C.v,C.punten+' punten',()=>{},true);item('Seizoen · wedstrijd '+C.ronde+' van '+G.SEIZOEN,'Haal '+G.TITEL+' punten en word kampioen'+(C.titels?' · '+C.titels+'× kampioen':''),money(G.TITEL_GELD),()=>{},true);item('Publiek',G.clubPubliek(state).toLocaleString('nl-NL')+' van '+G.clubPlek(state).toLocaleString('nl-NL')+' plekken','',()=>{},true);
 sub('Uitbreiden');for(const [k,B] of Object.entries(G.CLUB_BOUW)){const n=C.bouw[k],p=B.prijs[n];item(B.name+' · '+n+' van '+B.prijs.length,B.info,p?money(p):'Klaar',()=>{notify(G.clubBouw(state,k)?B.name+' uitgebreid!':'Niet genoeg geld.',true);save()},!p||state.money<p)}
 sub('Spelers te koop vandaag');const M=G.clubMarkt(state);if(!M.length)text('Morgen zijn er nieuwe spelers.');for(const q of M)item(q.name+' · kracht '+q.kr,C.spelers.length>=G.SELECTIE?'Je selectie is vol. Verkoop eerst iemand.':'De beste elf spelen',money(G.spelerPrijs(q.kr)),()=>{notify(G.koopSpeler(state,q.id)?q.name+' speelt nu voor '+C.name+'!':'Dat kan nu niet.',true);save()},C.spelers.length>=G.SELECTIE||state.money<G.spelerPrijs(q.kr));
 sub('Jouw spelers · '+C.spelers.length);for(const q of [...C.spelers].sort((a,b)=>b.kr-a.kr))item(q.name,'Kracht '+q.kr,'Verkoop '+money(G.spelerPrijs(q.kr)*.7),()=>{notify(G.verkoopSpeler(state,q.id)?q.name+' is verkocht.':'Je hebt minstens elf spelers nodig.');save()},C.spelers.length<=11)}
