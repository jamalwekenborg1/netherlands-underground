'use strict';
// Spullenwinkels: camera's en inbraakspullen kopen. Alles wat je koopt helpt vanzelf mee.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
const SPUL_KLEUR='#5fe0c8';
const spulBij=()=>world.spulwinkels.filter(t=>dist(t,state)<95).sort((a,b)=>dist(a,state)-dist(b,state))[0]||null;
const spulHier=()=>room&&room.soort==='spul'?world.spulwinkels.find(t=>t.key===room.key)||null:room||state.vehicle?null:spulBij();
function spulDeur(){const t=world.spulwinkels.find(t=>dist(t,state)<45);return !t||estate&&dist(estate,state)<dist(t,state)?null:{label:'Ga naar binnen · '+t.name,run(){goPand(t,'spul','spul')}}}
function spulKoop(k){const W=G.SPULWAAR[k];if(!spulHier())return notify('Ga eerst naar een spullenwinkel.');if(!G.koopSpul(state,k))return notify(G.spulNee(state,k)||'Dat kan nu niet.');notify(W.klaar,true);refresh();save()}
function spulPaneel(){const t=spulHier(),K=state.kit;heading('Camera’s en inbraakspullen',t?'Je bent bij '+t.name+'. Alles wat je koopt werkt vanzelf.':'Ga naar een spullenwinkel om iets te kopen.');
 for(const groep of ['camera','inbraak']){sub(groep==='camera'?'Camera’s':'Inbraakspullen');for(const [k,W] of Object.entries(G.SPULWAAR)){if(W.groep!==groep)continue;const nee=G.spulNee(state,k),n=K[k];item(W.name+(W.max>1&&n?' · '+n+' op zak':''),W.info,n>=W.max?'Heb je':t?money(W.prijs)+(nee?' · te weinig geld':''):money(W.prijs),()=>spulKoop(k),!t||!!nee)}}
 if(state.kit.camset&&!state.cams[state.city])item('Hang je camera’s op','Je hebt een cameraset op zak','Start',camStart);
 if(state.kit.belset&&belPanden().length)item('Hang je deurbel op','Bij een van je eigen panden','Start',belStart);
 sub('In '+state.city);for(const q of [...world.spulwinkels].sort((a,b)=>dist(a,state)-dist(b,state)))item(q.name,Math.round(dist(q,state)/5.45)+' m',nav&&nav.key===q.key?'Stop route':'Route',()=>routeTo(q,SPUL_KLEUR))}
const spulItem=()=>item('Camera’s en inbraakspullen','Koevoet, slotenset, camera’s en meer','Open',()=>setTab('spul'));
// Alarm bij een inbraak: een stoorzender houdt het één keer tegen.
function stoorAlarm(){if(!state.kit.stoor||room&&room.alarm)return false;state.kit.stoor--;if(room&&room.buit)room.klok=Math.max(0,room.klok)+25;notify('Je stoorzender houdt het alarm tegen!'+(room&&room.buit?' Je krijgt 25 tellen extra.':'')+' Nog '+state.kit.stoor+' over.',true);refresh();save();return true}
