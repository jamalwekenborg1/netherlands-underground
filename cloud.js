'use strict';
// Reservekopieën: gaat een spel terug in de tijd (nieuw spel, fout bij het laden, ander apparaat), dan blijft het oude spel bewaard.
const Reserve={
 SLEUTEL:'nu-save-oud',extra:[],
 minuut(j){try{const d=JSON.parse(j);return Number.isFinite(d.minute)?d.minute:-1}catch{return -1}},
 lijst(){let l=[];try{l=JSON.parse(store.get(this.SLEUTEL))||[]}catch{}return Array.isArray(l)?l.filter(j=>typeof j==='string'):[]},
 bewaar(j){if(!j||this.minuut(j)<600||!G.saveInfo(j).startsWith('v'))return;const l=[...new Set([j,...this.lijst()])].sort((a,b)=>this.minuut(b)-this.minuut(a)).slice(0,3);while(l.length&&!store.set(this.SLEUTEL,JSON.stringify(l)))l.pop()},
 // Gaat `nieuw` over `oud` heen terwijl `oud` verder was, bewaar `oud` dan eerst.
 terug:(oud,nieuw)=>!!oud&&Reserve.minuut(oud)>Reserve.minuut(nieuw)+30,
 // Alle oudere spellen die verder waren dan het huidige.
 verder(){const m=state.minute+30;return [...new Set([...this.lijst(),...this.extra,store.get(KEY+'-lokaal')])].filter(j=>j&&this.minuut(j)>m&&G.saveInfo(j).startsWith('v')).sort((a,b)=>this.minuut(b)-this.minuut(a)).slice(0,3)},
 naam(j){const d=JSON.parse(j);return 'Dag '+(1+Math.floor(d.minute/1440))+' · '+money(d.money)+' · '+Object.keys(d.properties||{}).length+' panden'}
};
// Alleen actief als het spel via claude.ai draait: bewaart de save ook in de privéopslag van de speler.
// Zonder die omgeving doet dit bestand niets en blijft localStorage de enige opslag.
const Cloud={
 ref:null,ready:false,busy:false,elders:false,gezien:0,sent:'',lastTry:0,
 async start(getSave,useSave,tell){
  if(!window.claude||!window.claude.use)return;
  try{
   const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
   const id=await user.id();if(!id)return;this.oud=db.doc('data/users/'+id+'/reserve');this.ref=db.doc('data/users/'+id+'/save');
   const snap=await this.ref.get();if(snap.metadata&&snap.metadata.fromCache)return; // geen zeker antwoord: niets overschrijven
   const mine=+(store.get('nu-cloud-at')||0),d=snap.exists?snap.data():null;
   if(d&&!G.saveInfo(d.json).startsWith('v')){tell('Je spel in je account kan niet worden geladen. Het blijft bewaard.');return}
   try{const r=await this.oud.get();if(r.exists&&r.data().json)Reserve.extra=[r.data().json]}catch(e){console.warn('Reserve niet gelezen',e)}
   if(d)this.laatste=d.json;
   if(d&&G.saveInfo(d.json).startsWith('v')&&d.at>mine){this.lokaal(getSave(),d.json);useSave(d.json);store.set('nu-cloud-at',String(d.at));this.sent=d.json;tell('Je voortgang is geladen uit je account.')}
   Object.assign(this,{getSave,useSave,tell,gezien:Date.now()});this.ready=true;this.push(true);
  }catch(e){console.warn('Opslag in account niet beschikbaar',e)}
 },
 // Speel je op iPhone en iPad, dan telt het apparaat dat je het laatst aanraakte. Een ander open spel wacht en overschrijft niets.
 async push(now){
  if(!this.ready||this.busy||this.elders||(!now&&Date.now()-this.lastTry<20000))return;const json=this.getSave();if(json===this.sent)return;
  this.busy=true;this.lastTry=Date.now();
  try{
   if(!document.hidden||Date.now()-this.gezien>30000){const d=await this.lees();if(!d)return;if(d.at>this.mijn()){this.elders=true;this.tell('Je speelt nu op een ander apparaat. Tik op het scherm om hier verder te gaan.');return}}
   if(Reserve.terug(this.laatste,json)){Reserve.bewaar(this.laatste);await this.veilig(this.laatste)}
   const at=Math.max(Date.now(),this.mijn()+1);await this.ref.set({json,at});this.sent=this.laatste=json;store.set('nu-cloud-at',String(at));this.gezien=Date.now();
  }catch(e){console.warn('Opslaan in account mislukt',e)}finally{this.busy=false}
 },
 // Het spel op dit apparaat maakt plaats voor dat uit het account.
 lokaal(oud,nieuw){if(Reserve.terug(oud,nieuw))Reserve.bewaar(oud);const l=store.get(KEY+'-lokaal');if(l&&Reserve.terug(l,oud))Reserve.bewaar(l);store.set(KEY+'-lokaal',oud)},
 async veilig(json){try{const r=await this.oud.get();if(!r.exists||Reserve.minuut(r.data().json)<Reserve.minuut(json))await this.oud.set({json,at:Date.now()})}catch(e){console.warn('Reserve niet bewaard',e)}},
 mijn:()=>+(store.get('nu-cloud-at')||0),
 // De save uit je account, of null als er geen zeker antwoord is.
 async lees(){const s=await this.ref.get();if(s.metadata&&s.metadata.fromCache)return null;this.gezien=Date.now();if(!s.exists)return {at:0};const d=s.data();if(d.json)this.laatste=d.json;return d},
 // Terug op dit apparaat: eerst de nieuwste voortgang ophalen, daarna pas weer bewaren.
 async terug(){
  if(!this.ready||this.busy)return;this.busy=true;
  try{const d=await this.lees();if(!d)return;if(d.at>this.mijn()&&G.saveInfo(d.json).startsWith('v')){this.lokaal(this.getSave(),d.json);this.useSave(d.json);store.set('nu-cloud-at',String(d.at));this.sent=d.json;this.tell('Je nieuwste voortgang is geladen.')}this.elders=false}
  catch(e){this.elders=true;console.warn('Opslag in account niet bereikbaar',e)}finally{this.busy=false}
 }
};
