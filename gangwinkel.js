'use strict';
// De gangwinkel: alles hier betaal je uit de gangpot. Spullen, hulp, kleding, auto's en panden.
// Wordt vóór game.js geladen en gebruikt de globale namen daaruit pas tijdens het spelen.
const potKoop=(gelukt,ja)=>{notify(gelukt?ja:'Er zit niet genoeg in de gangpot.',!!gelukt);if(gelukt)save()};
function gangWinkel(){const g=state.gang;heading('Gangwinkel','Alles hier betaal je met geld uit de gangpot.');if(!g)return item('Je hebt nog geen gang','Begin er eerst een bij Gang','Naar Gang',()=>setTab('gang'));
 const pot=g.pot;item('In de gangpot: '+money(pot),'Of stort zelf geld in de pot','+ € 250',()=>G.movePot(state,250),state.money<250);
 sub('Spullen voor de hele gang');for(const k in G.GANG_SPUL){const S=G.GANG_SPUL[k],n=G.gangHeeft(state,k),max=S.prijs.length,p=S.prijs[n];item(S.name+(max>1?' · niveau '+n+' van '+max:''),S.info,n>=max?'✓ Gekocht':money(p),()=>potKoop(G.koopGangSpul(state,k),S.name+' gekocht voor '+g.name+'!'),n>=max||pot<p)}
 valkjachtItem();sub('Hulp');const cel=state.members.filter(m=>m.task&&m.task.kind==='cel').length,leer=state.members.filter(m=>m.skill<5&&!(m.task&&m.task.kind==='cel')).length;
 item('Werf een nieuw lid','Komt er meteen bij',money(G.WERF),()=>potKoop(G.potWerf(state),'Nieuw ganglid!'),pot<G.WERF);
 item('Koop iedereen vrij',cel?cel+' in de cel':'Er zit niemand in de cel',cel?money(cel*G.FREE_PRICE):'',()=>potKoop(G.potVrij(state),'Iedereen is weer vrij!'),!cel||pot<cel*G.FREE_PRICE);
 item('Trainingskamp',leer?'Iedereen krijgt +0,5 vaardigheid':'Er is niemand om te trainen',leer?money(leer*G.KAMP):'',()=>potKoop(G.potTrain(state),'Je gang is sterker geworden!'),!leer||pot<leer*G.KAMP);
 item('Zwijggeld','Aandacht nu '+Math.round(state.heat)+'% · gaat 40% omlaag',money(G.ZWIJG),()=>potKoop(G.potZwijg(state),'Niemand heeft iets gezien.'),state.heat<1||pot<G.ZWIJG);
 sub('Gangkleding');G.GANG_PAK.forEach((k,i)=>item(k.name,(g.pak||0)===i?'Dit draagt je gang nu':'Al je leden dragen deze kleur',(g.pak||0)===i?'✓ Aan':money(G.PAK_PRIJS),()=>potKoop(G.potPak(state,i),'Je gang draagt nu '+k.name.toLowerCase()+'!'),(g.pak||0)===i||pot<G.PAK_PRIJS));
 sub('Auto’s voor in je garage');const vol=!G.plekVrij(state);if(vol)text('Je garage is vol. Koop een garagebox of loods voor meer plek.');for(const k in G.carPrice)item(G.vehicles[k].name,'Zwart · laat hem brengen bij Autobedrijf',money(G.carPrice[k]),()=>potKoop(G.potAuto(state,k),G.vehicles[k].name+' staat in je garage!'),vol||pot<G.carPrice[k]);
 const r=G.potRenoveer(state,true);sub('Panden');item('Renoveer een pand',r?state.properties[r].name+' · 50% meer huur':'Al je panden zijn al helemaal opgeknapt',r?money(G.renovateCost(state.properties[r])):'',()=>{const n=r&&state.properties[r].name;potKoop(G.potRenoveer(state),n+' is opgeknapt!')},!r||pot<G.renovateCost(state.properties[r]));
 text('Deze panden koop je zonder erheen te gaan:');const l=[...world.bijzonder,...world.autopanden].filter(e=>!state.properties[e.key]).sort((a,b)=>G.propertyTypes[a.type].price-G.propertyTypes[b.type].price);
 // Van elke soort de dichtstbijzijnde.
 const soort=new Map();for(const e of l){const o=soort.get(e.type);if(!o||dist(e,state)<dist(o,state))soort.set(e.type,e)}
 for(const e of soort.values()){const t=G.propertyTypes[e.type];item(e.name,money(t.rent)+' huur per uur'+(t.plek?' · plek voor auto’s':''),money(t.price),()=>potKoop(G.gangBuy(state,e),e.name+' is nu van '+g.name+'!'),pot<t.price)}}
