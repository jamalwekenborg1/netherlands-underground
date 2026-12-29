// Kaartgegevens: straten, water, spoor, gebouwen, looproutes en OV-lijnen. Geen DOM.
(function(root,factory){if(typeof module==='object')module.exports=factory();else root.NUWorld=factory()})(typeof window!=='undefined'?window:globalThis,function(){
const HALF=28,WALK=36,ROAD=43,LANE=14,R=34; // halve rijbaan, stoepmidden, stoeprand, rijstrook, halve kruising
const DIR=[[1,0],[0,1],[-1,0],[0,-1]]; // oost, zuid, west, noord
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const inside=(r,x,y,m=0)=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;
const hits=(a,b,m=0)=>a.x<b.x+b.w+m&&a.x+a.w>b.x-m&&a.y<b.y+b.h+m&&a.y+a.h>b.y-m;

const STYLES={
 Centrum:{s:[32,40],h:[44,66],roof:'gevel',walls:['#9c5444','#b0705a','#c9b79c','#7f4a40','#d8cdb8','#8d6a55']},
 Stationsgebied:{s:[50,62],h:[70,125],roof:'plat',walls:['#8fa3ad','#a9b4b8','#7d8f9b','#c0bdb2']},
 West:{s:[50,64],h:[58,96],roof:'plat',walls:['#b9a68d','#a88f78','#c4b8a4','#94867a']},
 Noord:{s:[42,50],h:[34,46],roof:'zadel',walls:['#a9604b','#b98062','#93584a']},
 Zuid:{s:[42,52],h:[36,54],roof:'zadel',walls:['#a5664f','#c19a78','#8c5a4b','#b5a58c']},
 Oost:{s:[44,54],h:[34,48],roof:'zadel',walls:['#d6cbb6','#b57b5f','#e0d8c8','#9d6550']}
};
const SHOPS=[['bakkerij','Bakkerij De Korenaar'],['fietsen','Fietsenmaker Spaak'],['kapper','Kapsalon Knip'],['cafe','Café De Werf'],['supermarkt','Buurtsuper Vers'],['garage','Garage Van Dam'],['koerier','Sprint Koeriers'],['sport','Sportschool Kracht'],['hotel','Hotel De Singel'],['muziek','Muziekzaal Echo'],['cafe','Eetcafé Zuiderzon'],['bakkerij','Broodhuis Oost']];
// Later toegevoegd: eigen nummers vanaf 12, zodat oude sleutels gelijk blijven.
const NACHT=[['club','Club Neon'],['coffeeshop','Coffeeshop De Groene Kat'],['bar','Bar Proost'],['bar','Bar De Kelder'],['coffeeshop','Coffeeshop Wolkje'],['club','Club Nachtlicht'],['bar','Bar De Laatste Ronde'],['coffeeshop','Coffeeshop Het Hoekje'],['club','Club Basement']];
const MORE=[['restaurant','Restaurant De Kade','Centrum'],['apotheek','Apotheek Gezond','Noord'],['bioscoop','Bioscoop Lumen','Stationsgebied'],['bloemist','Bloemist Tulp','West'],['boeken','Boekhandel Bladzij','Centrum'],['ijssalon','IJssalon Bevroren','Zuid'],['elektronica','Volt Elektronica','Stationsgebied'],['dieren','Dierenwinkel Poot','Oost'],['restaurant','Pizzeria Forno','West'],['supermarkt','Super Zuid','Zuid'],['cafe','Café Noorderzon','Noord'],['garage','Garage Oosterkade','Oost'],['kapper','Barbier Scherp','West'],['apotheek','Apotheek Zuid','Zuid']];
const CIVIC=[['politie','Politiebureau',84,46,['Stationsgebied','Centrum']],['brandweer','Brandweerkazerne',86,40,['Zuid','West','Oost']],['ziekenhuis','Ziekenhuis',104,88,['Oost','Noord','Zuid']]];

const UTRECHT={
 X:[120,440,860,1240,1560,1900,2280],Y:[120,440,760,1080,1400,1700],W:2400,H:1820,seed:30,
 streets:{x:['Kanaalweg','Westplein','Stationsstraat','Lange Singelstraat','Domstraat','Oosterkade','Stadionlaan'],y:['Noorderweg','Vredenburglaan','Domweg','Twijnlaan','Zuiderlaan','Parkweg']},
 removed:[[5,4,5,5]],
 water:[{x:258,y:0,w:46,h:1820,name:'Kanaal'},{x:1053,y:258,w:44,h:1004},{x:1053,y:258,w:1059,h:44,name:'Singel'},{x:2068,y:258,w:44,h:1004},{x:1053,y:1218,w:1059,h:44},{x:1382,y:280,w:36,h:960,name:'Oudegracht',wharf:true},{x:1715,y:760,w:28,h:480,name:'Nieuwegracht',wharf:true},{x:1850,y:1520,w:150,h:76,name:'Vijver'}],
 plazas:[{x:1606,y:486,w:248,h:228,name:'Domplein'}],
 parks:[{x:1606,y:1446,w:628,h:208,name:'Oosterpark'},{x:490,y:1126,w:110,h:228,name:'Spoorpark'}],
 landmarks:[
  {kind:'dom',name:'Domtoren',x:1645,y:575,s:46,h:270},
  {kind:'kerk',name:'Domkerk',x:1733,y:575,s:50,h:92},{kind:'kerk',x:1783,y:575,s:50,h:92},{kind:'kerk',x:1783,y:525,s:36,h:70},{kind:'kerk',x:1783,y:625,s:36,h:70},
  {kind:'muziek',name:'Muziekpaleis',x:1147,y:349,s:84,h:104},{kind:'stadion',name:'Stadion',x:2174,y:920,s:108,h:40},
  {kind:'molen',name:'Molen De Ster',x:206,y:1240,s:38,h:78},{kind:'hal',name:'Beurshal',x:540,y:600,s:104,h:46},{kind:'campus',name:'Universiteit',x:2172,y:600,s:104,h:74}],
 tram:[[2,2],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[4,3],[3,3],[2,3]],tramStops:[[0,'Centraal'],[2,'Vredenburg'],[4,'Domplein Oost'],[6,'Twijnlaan'],[8,'Ledig Erf']],
 buses:[
  {id:'bus8',name:'Bus 8 · West',color:'#c85a51',loop:[[2,2],[1,2],[0,2],[0,3],[0,4],[1,4],[2,4],[2,3]],stops:[[1,'Westplein'],[3,'Kanaalweg'],[4,'Molenwijk'],[6,'Zuiderlaan'],[7,'Stationsstraat']]},
  {id:'bus3',name:'Bus 3 · Ring Oost',color:'#d9843f',loop:[[2,1],[2,0],[3,0],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[5,4],[4,4],[4,3],[4,2],[3,2],[2,2]],stops:[[0,'Singel Noord'],[2,'Noorderweg'],[6,'Universiteit'],[7,'Stadion'],[10,'Oosterpark'],[13,'Domstraat'],[15,'Centraal Zuid']]}],
 metro:[[940,540,'Centraal'],[1420,120,'Noorderweg'],[2280,600,'Universiteit'],[2080,1400,'Oosterpark'],[1100,1400,'Zuiderlaan']],
 rail:[[600,'Centraal'],[280,'Noordhalte'],[1560,'Zuidhalte']]
};
const FEATURES={
 Amsterdam:{canals:[1090,1460,1820],landmark:['kerk','Westertoren-achtige kerk',120],theme:'Centrum'},
 Rotterdam:{canals:[],river:1310,landmark:['toren','Havenmast',230],theme:'Stationsgebied',tall:1.6},
 'Den Haag':{canals:[1460],landmark:['campus','Hofgebouw',70],theme:'Centrum'},
 Eindhoven:{canals:[],landmark:['stadion','Lichtstadion',46],theme:'Stationsgebied',tall:1.2},
 Groningen:{canals:[1090,1820],landmark:['dom','Grote Toren',210],theme:'Centrum'},
 Maastricht:{canals:[],river:985,landmark:['kerk','Basiliek',96],theme:'Oost'}
};
// De overige steden: compactere kaart met eigen maatvoering, water en herkenningspunt.
function generic(name,index){
 const f=FEATURES[name],r=rng(900+index*77),j=()=>Math.round((r()-.5)*36);
 const X=[130,480+j(),900,1280+j(),1640+j(),2000+j()],Y=[130,470+j(),810+j(),1150+j(),1490+j()],W=X[5]+120,H=Y[4]+120;
 const water=f.canals.map((x,i)=>({x:x-18,y:0,w:36,h:H,name:'Gracht '+(i+1),wharf:true})).filter(w=>X.every(q=>Math.abs(q-w.x-18)>75));
 if(f.river)water.push({x:0,y:Math.round((f.river<1000?(Y[2]+Y[3]):(Y[3]+Y[4]))/2)-48,w:W,h:96,name:'Rivier'});
 const cx=Math.round((X[3]+X[4])/2)+(f.canals.includes(1460)?85:0),cy=Math.round((Y[1]+Y[2])/2),midY=(Y[1]+Y[2])/2;
 return {X,Y,W,H,seed:500+index*13,tall:f.tall,theme:f.theme,removed:index%2?[[4,0,4,1]]:[[3,3,3,4]],water,
  streets:{x:['Westlaan','Marktweg','Stationsstraat','Hoofdstraat','Torenstraat','Oosterlaan'],y:['Noordlaan','Pleinstraat','Middenweg','Havenstraat','Zuidlaan']},
  plazas:[{x:cx-80,y:cy-80,w:160,h:160,name:'Marktplein'}],parks:[{x:X[4]+50,y:Y[2]+50,w:X[5]-X[4]-100,h:Y[3]-Y[2]-100,name:'Stadspark'}],
  landmarks:[{kind:f.landmark[0],name:f.landmark[1],x:cx,y:cy,s:f.landmark[0]==='stadion'?110:f.landmark[0]==='campus'?90:52,h:f.landmark[2]}],
  tram:[[2,2],[2,1],[3,1],[4,1],[4,2],[3,2]],tramStops:[[0,'Centraal'],[2,'Hoofdstraat'],[4,'Markt']],
  buses:[{id:'bus1',name:'Bus 1 · Ring',color:'#c85a51',loop:[[2,2],[1,2],[0,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[5,2],[5,1],[4,1],[3,1],[2,1]],stops:[[1,'West'],[5,'Zuid'],[8,'Stadspark'],[10,'Oosterlaan'],[13,'Centraal']]}],
  metro:[[980,Math.round(midY)-50,'Centraal'],[X[4]+150,Y[0],'Noordlaan'],[X[4]+150,Y[3],'Stadspark']],
  rail:[[Math.round(midY),'Centraal'],[Math.round((Y[0]+Y[1])/2),'Noord'],[Math.round((Y[3]+Y[4])/2)+(f.river>1000?-105:0),'Zuid']]};
}

function build(name,cities){
 const cfg=name==='Utrecht'?UTRECHT:generic(name,cities.indexOf(name)),{X,Y,W,H}=cfg,rand=rng(cfg.seed);
 const w={name,W,H,X,Y,cityW:W,planes:[],strips:[],signs:[],airport:null,highway:null,streets:cfg.streets,water:cfg.water,plazas:cfg.plazas,parks:cfg.parks,buildings:[],trees:[],lamps:[]};
 const gone=new Set(cfg.removed.flatMap(([a,b,c,d])=>[a+','+b+'>'+c+','+d,c+','+d+'>'+a+','+b]));
 // --- Wegennet ---
 const nodes=w.nodes=[];const nid=(i,j)=>j*X.length+i;
 Y.forEach((y,j)=>X.forEach((x,i)=>nodes.push({id:nid(i,j),i,j,x,y,out:[null,null,null,null],signal:false,camera:false})));
 const edges=w.edges=[];
 const rx=X[2]-250;w.rail={x:rx,y:0,w:80,h:H,tracks:[rx+22,rx+57]}; // twee sporen
 for(const n of nodes)DIR.forEach(([dx,dy],d)=>{const i=n.i+dx,j=n.j+dy;if(i<0||j<0||i>=X.length||j>=Y.length||gone.has(n.i+','+n.j+'>'+i+','+j))return;const b=nodes[nid(i,j)],e={id:edges.length,a:n.id,b:b.id,d,dx,dy,len:Math.abs(b.x-n.x)+Math.abs(b.y-n.y),barrier:null};
  if(dy===0&&Math.min(n.x,b.x)<rx&&Math.max(n.x,b.x)>rx+80)e.barrier={from:dx>0?rx-n.x:n.x-rx-80,to:dx>0?rx+80-n.x:n.x-rx,y:n.y};
  edges.push(e);n.out[d]=e.id});
 for(const n of nodes){const deg=n.out.filter(e=>e!==null).length;n.signal=deg===4&&(n.i+n.j)%2===1;n.camera=n.signal&&(n.i*3+n.j)%4===0;n.phase=(n.i*5+n.j*3)%22}
 w.crossings=[...new Set(edges.filter(e=>e.barrier).map(e=>e.barrier.y))];
 w.roads=edges.filter(e=>e.d<2).map(e=>{const a=nodes[e.a],b=nodes[e.b];return {x:a.x-ROAD,y:a.y-ROAD,w:b.x-a.x+2*ROAD,h:b.y-a.y+2*ROAD,e:e.id}});
 w.edgePos=(id,s)=>{const e=edges[id],a=nodes[e.a];return {x:a.x+e.dx*s-e.dy*LANE,y:a.y+e.dy*s+e.dx*LANE,a:Math.atan2(e.dy,e.dx)}};
 const connCache={};
 w.connector=(from,to)=>{const k=from+'>'+to;if(connCache[k])return connCache[k];const e=edges[from],f=edges[to],p=w.edgePos(from,e.len-R),q=w.edgePos(to,R);const c=e.d===f.d?{x:(p.x+q.x)/2,y:(p.y+q.y)/2}:e.dy===0?{x:q.x,y:p.y}:{x:p.x,y:q.y};
  let len=0,o=p;const at=t=>({x:(1-t)**2*p.x+2*t*(1-t)*c.x+t*t*q.x,y:(1-t)**2*p.y+2*t*(1-t)*c.y+t*t*q.y});for(let i=1;i<=12;i++){const n=at(i/12);len+=Math.hypot(n.x-o.x,n.y-o.y);o=n}
  return connCache[k]={len,at:s=>{const t=Math.max(0,Math.min(1,s/len)),pt=at(t),dx=2*(1-t)*(c.x-p.x)+2*t*(q.x-c.x),dy=2*(1-t)*(c.y-p.y)+2*t*(q.y-c.y);pt.a=Math.atan2(dy,dx);return pt}}};
 // --- Looproutes: vier hoeken per kruising, stoepen en zebrapaden ---
 const corners=[],links=w.links=[];w.corners=corners;const cid=(n,sx,sy)=>n*4+(sx>0?1:0)+(sy>0?2:0);
 for(const n of nodes)for(const sy of[-1,1])for(const sx of[-1,1])corners.push({x:n.x+sx*WALK,y:n.y+sy*WALK,adj:[]});
 const link=(a,b,zebra)=>{const id=links.length,p=corners[a],q=corners[b];links.push({id,a,b,zebra,len:Math.hypot(p.x-q.x,p.y-q.y)});p.adj.push(id);q.adj.push(id)};
 for(const e of edges)if(e.d===0)for(const s of[-1,1])link(cid(e.a,1,s),cid(e.b,-1,s),null);else if(e.d===1)for(const s of[-1,1])link(cid(e.a,s,1),cid(e.b,s,-1),null);
 for(const n of nodes){const z=d=>n.out[d]!==null?{node:n.id,arm:d}:null;link(cid(n.id,-1,-1),cid(n.id,1,-1),z(3));link(cid(n.id,-1,1),cid(n.id,1,1),z(1));link(cid(n.id,-1,-1),cid(n.id,-1,1),z(2));link(cid(n.id,1,-1),cid(n.id,1,1),z(0))}
 w.address=(x,y)=>{let best=null,bd=1e9;for(const l of links){if(l.zebra)continue;const p=corners[l.a],q=corners[l.b],t=Math.max(0,Math.min(1,((x-p.x)*(q.x-p.x)+(y-p.y)*(q.y-p.y))/(l.len*l.len))),px=p.x+(q.x-p.x)*t,py=p.y+(q.y-p.y)*t,d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best={x:px,y:py,link:l.id}}}return best};
 // Kortste looproute tussen twee stoepadressen; elk punt weet of je er via een zebrapad komt.
 w.walk=(from,to)=>{
  if(from.link===to.link)return [{x:to.x,y:to.y,zebra:null}];
  const n=corners.length,dist=new Float64Array(n).fill(1e9),prev=new Int32Array(n).fill(-1),via=new Int32Array(n).fill(-1),done=new Uint8Array(n),s=links[from.link],g=links[to.link];
  for(const c of[s.a,s.b])dist[c]=Math.hypot(corners[c].x-from.x,corners[c].y-from.y);
  for(;;){let u=-1;for(let i=0;i<n;i++)if(!done[i]&&dist[i]<1e9&&(u<0||dist[i]<dist[u]))u=i;if(u<0)break;done[u]=1;if(done[g.a]&&done[g.b])break;for(const li of corners[u].adj){const l=links[li],v=l.a===u?l.b:l.a,c=dist[u]+l.len+(l.zebra?25:0);if(c<dist[v]){dist[v]=c;prev[v]=u;via[v]=li}}}
  const tail=c=>dist[c]+Math.hypot(corners[c].x-to.x,corners[c].y-to.y);let c=tail(g.a)<tail(g.b)?g.a:g.b;if(dist[c]>=1e9)return null;
  const path=[{x:to.x,y:to.y,zebra:null}];while(c>=0){path.push({x:corners[c].x,y:corners[c].y,zebra:via[c]>=0?links[via[c]].zebra:null});c=prev[c]}return path.reverse()};
 // Volgende weg richting een doelkruising (kortste route in afstand).
 const next={};w.nextEdge=(node,goal)=>{if(node===goal)return null;if(!next[goal]){const d=nodes.map(()=>1e9),nx=nodes.map(()=>null);d[goal]=0;const q=[goal];while(q.length){q.sort((a,b)=>d[a]-d[b]);const u=q.shift();for(const e of edges)if(e.b===u&&d[u]+e.len<d[e.a]){d[e.a]=d[u]+e.len;nx[e.a]=e.id;q.push(e.a)}}next[goal]=nx}return next[goal][node]};
 // --- Wijken ---
 const cE=name==='Utrecht'?2090:X[4]+(X[5]-X[4])/2,yN=name==='Utrecht'?280:Y[1]-120,yS=name==='Utrecht'?1240:Y[3]-60;
 w.districtAt=(x,y)=>x<rx?'West':y<yN?'Noord':y>yS?(x>X[4]?'Oost':'Zuid'):x>cE?'Oost':x<X[2]+215?'Stationsgebied':'Centrum';
 w.zones=[{name:'West',x:0,y:0,w:rx,h:H},{name:'Noord',x:rx,y:0,w:W-rx,h:yN},{name:'Zuid',x:rx,y:yS,w:X[4]-rx,h:H-yS},{name:'Oost',x:X[4],y:yS,w:W-X[4],h:H-yS},{name:'Oost',x:cE,y:yN,w:W-cE,h:yS-yN},{name:'Stationsgebied',x:rx,y:yN,w:X[2]+215-rx,h:yS-yN},{name:'Centrum',x:X[2]+215,y:yN,w:cE-X[2]-215,h:yS-yN}];
 // In de stad 50, op de vier buitenste wegen 80.
 const buiten=(v,l)=>Math.min(Math.abs(v-l[0]),Math.abs(v-l[l.length-1]))<36;w.limitAt=(x,y)=>buiten(x,X)||buiten(y,Y)?80:50;
 // --- Station en vervoersplein ---
 const midY=cfg.rail[0][0];w.spawn={x:X[2]+70,y:midY};
 w.plazas=[{x:X[2]+46,y:midY-112,w:124,h:224,name:'Stationsplein'},...cfg.plazas];
 const add=(x,y,s,h,o)=>{const b={id:w.buildings.length,x:x-s/2,y:y-s/2,w:s,h:s,z:h,cx:x,cy:y,district:w.districtAt(x,y),...o};w.buildings.push(b);return b};
 for(let i=0;i<4;i++)add(X[2]-81,midY-84+i*56,56,i===1||i===2?62:50,{kind:'station',name:i===1?name+' Centraal':null});
 w.platforms=cfg.rail.map(([y])=>({x:rx+80,y:y-90,w:26,h:180}));
 for(const l of cfg.landmarks)add(l.x,l.y,l.s,l.h,{kind:l.kind,name:l.name||null});
 // --- Bebouwing: rijen vierkante panden langs straten en grachten ---
 const keep=[...w.water.map(r=>({...r,m:18})),{...w.rail,m:8},...w.plazas.map(r=>({...r,m:6})),...w.parks.map(r=>({...r,m:4})),...w.platforms.map(r=>({...r,m:4}))];
 const tryPlace=(x,y,s,front,hof)=>{const b={x:x-s/2,y:y-s/2,w:s,h:s};if(b.x<6||b.y<6||b.x+s>W-6||b.y+s>H-6)return false;if(keep.some(r=>hits(b,r,r.m))||w.roads.some(r=>hits(b,r,2))||w.buildings.some(o=>hits(b,o,2.5)))return false;
  let st=STYLES[w.districtAt(x,y)];if(cfg.theme&&w.districtAt(x,y)==='Centrum')st=STYLES[cfg.theme];
  add(x,y,s,Math.round((st.h[0]+rand()*(st.h[1]-st.h[0]))*(cfg.tall||1)),{kind:'huis',roof:st.roof,wall:st.walls[Math.floor(rand()*st.walls.length)],front,...(hof?{hof:true,roof:'zadel',z:30+Math.round(rand()*12)}:{})});return true};
 const size=(x,y)=>{const st=STYLES[w.districtAt(x,y)];return Math.round((st.s[0]+rand()*(st.s[1]-st.s[0]))/2)*2};
 const rowX=(x0,x1,yOf,front)=>{let x=x0;while(x<x1){const s=size(x+20,yOf(20));if(x+s>x1)break;x+=tryPlace(x+s/2,yOf(s),s,front)?s+3+(rand()<.12?14:0):8}};
 const rowY=(y0,y1,xOf,front)=>{let y=y0;while(y<y1){const s=size(xOf(20),y+20);if(y+s>y1)break;y+=tryPlace(xOf(s),y+s/2,s,front)?s+3+(rand()<.12?14:0):8}};
 const G=ROAD+5;
 for(const e of edges){const a=nodes[e.a],b=nodes[e.b];if(e.d===0){rowX(a.x+G,b.x-G,s=>a.y-G-s/2,true);rowX(a.x+G,b.x-G,s=>a.y+G+s/2,true)}else if(e.d===1){rowY(a.y+G,b.y-G,s=>a.x-G-s/2,true);rowY(a.y+G,b.y-G,s=>a.x+G+s/2,true)}}
 for(const r of w.water)if(r.name!=='Vijver'&&r.name!=='Rivier'){if(r.h>r.w){rowY(r.y,r.y+r.h,s=>r.x-19-s/2,false);rowY(r.y,r.y+r.h,s=>r.x+r.w+19+s/2,false)}else{rowX(r.x,r.x+r.w,s=>r.y-19-s/2,false);rowX(r.x,r.x+r.w,s=>r.y+r.h+19+s/2,false)}}
 // --- Bedrijven krijgen een vast pand; de sleutel hangt niet af van de kaartindeling ---
 const fronts=w.buildings.filter(b=>b.front);const want=['Centrum','Centrum','West','Centrum','Zuid','West','Noord','Oost','Centrum','Centrum','Zuid','Oost'];
 w.businesses=[];SHOPS.slice(0,name==='Utrecht'?12:8).forEach(([type,label],i)=>{let pool=fronts.filter(b=>!b.shop&&b.district===want[i]);if(!pool.length)pool=fronts.filter(b=>!b.shop);const b=pool[Math.floor((i*.37+.18)%1*pool.length)];b.shop=type;b.name=label;w.businesses.push({key:name+':'+type+'-'+i,type,name:label,building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy)})});
 // Hoofdkwartier per wijk: daar neem je het gebied echt over.
 w.hqs=[...new Set(w.zones.map(z=>z.name))].map(d=>{const z=w.zones.filter(z=>z.name===d).sort((a,b)=>b.w*b.h-a.w*a.h)[0],cx=z.x+z.w/2,cy=z.y+z.h/2,b=fronts.filter(b=>!b.shop&&!b.hq&&b.district===d).sort((a,b)=>Math.hypot(a.cx-cx,a.cy-cy)-Math.hypot(b.cx-cx,b.cy-cy))[0];b.hq=d;return {district:d,building:b.id,...w.address(b.cx,b.cy)}});
 {const b=fronts.filter(b=>!b.shop&&!b.hq&&b.district!=='Stationsgebied').sort((a,b)=>(a.district==='Oost'?0:1)-(b.district==='Oost'?0:1)||a.id-b.id)[3];b.cbr=true;b.name='CBR Examencentrum';w.cbr={name:b.name,building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy)}}
 // Politiebureau, brandweer en ziekenhuis: vervangen gewone huizen, nooit een winkel, hoofdkwartier of herkenningspunt.
 const lost=new Set();w.civic={};
 for(const [kind,label,s,h,wish] of CIVIC){let best=null;
  for(const e of edges)if(e.d<2){const a=nodes[e.a];for(let q=G+s/2+30;q<=e.len-G-s/2;q+=16)for(const side of[-1,1]){const o=side*(G+s/2),x=a.x+e.dx*q-e.dy*o,y=a.y+e.dy*q+e.dx*o,b={x:x-s/2,y:y-s/2,w:s,h:s};
   if(b.x<6||b.y<6||b.x+s>W-6||b.y+s>H-6||keep.some(r=>hits(b,r,r.m))||w.roads.some(r=>hits(b,r,2)))continue;const over=w.buildings.filter(o=>!lost.has(o)&&hits(b,o,2.5));if(over.some(o=>o.kind!=='huis'||o.shop||o.hq||o.cbr))continue;
   const d=wish.indexOf(w.districtAt(x,y)),score=(d<0?9:d)*1000+over.length*12+Math.hypot(x-w.spawn.x,y-w.spawn.y)/40;if(!best||score<best.score)best={score,x,y,over,e,q,side}}}
  for(const o of best.over)lost.add(o);const b=add(best.x,best.y,s,h,{kind,name:label,civic:kind}),{e,q,side}=best,a=nodes[e.a],u=q-s/2-14;
  w.civic[kind]={kind,name:label,building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy),bay:{x:a.x+e.dx*u-e.dy*side*28,y:a.y+e.dy*u+e.dx*side*28,a:Math.atan2(e.dy,e.dx)+(side<0?Math.PI:0)}}}
 // Extra winkels
 MORE.slice(0,name==='Utrecht'?14:8).forEach(([type,label,d],i)=>{const free=fronts.filter(b=>!b.shop&&!b.hq&&!b.cbr&&!lost.has(b));let pool=free.filter(b=>b.district===d);if(!pool.length)pool=free;const b=pool[Math.floor((i*.29+.41)%1*pool.length)];b.shop=type;b.name=label;w.businesses.push({key:name+':'+type+'-'+(12+i),type,name:label,building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy)})});
 // Binnenterreinen: hofjes en achterhuizen
 for(let y=26;y<H-26;y+=9)for(let x=26;x<W-26;x+=9){const q=30+Math.floor(rand()*4)*2;if(!w.buildings.some(o=>hits({x:x-q/2,y:y-q/2,w:q,h:q},o,11))&&!w.roads.some(o=>hits({x:x-q/2,y:y-q/2,w:q,h:q},o,16))&&rand()<.6)tryPlace(x,y,q,false,true)}
 // Verdwenen huizen weghalen en opnieuw nummeren
 // Afrit naar de snelweg: de rij waarvoor de minste hofwoningen wijken; nooit een pand aan de straat of een herkenningspunt.
 let row=null;if(AIRPORTS[name]){const j1=X.length-1;row=Y.map((y,j)=>{const m={x:X[j1]+ROAD+2,y:y-ROAD-4,w:W,h:2*ROAD+8};return {y,j,weg:w.buildings.filter(b=>!lost.has(b)&&hits(m,b)),ok:y>420&&y<H-420&&nodes[nid(j1,j)].out[2]!==null&&!w.water.some(b=>hits(m,b))}}).filter(r=>r.ok&&r.weg.every(b=>b.hof)).sort((a,b)=>a.weg.length-b.weg.length)[0];if(!row)throw Error(name+': geen plek voor de snelweg');for(const b of row.weg)lost.add(b)}
 {const old=w.buildings;w.buildings=old.filter(b=>!lost.has(b));const id=new Map(w.buildings.map((b,i)=>[b.id,i]));for(const q of[...w.businesses,...w.hqs,w.cbr,...Object.values(w.civic)])q.building=id.get(q.building);w.buildings.forEach((b,i)=>b.id=i)}
 w.homes=fronts.filter(b=>!b.shop&&!lost.has(b)).map(b=>({building:b.id,...w.address(b.cx,b.cy)}));
 w.leisure=[...w.plazas.map(p=>({name:p.name,...w.address(p.x+p.w/2,p.y+p.h/2)})),...w.parks.map(p=>({name:p.name,...w.address(p.x+p.w/2,p.y+p.h/2)}))];
 // --- OV ---
 const loop=l=>l.map(([i,j],k)=>{const [p,q]=l[(k+1)%l.length],a=nodes[nid(i,j)],e=a.out.find(e=>e!==null&&edges[e].b===nid(p,q));if(e===undefined)throw Error(name+': OV-lijn over ontbrekende weg '+[i,j,p,q]);return e});
 const stopsOn=(lp,st,type)=>st.map(([k,label])=>{const e=edges[lp[k]],s=Math.round(e.len*.55),p=w.edgePos(e.id,s);const r={name:label,k,edge:e.id,s,...w.address(p.x-e.dy*22,p.y+e.dx*22)};r.px=p.x;r.py=p.y;r.type=type;return r});
 const line=(id,type,label,color,lp,st)=>{const L={id,type,name:label,color,loop:lp,stops:stopsOn(lp,st,type)};
  L.path=[];lp.forEach((id,k)=>{const e=edges[id],c=w.connector(id,lp[(k+1)%lp.length]);for(let s=R;s<e.len-R;s+=20)L.path.push(w.edgePos(id,s));for(let s=0;s<c.len;s+=6)L.path.push(c.at(s))});return L};
 const metroPts=cfg.metro.map(([x,y,label])=>{const a=w.address(x,y);return {name:label,...a,px:a.x,py:a.y,type:'metro'}});
 const metroPath=[];metroPts.forEach((p,i)=>{const q=metroPts[(i+1)%metroPts.length],n=Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/20);for(let k=0;k<n;k++)metroPath.push({x:p.x+(q.x-p.x)*k/n,y:p.y+(q.y-p.y)*k/n})});
 const railStops=cfg.rail.map(([y,label])=>({name:label,...w.address(X[2]-40,y),px:rx+93,py:y,type:'trein'}));
 w.lines=[line('tram','tram',name==='Utrecht'?'Tram 20 · Binnenstad':'Tram 1','#4f9fd0',loop(cfg.tram),cfg.tramStops),...cfg.buses.map(b=>line(b.id,'bus',b.name,b.color,loop(b.loop),b.stops)),
  {id:'metro',type:'metro',name:'Metro M1',color:'#a894e6',stops:metroPts,path:metroPath},{id:'trein',type:'trein',name:'Sprinter Noord–Zuid',color:'#e1c74a',stops:railStops,path:null}];
 for(const L of w.lines)if(L.path){let d=0;L.cum=L.path.map((p,i)=>{const q=L.path[(i+1)%L.path.length],o=d;d+=Math.hypot(q.x-p.x,q.y-p.y);return o});L.total=d;
  L.at=t=>{t=((t%d)+d)%d;let lo=0,hi=L.cum.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(L.cum[m]<=t)lo=m;else hi=m-1}const p=L.path[lo],q=L.path[(lo+1)%L.path.length],l=(lo+1<L.cum.length?L.cum[lo+1]:d)-L.cum[lo]||1,f=(t-L.cum[lo])/l;return {x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,a:Math.atan2(q.y-p.y,q.x-p.x)}};
  L.project=(x,y)=>{let b=0,bd=1e9;L.path.forEach((p,i)=>{const e=Math.hypot(p.x-x,p.y-y);if(e<bd){bd=e;b=i}});return L.cum[b]};
  for(const s of L.stops)s.t=L.project(s.px,s.py)}
 // --- Botsingen ---
 w.onRoad=(x,y)=>w.roads.some(r=>inside(r,x,y));
 // --- Zuidwijken: Tuinwijk en Hoogzicht onder de stad, via een vrije doorgang in de laatste huizenrij. ---
 // Alleen meten en tekenen op papier; de huizen komen er pas aan het eind bij, zodat alle bestaande panden op hun plek blijven.
 {const yl=Y[Y.length-1],vast=[...w.buildings,...w.water,w.rail,...w.plazas,...w.platforms],vrij=x=>!vast.some(q=>x<q.x+q.w&&x>q.x&&q.y<H&&q.y+q.h>yl+R);let g=null,s=null;
  for(let x=w.rail.x+190;x<W-70;x++){if(vrij(x)&&x<W-71){if(s===null)s=x}else if(s!==null){const b=x-s,k=Math.min(b,54)*30-Math.abs((s+x)/2-W*.6);if(b>=36&&(!g||k>g.k))g={x:s,w:b,k};s=null}}
  if(!g)throw Error(name+': geen doorgang naar de zuidwijken');
  const x0=w.rail.x+150,x1=W-40,y0=H+36,b=Math.min(g.w,60),gx=g.x+g.w/2,sy=[H+72,H+272,H+472],mid=Math.round(x0+(x1-x0)*.56),sx=[x0+34,mid,x1-34],huizen=[];
  const kolom=(a,b,stap)=>{const n=Math.floor((b-a)/stap),r=(b-a-n*stap)/2;return Array.from({length:n},(_,i)=>a+r+stap*(i+.5))};
  for(const [rij,yy,om] of[[0,sy[0]+64,sy[0]],[1,sy[1]-64,sy[1]],[2,sy[1]+64,sy[1]],[3,sy[2]-64,sy[2]]]){
   for(const cx of kolom(sx[0]+34,mid-34,rij===3?82:62))huizen.push({type:rij===3?'villa':'huis',s:rij===3?50:42,cx,cy:yy,om});
   for(const cx of kolom(mid+34,sx[2]-34,94))huizen.push({type:rij===0||rij===3?'flat':'penthouse',s:60,cx,cy:yy,om})}
  w.zuid={x:x0,y:y0,w:x1-x0,h:H+646-y0,mid,sx,sy,huizen,laan:{x:gx-b/2,y:yl+R,w:b,h:y0-yl-R},gx,weg:{x:gx,y:yl+R},diep:H+646,kavels:kolom(sx[0]-18,sx[2]+18,116).map((cx,i)=>({key:name+':bouw-'+i,nr:i,cx,cy:sy[2]+96,x:cx,y:sy[2]+24,vak:{x:cx-50,y:sy[2]+46,w:100,h:100},vol:false}))}}
 w.diep=w.zuid.diep;const Z=w.zuid;w.poortwijk=null;
 // --- Poortwijken (alleen Utrecht): Kroonpark en de gangwijk, ommuurd, onder de zuidwijken. Twee wegen langs de bouwkavels gaan erheen. ---
 if(name==='Utrecht'){const y=Z.y+Z.h,PW=w.poortwijk={x:Z.x,y,w:Z.w,h:620,wx:Z.x+27,ox:Z.x+Z.w-27,ty:y+46};
  PW.wijken=[['gang','Gangwijk',Z.x+40],['kroon','Kroonpark',Z.x+Z.w-780]].map(([id,naam,x])=>{const q={id,naam,x,y:y+112,w:740,h:470,open:false};q.gx=x+370;q.sy=q.y+235;q.poort={x:q.gx-34,y:q.y-4,w:68,h:8};q.muur=[{x,y:q.y-4,w:336,h:8},{x:x+404,y:q.y-4,w:336,h:8},{x,y:q.y+q.h-4,w:740,h:8},{x:x-4,y:q.y-4,w:8,h:q.h+8},{x:x+736,y:q.y-4,w:8,h:q.h+8}];
   q.plek=Array.from({length:12},(_,i)=>{const cx=x+62+i%6*110+(i%6>2?66:0),cy=q.sy+(i<6?-88:88);return {nr:i,key:name+':'+id+'-'+i,cx,cy,x:cx,y:q.sy+(i<6?-26:26),vak:{x:cx-44,y:cy-44,w:88,h:88},vol:false}});return q});
  w.diep=y+620;
  // --- Havengebied: links van de poortwijken, met zaken langs de weg, een kade, water, je jacht en je eiland. ---
  const ty=PW.ty,HV=w.haven={x:40,y,w:Z.x-40,h:620,ty,kade:ty+230,open:false,kraan:{x:470,y:ty+196},laad:{x:420,y:ty+186},boot:{x:180,y:ty+218},poort:{x:580,y:ty+216}};
  HV.brug={x:562,y:ty+205,w:36,h:145};HV.eiland={x:450,y:ty+340,w:260,h:190};HV.huis={x:540,y:ty+430,w:80,h:60};HV.vast=[[70,150],[122,150],[222,150],[410,150],[462,150],[514,150],[650,150],[70,172],[650,172]].map(([x,d],i)=>({x,y:ty+d,w:44,h:16,c:['#c8553d','#3f7fae','#d9a441','#3f8f5a','#7a4f9e'][i%5],n:i<4?2:1}))}
 const HV=w.haven||null,inHaven=(x,y,m)=>{if(!HV||y<HV.y)return false;if(HV.vast.some(r=>inside(r,x,y,m)))return false;if(Math.abs(y-HV.ty)<30-m&&x>HV.x+m&&x<HV.x+HV.w+60)return true;if(inside({x:HV.x,y:HV.ty-30,w:HV.w,h:260},x,y,-m))return true;return HV.open&&!inside(HV.huis,x,y,m)&&(inside(HV.brug,x,y,-Math.min(m,10))||inside(HV.eiland,x,y,-m))};
 const PW=w.poortwijk,inPoort=(x,y,m)=>{if(!PW||y<PW.y-70)return false;const gang=y<PW.y+m+4&&[PW.wx,PW.ox].some(c=>Math.abs(x-c)<26-m);if(!gang&&!inside(PW,x,y,-m))return false;return !PW.wijken.some(q=>q.muur.some(r=>inside(r,x,y,m))||!q.open&&inside(q.poort,x,y,m)||q.plek.some(k=>k.vol&&inside(k.vak,x,y,m)))};
 const inZuid=(x,y,m=0)=>inside(Z,x,y,-m)||x>Z.laan.x+m&&x<Z.laan.x+Z.laan.w-m&&y>H-12&&y<Z.y+m+4;
 // Adressen en looproutes werken ook in de zuidwijken: over de stoep, langs een dwarsstraat en door de poort.
 {const adres=w.address,loop=w.walk,poort=adres(Z.gx,H),pad=(a,b)=>{if(Math.abs(a.y-b.y)<2)return [b];const x=Z.sx.reduce((p,q)=>Math.abs(q-a.x)+Math.abs(q-b.x)<Math.abs(p-a.x)+Math.abs(p-b.x)?q:p);return [{x,y:a.y},{x,y:b.y},b]},punt=p=>({x:p.x,y:p.y,zebra:null}),P1={x:Z.gx,y:H},P2={x:Z.gx,y:Z.sy[0]-22};Z.poort=poort;
  w.address=(x,y)=>{if(y<=H)return adres(x,y);const s=Z.sy.reduce((a,b)=>Math.abs(b-y)<Math.abs(a-y)?b:a);return {x:Math.max(Z.x+16,Math.min(Z.x+Z.w-16,x)),y:s+(y<s?-22:22),link:poort.link,wijk:true}};
  w.walk=(a,b)=>{if(!a.wijk&&!b.wijk)return loop(a,b);if(a.wijk&&b.wijk)return pad(a,b).map(punt);if(b.wijk){const l=loop(a,poort);return l&&[...l,...[P1,P2,...pad(P2,b)].map(punt)]}const l=loop(poort,b);return l&&[...pad(a,P2),P1,poort].map(punt).concat(l)}}
 w.legal=(x,y,m=5)=>{if(x<8||y<8||x>w.W-8||y>H-8&&!inZuid(x,y,m)&&!inPoort(x,y,m)&&!inHaven(x,y,m)&&!inDorp(x,y,m)&&!inCampus(x,y,m))return false;for(const p of w.planes)if(Math.abs(x-p.x)<8+m&&Math.abs(y-p.y)<44+m)return false;for(const b of w.buildings)if(inside(b,x,y,m))return false;if(w.kavels&&x>W&&w.kavels.some(k=>k.vol&&inside(k.vak,x,y,m)))return false;if(w.woon&&x>W&&w.woon.kavels.some(k=>k.vol&&inside(k.vak,x,y,m)))return false;if(w.toren.vol&&inside(w.toren,x,y,m))return false;if(y>H&&w.zuid.kavels.some(k=>k.vol&&inside(k.vak,x,y,m)))return false;if(w.fest&&w.fest.vol&&inside(w.fest,x,y)&&w.fest.blok.some(b=>inside(b,x,y,m)))return false;if(w.kermis&&y>w.kermis.vak.y&&(w.kermis.vast.some(r=>inside(r,x,y,m))||Object.values(w.kermis.park).some(r=>r.vol&&inside(r.blok||r,x,y,m))||w.kermis.centrum.vol&&inside(w.kermis.centrum,x,y,m)))return false;if(w.club&&x>W&&w.club.blokken.some(b=>inside(b,x,y,m)))return false;if(w.onRoad(x,y))return true;if(inside(w.rail,x,y,1))return false;return !w.water.some(r=>inside(r,x,y,1))};
 // --- Dorpen buiten de stad: twee dorpen, een weiland met een molen en een grasvliegveld, onderaan de kaart. ---
 {const y=w.diep,ty=y+70,sy=ty+210,mid=Math.round(W/2),n=DORPEN[name]||['Weiderwoud','Lindeveen'],PW=w.poortwijk,lx=PW?755:Z.x+27,l0=PW?PW.ty:Z.sy[2],D=w.dorp={x:40,y,w:W-80,h:830,ty,sy,iy:ty+590,ox:78,mid,laan:{x:lx-26,y:l0-20,w:52,h:ty-l0+30},lx,l0,baan:{x:100,y:ty+330,w:W-200,h:70},veld:{x:mid,y:ty+222},huizen:[]};
  D.dorpen=[[n[0],100,Math.round(W*.37)],[n[1],Math.round(W*.63),W-100]].map(([naam,x0,x1],i)=>({naam,x0,x1,x:Math.round((x0+x1)/2),i}));D.kol=[D.dorpen[0].x,mid,D.dorpen[1].x];
  for(const d of D.dorpen){let r=0;for(const [cy,om,s,type] of[[ty+62,ty,44,'huis'],[sy-62,sy,44,'huis'],[sy+64,sy,50,'villa']]){const k=Math.floor((d.x1-d.x0)/76),rest=(d.x1-d.x0-k*76)/2;for(let i=0;i<k;i++){const cx=Math.round(d.x0+rest+76*(i+.5));if(r<2&&Math.abs(cx-d.x)<58)continue;const rand=d.i?i:k-1-i;D.huizen.push({naam:d.naam,cx,cy,om,s:rand===0&&r<2?54:s,type:rand===0&&r<2?'kantoor':type})}r++}}
  D.huizen.push({naam:n[0],cx:Math.round(W*.43),cy:ty+105,om:ty,s:46,type:'molen'},{naam:n[1],cx:Math.round(W*.57),cy:ty+105,om:ty,s:56,type:'kerk'},{cx:mid,cy:sy+72,om:sy,s:64,type:'vlieg'});
  // Bedrijventerrein onder het vliegveld: twee rijen extra bouwkavels, genummerd na de kavels aan de zuidrand.
  {const a=130,e=W-90,n=Math.floor((e-a)/116),q=(e-a-n*116)/2,z=Z.kavels.length;for(let i=0;i<n*2;i++){const cx=a+q+116*(i%n+.5),s=i<n?-1:1,cy=D.iy+s*96;Z.kavels.push({key:name+':bouw-'+(z+i),nr:z+i,cx,cy,x:cx,y:D.iy+s*24,vak:{x:cx-50,y:cy-50,w:100,h:100},vol:false,ind:true})}}
  w.toren={x:mid-66,y:D.baan.y-38,w:24,h:24,vol:false};w.toren.vak=w.toren;
  w.diep=y+830}
 // --- 0.71: de Schoolwijk onder de dorpen: scholen, kazerne, autogangs, huiskraan en twee landingsbanen. ---
 {const D=w.dorp,y=w.diep;w.campus={x:40,y,w:W-80,h:700,ay:y+130,by:y+380,kol:[D.ox,D.mid,W-78],huizen:[]};w.diep=y+700;w.pedaal={x:40,y:w.diep,w:W-80,h:850,ay:w.diep+130,by:w.diep+400,kol:[70,D.mid,W-78],huizen:[]};{const mx=D.mid,ky=w.diep+585;w.kermis={key:name+':kermis',name:'Kermis',cx:mx,x:mx,y:ky,vak:{x:mx-190,y:ky-5,w:380,h:250},rad:{x:mx-112,y:ky+75,s:{x:mx-112,y:ky+108}},baan:{x:mx+20,y:ky+92,w:160,h:112,s:{x:mx+8,y:ky+150}},tent:{x:mx+100,y:ky+30,s:{x:mx+100,y:ky+62}},vast:[{x:mx-160,y:ky+62,w:96,h:26},{x:mx+20,y:ky+92,w:160,h:112},{x:mx+62,y:ky+12,w:76,h:32}],park:{baan:{x:mx+215,y:ky,w:390,h:235,cx:mx+410,cy:ky+118,vol:false,s:{x:mx+410,y:ky+231},blok:{x:mx+374,y:ky+176,w:72,h:42}},spook:{x:mx-320,y:ky+20,w:110,h:70,vol:false,s:{x:mx-265,y:ky+106}},hotel:{x:mx-480,y:ky+10,w:120,h:90,vol:false,s:{x:mx-420,y:ky+116}}},centrum:{key:name+':centrum',x:mx+650,y:ky+10,w:320,h:150,vol:false,s:{x:mx+810,y:ky+176}}}}w.diep+=850}
 const CA=w.campus,inCampus=(x,y,m)=>y>CA.y-20&&inside({x:CA.x,y:CA.y-20,w:CA.w,h:CA.h+w.pedaal.h+20},x,y,-m);
 const DP=w.dorp,inDorp=(x,y,m)=>y>DP.laan.y&&(inside(DP,x,y,-m)||inside(DP.laan,x,y,-m));
 w.nearestFree=(x,y,m=5)=>{for(let r=0;r<900;r+=6)for(let k=0;k<(r?16:1);k++){const p={x:x+Math.cos(k*Math.PI/8)*r,y:y+Math.sin(k*Math.PI/8)*r};if(w.legal(p.x,p.y,m))return p}return {...w.spawn}};
 // Te koop: panden aan de straat, bereikbare hofwoningen en bekende gebouwen. De sleutel hangt aan de plek, niet aan het volgnummer.
 {const C=8,gw=Math.ceil(W/C),gh=Math.ceil(w.diep/C),no=new Uint8Array(gw*gh),paint=(r,m,v)=>{for(let y=Math.max(0,Math.ceil((r.y-m)/C));y<=Math.min(gh-1,(r.y+r.h+m)/C);y++)for(let x=Math.max(0,Math.ceil((r.x-m)/C));x<=Math.min(gw-1,(r.x+r.w+m)/C);x++)no[y*gw+x]=v};
  for(const q of w.water)paint(q,1,1);paint(w.rail,1,1);for(const q of w.roads)paint(q,0,0);for(const b of w.buildings)paint(b,5,1);
  paint({x:0,y:H-4,w:W,h:w.diep-H+8},0,1);paint({...Z,x:Z.x+8,y:Z.y+8,w:Z.w-16,h:Z.h-16},0,0);paint({x:Z.laan.x+5,y:H-12,w:Z.laan.w-10,h:Z.y-H+28},0,0);if(PW){for(const c of[PW.wx,PW.ox])paint({x:c-20,y:PW.y-60,w:40,h:90},0,0);paint({x:PW.x+8,y:PW.y+8,w:PW.w-16,h:PW.h-16},0,0);for(const q of PW.wijken){for(const r of q.muur)paint(r,6,1);if(q.id==='gang')paint(q.poort,6,1);else for(const k of q.plek)paint({x:k.cx-25,y:k.cy-25,w:50,h:50},5,1)}}if(HV){paint({x:HV.x+8,y:HV.ty-22,w:HV.w-16,h:244},0,0);paint({x:HV.x+HV.w-20,y:HV.ty-20,w:60,h:40},0,0);for(let i=0;i<5;i++)paint({x:68+i*140,y:HV.ty+38,w:84,h:84},5,1);for(const r of HV.vast)paint(r,5,1)}for(const q of Z.huizen)paint({x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s},5,1);paint({x:DP.x+8,y:DP.y+8,w:DP.w-16,h:DP.h-16},0,0);paint({x:DP.laan.x+7,y:DP.laan.y+12,w:DP.laan.w-14,h:DP.laan.h},0,0);paint({x:CA.x+8,y:CA.y-20,w:CA.w-16,h:CA.h+12},0,0);paint({x:CA.x+8,y:w.pedaal.y-20,w:CA.w-16,h:w.pedaal.h+12},0,0);for(const q of[...campusPlan(w,W),...pedaalPlan(w,W)])paint({x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s},5,1);for(const q of DP.huizen)paint({x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s},5,1);
  const q=[Math.round(w.spawn.y/C)*gw+Math.round(w.spawn.x/C)];no[q[0]]=2;while(q.length){const c=q.pop(),x=c%gw;for(const n of[x>1?c-1:-1,x<gw-2?c+1:-1,c-gw,c+gw])if(n>=0&&n<gw*gh&&!no[n]){no[n]=2;q.push(n)}}
  // Kortste looproute om gebouwen heen (voor achtervolgingen), over hetzelfde raster.
  const near=(x,y)=>{const cx=Math.round(x/C),cy=Math.round(y/C);for(let r=0;r<5;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=cx+i,Y=cy+j;if(X>0&&Y>0&&X<gw&&Y<gh&&no[Y*gw+X]===2)return Y*gw+X}return -1};
  w.hunt=(from,to)=>{const a=near(from.x,from.y),b=near(to.x,to.y);if(a<0||b<0)return Math.max(from.x,to.x)>W?[{x:to.x,y:to.y}]:null;const prev=new Int32Array(gw*gh).fill(-1),q=[b];prev[b]=b;for(let k=0;k<q.length&&prev[a]<0;k++){const c=q[k];for(const n of[c-1,c+1,c-gw,c+gw])if(n>=0&&n<gw*gh&&no[n]===2&&prev[n]<0){prev[n]=c;q.push(n)}}if(prev[a]<0)return null;const o=[];for(let c=a;c!==b;){c=prev[c];o.push({x:c%gw*C,y:(c/gw|0)*C})}return o};
  const door=b=>{for(const [dx,dy]of DIR){const x=b.cx+dx*(b.w/2+10),y=b.cy+dy*(b.h/2+10),g=Math.round(y/C)*gw+Math.round(x/C);if(no[g]===2&&w.legal(x,y))return {x,y}}return null};
  w.estates=[];for(const b of w.buildings){if(b.shop||b.hq||b.cbr||b.civic||b.kind!=='huis'&&!b.name||b.kind==='huis'&&!b.front&&!b.hof)continue;const p=b.hof?door(b):w.address(b.cx,b.cy);if(!p)continue;const type=b.kind!=='huis'?b.kind:b.hof?'hof':b.roof==='gevel'?'gracht':b.roof==='plat'?(b.district==='Stationsgebied'?'kantoor':'flat'):'huis';w.estates.push({key:name+':pand-'+Math.round(b.cx)+'-'+Math.round(b.cy),type,name:b.name||null,building:b.id,cx:b.cx,cy:b.cy,...p})}
  const n={};for(const e of w.estates)if(!e.name){const l={huis:'Woonhuis',hof:'Hofwoning',gracht:'Grachtenpand',flat:'Appartementen',kantoor:'Kantoor'}[e.type]+' '+w.buildings[e.building].district;n[l]=(n[l]||0)+1;e.name=l+' '+n[l]}}
 const near=(t,x,y)=>w.lines.find(l=>l.type===t).stops.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 const S=w.spawn;w.garages=[{x:S.x,y:S.y-25,type:'auto',a:Math.PI},{x:S.x,y:S.y+25,type:'taxi',a:Math.PI},{x:S.x,y:S.y+75,type:'bus',a:Math.PI},{x:S.x-34,y:S.y-60,type:'tram'},{x:S.x+36,y:S.y-60,type:'metro'},{x:S.x-34,y:S.y+45,type:'trein'},...[['politie','politie'],['brandweer','brandweer'],['ziekenhuis','ambulance']].map(([k,type])=>({...w.civic[k].bay,type}))];
 w.centralStop=t=>near(t,S.x,S.y);
 // --- Groen en verlichting ---
 const treeOk=(x,y)=>x>8&&y>8&&x<W-8&&y<H-8&&!w.roads.some(r=>inside(r,x,y,3))&&!inside(w.rail,x,y,4)&&!w.water.some(r=>inside(r,x,y,5))&&!w.buildings.some(b=>inside(b,x,y,7))&&!w.plazas.some(r=>inside(r,x,y,4))&&!w.platforms.some(r=>inside(r,x,y,4));
 for(const p of w.parks)for(let i=0;i<p.w*p.h/1700;i++){const x=p.x+rand()*p.w,y=p.y+rand()*p.h;if(treeOk(x,y))w.trees.push({x,y,s:.9+rand()*.5})}
 for(let i=0;i<W*H/9000;i++){const x=rand()*W,y=rand()*H;if(treeOk(x,y)&&!w.trees.some(t=>Math.hypot(t.x-x,t.y-y)<22))w.trees.push({x,y,s:.7+rand()*.5})}
 for(const r of w.water)if(r.wharf)for(let y=r.y+30;y<r.y+r.h;y+=62)for(const x of[r.x-9,r.x+r.w+9])if(treeOk(x,y))w.trees.push({x,y,s:.7});
 for(const e of edges)if(e.d<2)for(let s=80;s<e.len-60;s+=110){const a=nodes[e.a],side=(s/110|0)%2?31:-31;w.lamps.push({x:a.x+e.dx*s-e.dy*side,y:a.y+e.dy*s+e.dx*side})}
 // --- Klimparcours en munten ---
 {const pts=[...w.homes,...w.businesses,...Object.values(w.civic)],vast=[S,...w.garages,...w.lines.flatMap(l=>l.stops),...w.hqs,w.cbr];w.obby=null;
  for(const [gap,z] of[[36,108],[32,98],[30,92]]){const spots=[],last=z/12|0,vrij=(x,y)=>{for(const [i,j] of[[0,0],[last,last],[last,0],[0,last],[last>>1,last>>1]])if(!goed(x+i*12,y+j*12))return false;for(let j=0;j<=last;j++)for(let i=0;i<=last;i++)if(!goed(x+i*12,y+j*12))return false;return goed(x+z,y+z)},memo=new Map(),goed=(x,y)=>{const k=x*10000+y;let v=memo.get(k);if(v===undefined)memo.set(k,v=w.legal(x,y,3)&&!w.onRoad(x,y));return v};
   for(let y=20;y<H-z-20;y+=12)for(let x=20;x<W-z-20;x+=12){if(vast.some(p=>p.x>x-22&&p.x<x+z+22&&p.y>y-22&&p.y<y+z+22)||!vrij(x,y))continue;spots.push({x,y,k:Math.hypot(x-S.x,y-S.y)+(pts.some(p=>p.x>x-8&&p.x<x+z+8&&p.y>y-8&&p.y<y+z+8)?1e4:0)})}
   spots.sort((a,b)=>a.k-b.k);const o=spots.slice(0,25).find(o=>w.hunt(S,{x:o.x+4,y:o.y+18}));if(!o)continue;
   const cell=[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1],[1,1]],col=['#ff5a5f','#ff9f1c','#ffd93d','#5bd75b','#2ec4b6','#3a86ff','#8c5bff','#ff6fb5','#ffffff'];
   w.obby={x:o.x+4,y:o.y+18,size:z,steps:cell.map(([i,j],k)=>({x:o.x+18+i*gap,y:o.y+18+j*gap,r:gap*.3,top:k<8?6+k*6:56,color:col[k]}))};
   w.trees=w.trees.filter(t=>!(t.x>o.x-6&&t.x<o.x+z+6&&t.y>o.y-6&&t.y<o.y+z+6));break}
  w.coins=[];for(const h of w.homes)if(w.coins.length<40&&w.coins.every(c=>Math.hypot(c.x-h.x,c.y-h.y)>190)&&w.hunt(S,h))w.coins.push({x:h.x,y:h.y,z:0});
  if(w.obby)for(const k of[2,5,8])w.coins.push({x:w.obby.steps[k].x,y:w.obby.steps[k].y,z:w.obby.steps[k].top})}
 if(AIRPORTS[name])highway();
 // --- Snelweg met vliegveld of verzorgingsplaats: komt er helemaal aan het eind bij, zodat de stad zelf niet verandert ---
 function highway(){
  const port=AIRPORTS[name],r=rng(4000+cfg.seed),last=X.length-1;
  const y=row.y,x0=W+2600,x1=x0+760,n0=nodes[nid(last,row.j)],first=nodes.length,e0=edges.length;
  const pts=[[x0,y],[x0,y-360],[x1,y-360],[x1,y+360],[x0,y+360]];pts.forEach(([px,py],k)=>nodes.push({id:first+k,i:last+1+(k===2||k===3?1:0),j:row.j,x:px,y:py,out:[null,null,null,null],signal:false,camera:false,phase:0}));
  for(let k=0;k<5;k++)for(const sy of[-1,1])for(const sx of[-1,1])corners.push({x:pts[k][0]+sx*WALK,y:pts[k][1]+sy*WALK,adj:[]});
  const road=(p,q)=>{for(const [a,b] of[[p,q],[q,p]]){const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y),d=DIR.findIndex(v=>v[0]===dx&&v[1]===dy),e={id:edges.length,a:a.id,b:b.id,d,dx,dy,len:Math.abs(b.x-a.x)+Math.abs(b.y-a.y),barrier:null};edges.push(e);a.out[d]=e.id}},P=k=>nodes[first+k];
  road(n0,P(0));road(P(0),P(1));road(P(1),P(2));road(P(3),P(2));road(P(4),P(3));road(P(0),P(4));
  const added=edges.slice(e0);for(const e of added)if(e.d<2){const a=nodes[e.a],b=nodes[e.b];w.roads.push({x:a.x-ROAD,y:a.y-ROAD,w:b.x-a.x+2*ROAD,h:b.y-a.y+2*ROAD,e:e.id});for(const s of[-1,1])e.d===0?link(cid(e.a,1,s),cid(e.b,-1,s),null):link(cid(e.a,s,1),cid(e.b,s,-1),null)}
  links.find(l=>l.a===cid(n0.id,1,-1)&&l.b===cid(n0.id,1,1)).zebra={node:n0.id,arm:0};
  for(let k=0;k<5;k++){const n=P(k),z=d=>n.out[d]!==null?{node:n.id,arm:d}:null;link(cid(n.id,-1,-1),cid(n.id,1,-1),z(3));link(cid(n.id,-1,1),cid(n.id,1,1),z(1));link(cid(n.id,-1,-1),cid(n.id,-1,1),z(2));link(cid(n.id,1,-1),cid(n.id,1,1),z(0))}
  w.W=port.air?x1+400:x1+120;
  // Reusachtig voetbalcomplex tussen de stad en de verzorgingsplaats, alleen bij Utrecht.
  if(name==='Utrecht'){const gx=W+80,gb=2330,top=y-1030,sx=W+620,sy=top+30,sw=1240,sh=780,d=150,poort=70,v={x:sx+d+30,y:sy+d+20,w:sw-2*d-60,h:sh-2*d-40},goal=46,st=(x,y,w,h,c)=>w0.push({x,y,w,h,c}),w0=w.strips,lijn='#f3f3ee';
   const veld=(q,n)=>{for(let i=0;i<n;i++)st(q.x+i*q.w/n,q.y,q.w/n+.5,q.h,i%2?'#4f9b4a':'#5bab54');st(q.x,q.y,q.w,3,lijn);st(q.x,q.y+q.h-3,q.w,3,lijn);st(q.x,q.y,3,q.h,lijn);st(q.x+q.w-3,q.y,3,q.h,lijn);st(q.x+q.w/2-1.5,q.y,3,q.h,lijn);for(const a of[q.x,q.x+q.w-q.w*.13]){const b=q.h*.46,z=q.y+q.h/2-b/2;st(a,z,q.w*.13,3,lijn);st(a,z+b,q.w*.13,3,lijn);st(a===q.x?a+q.w*.13-3:a,z,3,b,lijn)}for(let i=0;i<28;i++){const a=i/28*Math.PI*2,r=q.h*.14;st(q.x+q.w/2+Math.cos(a)*r-2,q.y+q.h/2+Math.sin(a)*r-2,4,4,lijn)}};
   st(gx,top,gb,980,'#86a36b');st(sx-30,sy+sh,sw+60,y-60-sy-sh,'#8f979a');st(sx+sw/2-45,sy+sh-d,90,d+10,'#b8ab90');for(let i=0;i<24;i++)if(Math.abs(i-11.5)>2)st(sx+10+i*52,y-190,2,70,lijn);st(sx+d-6,sy+d-6,sw-2*d+12,sh-2*d+12,'#c2634a');veld(v,14);
   const oefen=[{x:gx+40,y:top+90,w:430,h:300},{x:gx+40,y:top+480,w:430,h:300},{x:sx+sw+50,y:top+90,w:380,h:300},{x:sx+sw+50,y:top+480,w:380,h:300}];for(const q of oefen)veld(q,8);
   w.club={name:'Voetbalstadion',...w.address(sx+sw/2,y-60),veld:v,goal,oefen,rand:{x:sx,y:sy,w:sw,h:sh},plein:{x:gx,y:top,w:gb,h:980},blokken:[{x:sx,y:sy,w:sw,h:d,k:'n'},{x:sx,y:sy+d,w:d,h:sh-2*d,k:'w'},{x:sx+sw-d,y:sy+d,w:d,h:sh-2*d,k:'o'},{x:sx,y:sy+sh-d,w:sw/2-poort,h:d,k:'z'},{x:sx+sw/2+poort,y:sy+sh-d,w:sw/2-poort,h:d,k:'z'}]}}
  const near=q=>q.y>y-ROAD-8&&q.y<y+ROAD+8&&q.x>X[last]+ROAD;w.trees=w.trees.filter(t=>!near(t));w.lamps=w.lamps.filter(t=>!near(t));
  const zet=(x,y,s,h,o)=>w.buildings.push({id:w.buildings.length,x:x-s/2,y:y-s/2,w:s,h:s,z:h,cx:x,cy:y,district:w.districtAt(x,y),...o});
  zet(W+300,y+112,56,24,{kind:'tank',name:'Tankstation Snelweg'});w.snelTank=w.buildings[w.buildings.length-1];
  if(port.air){
   for(let i=0;i<3;i++)zet(x0+150+i*124,y-252,120,i===1?52:42,{kind:'station',name:i===1?port.label:null});
   zet(x1-100,y-270,40,170,{kind:'toren',name:'Verkeerstoren'});zet(x0+130,y+245,104,46,{kind:'hal',name:'Hangar'});zet(x0+250,y+245,104,46,{kind:'hal',name:null});
   w.strips.push({x:x0+70,y:y-180,w:620,h:360,c:'#8f979a'},{x:x1+150,y:0,w:110,h:H,c:'#4d5458'},{x:x1+44,y:y-30,w:110,h:60,c:'#7e868a'});for(let q=30;q<H-60;q+=90)w.strips.push({x:x1+203,y:q,w:4,h:46,c:'#f3f3ee'});for(const q of[24,H-70])for(let i=0;i<6;i++)w.strips.push({x:x1+162+i*16,y:q,w:8,h:44,c:'#f3f3ee'});
   w.planes=[0,1,2,3].map(i=>({x:x0+150+i*146,y:y+20,z:0,a:-Math.PI/2,color:['#2f7fd0','#e0632c','#1fa38a','#8c5bff'][i]}));
   const rx=x1+205,flight=t=>{t%=52;if(t<6)return {x:rx,y:H-70,z:0,a:-Math.PI/2,color:'#2f7fd0'};if(t<20){const d=9*(t-6)**2;return {x:rx,y:H-70-d,z:Math.max(0,d-650)*.3,a:-Math.PI/2,color:'#2f7fd0'}}if(t>30&&t<48){const d=8*(46-Math.min(46,t))**2;return {x:rx,y:70+d,z:Math.max(0,d-600)*.28,a:-Math.PI/2,color:'#e0632c'}}return null};
   w.airport={name:port.label,...w.address(x0+274,y-252),flight};
  }else{zet(x0+240,y-245,104,44,{kind:'hal',name:port.label});w.strips.push({x:x0+70,y:y-180,w:420,h:200,c:'#8f979a'});for(let i=0;i<9;i++)w.strips.push({x:x0+90+i*44,y:y-170,w:2,h:70,c:'#f3f3ee'})}
  // Nieuw-Eindhoven: bouwgrond met straten, 36 kavels en een plein met twee herkenningspunten.
  if(name==='Eindhoven'){const px=c=>2240+220*c,py=r=>670+220*r,st=(x,y,w,h,c)=>w0.push({x,y,w,h,c}),w0=w.strips,x1=px(0)-70,bw=2270,y1=py(0)-70,bh=950,weg='#555c62',stoep='#b5aea0';
   st(x1-14,y1-14,bw+28,bh+28,stoep);st(x1,y1,bw,bh,weg);const poort=[2,5,8].map(c=>({x:px(c)-35,y:y+60}));for(const p of poort)st(p.x-35,y+30,70,y1-y-20,weg);
   for(let r=0;r<=4;r++)for(let q=x1+20;q<x1+bw-20;q+=44)if(Math.abs((q-x1)%220-35)>30)st(q,py(r)-36,20,2,'#e9e6da');w.kavels=[];
   for(let r=0;r<4;r++)for(let c=0;c<10;c++){if((c===4||c===5)&&(r===1||r===2))continue;const X=px(c),Y=py(r),nr=w.kavels.length;st(X-10,Y-10,170,170,stoep);st(X,Y,150,150,'#93a86a');w.kavels.push({key:'Eindhoven:kavel-'+nr,nr,cx:X+75,cy:Y+75,x:X+75,y:Y+156,vak:{x:X+25,y:Y+25,w:100,h:100},vol:false})}
   const X=px(4),Y=py(1);st(X-10,Y-10,390,390,stoep);st(X,Y,370,370,'#c4b69a');for(let q=0;q<370;q+=37)st(X+q,Y,1,370,'#a89a7e');
   zet(X+105,Y+185,124,66,{kind:'schotel',name:'De Schotel'});zet(X+290,Y+120,50,250,{kind:'lichttoren',name:'De Lichttoren'});const b=w.buildings.slice(-2);w.trots=b.map((b,i)=>({key:'Eindhoven:trots-'+i,trots:b.kind,cx:b.cx,cy:b.cy,x:b.cx,y:b.y+b.h+16}));
   w.nieuw={x:x1,y:y1,w:bw,h:bh,sx:Array.from({length:11},(_,c)=>px(c)-35),sy:[0,1,2,3,4].map(r=>py(r)-35),poort,plein:{x:X+210,y:Y+300}};
   for(const k of w.kavels){w.trees.push({x:k.cx-68,y:k.cy+68,s:.7},{x:k.cx+68,y:k.cy-68,s:.65});w.lamps.push({x:k.cx+80,y:k.cy+80})}for(const o of[20,350])for(const q of[20,350])w.trees.push({x:X+o,y:Y+q,s:1})}
  // Nieuwe woonwijk bij Utrecht: twaalf lege kavels met straten aan de zuidkant van de snelweg.
  if(name==='Utrecht'){const px=c=>2950+220*c,py=r=>1275+220*r,st=(x,y,w,h,c)=>w0.push({x,y,w,h,c}),w0=w.strips,x1=px(0)-70,bw=1390,y1=py(0)-70,bh=510,weg='#555c62',stoep='#b5aea0',poort=[1,4].map(c=>({x:px(c)-35,y:y+60}));st(x1-14,y1-14,bw+28,bh+28,stoep);st(x1,y1,bw,bh,weg);for(const p of poort)st(p.x-35,y+30,70,y1-y-20,weg);
   for(let r=0;r<=2;r++)for(let q=x1+20;q<x1+bw-20;q+=44)if(Math.abs((q-x1)%220-35)>30)st(q,py(r)-36,20,2,'#e9e6da');const kavels=[];for(let r=0;r<2;r++)for(let c=0;c<6;c++){const X=px(c),Y=py(r),nr=kavels.length;st(X-10,Y-10,170,170,stoep);st(X,Y,150,150,'#93a86a');kavels.push({key:'Utrecht:woon-'+nr,nr,cx:X+75,cy:Y+75,x:X+75,y:Y+156,vak:{x:X+25,y:Y+25,w:100,h:100},vol:false});w.trees.push({x:X+7,y:Y+143,s:.7},{x:X+143,y:Y+7,s:.65});w.lamps.push({x:X+155,y:Y+155})}
   w.woon={x:x1,y:y1,w:bw,h:bh,kavels,poort,sx:Array.from({length:7},(_,c)=>px(c)-35),sy:[0,1,2].map(r=>py(r)-35),plein:{x:px(3)-35,y:py(1)-35}}}
  w.highway={y,from:W,to:x0,road:port.road,exit:{x:port.air?W+700:x0-150,y},east:{x:W+900,y:y+LANE,a:0},west:{x:x0-420,y:y-LANE,a:Math.PI}};
  w.signs=[{x:W+260,y,text:port.air?port.label+' ↑':port.road+' · Schiphol / Eindhoven ↑'},{x:x0-260,y,text:port.air?port.label:port.label},{x:W+1500,y,text:port.road}];
  const city=w.districtAt,limit=w.limitAt;w.onHighway=(px,py)=>px>W&&px<x0-60&&Math.abs(py-y)<60;w.limitAt=(px,py)=>w.onHighway(px,py)?100:limit(px,py);w.placeAt=(px,py)=>px<=W?city(px,py):w.club&&inside(w.club.plein,px,py)?'Voetbalcomplex':w.woon&&inside(w.woon,px,py,14)?'Nieuwe woonwijk':w.nieuw&&inside(w.nieuw,px,py,14)?'Nieuw-Eindhoven':px<x0-60?'Snelweg '+port.road:port.label;
  const vrij=(px,py)=>!w.roads.some(q=>inside(q,px,py,6))&&!w.buildings.some(b=>inside(b,px,py,10))&&!w.strips.some(q=>inside(q,px,py,10));for(let i=0;i<420;i++){const px=W+20+r()*(w.W-W-40),py=20+r()*(H-40);if(vrij(px,py))w.trees.push({x:px,y:py,s:.7+r()*.6})}
  for(let q=W+80;q<x0-60;q+=150)w.lamps.push({x:q,y:y+((q/150|0)%2?ROAD+2:-ROAD-2)});
 }
 w.onHighway=w.onHighway||(()=>false);w.placeAt=w.placeAt||w.districtAt;
 // --- Rechtbank: een gewoon pand dicht bij het politiebureau krijgt een nieuwe functie; niets verschuift. ---
 {const p=w.civic.politie,e=w.estates.filter(e=>w.buildings[e.building].kind==='huis'&&!['hof'].includes(e.type)&&w.buildings[e.building].w>=46&&Math.hypot(e.cx-p.cx,e.cy-p.cy)>150).sort((a,b)=>Math.hypot(a.cx-p.cx,a.cy-p.cy)-Math.hypot(b.cx-p.cx,b.cy-p.cy))[0],b=w.buildings[e.building];b.kind='rechtbank';b.name='Rechtbank';b.z=Math.max(40,Math.min(52,b.z));w.estates=w.estates.filter(q=>q!==e);w.court={name:'Rechtbank',building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}
 // --- Autobedrijf: een gewoon pand dicht bij het vervoersplein; ook hier verschuift niets. ---
 {const g=w.garages.find(g=>g.type==='auto'),far=[...Object.values(w.civic),w.court],e=w.estates.filter(e=>w.buildings[e.building].kind==='huis'&&e.type!=='hof'&&w.buildings[e.building].w>=46&&far.every(c=>Math.hypot(e.cx-c.cx,e.cy-c.cy)>90)).sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y))[0],b=w.buildings[e.building];b.kind='autobedrijf';b.name='Autobedrijf';b.z=26;w.estates=w.estates.filter(q=>q!==e);w.autos={name:'Autobedrijf',building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}
 // --- Autopanden: zes gewone panden per stad worden garagebox, loods of showroom. De sleutel blijft gelijk en `was` bewaart hoe het pand eerst was. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.lines.flatMap(l=>l.stops)],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&b.w>=46&&vol.every(q=>d(q,e)>85)}).sort((a,b)=>d(a,w.autos)-d(b,w.autos)),uit=[];
  for(const ruim of[420,300,200,120])for(const e of c)if(uit.length<6&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);
  const n={};uit.forEach((e,i)=>{const b=w.buildings[e.building],type=['box','loods','showroom','box','loods','box'][i],z={box:20,loods:30,showroom:24}[type],basis={box:'Garagebox',loods:'Autoloods',showroom:'Autoshowroom'}[type]+' '+b.district;n[basis]=(n[basis]||0)+1;const name=basis+(n[basis]>1?' '+n[basis]:'');e.was={type:e.type,name:e.name,kind:b.kind,bname:b.name,z:b.z};e.type=type;e.name=name;b.kind='autopand';b.soort=type;b.name=name;b.z=z});w.autopanden=uit}
 // --- Zwarte markt: een kraam op een rustig, bereikbaar plekje. Neemt geen pand in. ---
 {const vast=[S,...w.garages,...w.lines.flatMap(l=>l.stops),...w.hqs,w.cbr,...w.businesses,...Object.values(w.civic),...w.coins],o=w.obby,c=[];w.market=null;
  for(let y=30;y<H-50;y+=14)for(let x=30;x<cfg.W-50;x+=14){const d=Math.hypot(x-S.x,y-S.y);if(d<260||d>1000||vast.some(p=>Math.hypot(p.x-x,p.y-y)<48)||o&&x>o.x-30&&x<o.x+o.size+30&&y>o.y-50&&y<o.y+o.size+30)continue;let ok=true;for(let i=-18;i<=18&&ok;i+=6)for(let j=-24;j<=12&&ok;j+=6)if(!w.legal(x+i,y+j,3)||w.onRoad(x+i,y+j))ok=false;if(ok)c.push({x,y,k:Math.abs(d-450)})}
  // Liefst met veel ruimte eromheen, zodat de camera er goed bij kan.
  c.sort((a,b)=>a.k-b.k);for(const q of[64,50,38,0]){w.market=c.filter(p=>!w.buildings.some(b=>hits(b,{x:p.x-q,y:p.y-q*.6,w:2*q,h:q*1.6}))).slice(0,40).find(p=>{const h=w.hunt(S,p);return h&&h.length})||null;if(w.market)break}if(w.market){const m=w.market;m.name='Zwarte markt';w.trees=w.trees.filter(t=>Math.abs(t.x-m.x)>26||Math.abs(t.y-m.y+6)>28)}}
 // --- Uitgaan: gewone panden worden club, bar of coffeeshop. Sleutels en ligging blijven gelijk; `zetNacht` draait het terug als het pand al van jou is. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.lines.flatMap(l=>l.stops)],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&b.w>=40&&vol.every(q=>d(q,e)>75)}).sort((a,b)=>d(a,S)-d(b,S)),uit=[];
  const lijst=NACHT.slice(0,name==='Utrecht'?9:5);for(const ruim of[330,220,140,80])for(const e of c)if(uit.length<lijst.length&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);
  w.nacht=uit.map((e,i)=>{const [type,label]=lijst[i],b=w.buildings[e.building];return {e,b,naam:b.name,aan:false,zaak:{key:name+':'+type+'-'+(40+i),type,name:label,nacht:true,building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy)}}});
  w.zetNacht=(n,aan)=>{if(n.aan===aan)return;n.aan=aan;if(aan){n.b.shop=n.zaak.type;n.b.name=n.zaak.name;w.businesses.push(n.zaak);w.estates=w.estates.filter(e=>e!==n.e)}else{delete n.b.shop;n.b.name=n.naam;w.businesses.splice(w.businesses.indexOf(n.zaak),1);w.estates.push(n.e)}};
  for(const n of w.nacht)w.zetNacht(n,true)}
 // --- Bijzonder vastgoed: gewone panden met een eigen functie. De sleutel blijft gelijk; `was` bewaart het oude type voor wie het pand al had. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.lines.flatMap(l=>l.stops)],uit=[];const L=[['kas','Kas',16],['villa','Villa',34],['penthouse','Penthouse',84],['hotel','Hotel',76],['student','Studentenhuis',52],['bioscoop','Bioscoop',44],['kas','Kas',16],['villa','Villa',34],['winkelcentrum','Winkelcentrum',38],['penthouse','Penthouse',84],['student','Studentenhuis',52],['kas','Kas',16],['villa','Villa',34],['hotel','Hotel',76]],
   c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=36&&vol.every(q=>d(q,e)>62)}).sort((a,b)=>(a.cx*7+a.cy*13)%97-(b.cx*7+b.cy*13)%97);
  for(const ruim of[380,260,170,90])for(const e of c)if(uit.length<L.length&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);
  const n={};uit.forEach((e,i)=>{const [type,naam,z]=L[i],b=w.buildings[e.building],t=naam+' '+b.district;n[t]=(n[t]||0)+1;e.was={type:e.type,name:e.name,bname:b.name,z:b.z};e.type=type;e.name=t+(n[t]>1?' '+n[t]:'');b.name=e.name;b.z=z});w.bijzonder=uit}
 // --- Banken: vier gewone panden worden een bank. `zetBank` draait het terug als het pand al van jou is. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.lines.flatMap(l=>l.stops)],uit=[],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=40&&vol.every(q=>d(q,e)>62)}).sort((a,b)=>d(a,S)-d(b,S));
  for(const ruim of[600,450,320,200,110])for(const e of c)if(uit.length<4&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);
  const n={};w.bankPanden=uit.map((e,i)=>{const b=w.buildings[e.building],t='Bank '+b.district;n[t]=(n[t]||0)+1;return {e,b,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,bank:{key:name+':bank-'+i,name:t+(n[t]>1?' '+n[t]:''),building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}});w.banken=[];
  w.zetBank=(p,aan)=>{if(p.aan===aan)return;p.aan=aan;if(aan){Object.assign(p.b,{kind:'bank',name:p.bank.name,z:Math.max(40,Math.min(54,p.oud.z))});w.banken.push(p.bank);w.estates=w.estates.filter(e=>e!==p.e)}else{Object.assign(p.b,p.oud);w.banken=w.banken.filter(q=>q!==p.bank);w.estates.push(p.e)}};
  for(const p of w.bankPanden)w.zetBank(p,true)}
 // --- Casino's, transportbedrijven en één transportloods. `zetHandel` draait het terug als het pand al van jou is. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.lines.flatMap(l=>l.stops)],uit=[],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=40&&vol.every(q=>d(q,e)>62)}).sort((a,b)=>d(a,S)-d(b,S));
  const L=[['casino','Casino De Gouden Zwaan'],['transport','Transport Van Dam'],['casino','Casino Maanlicht'],['transport','Vrachtlijn Noordster'],['loods','Transportloods'],['casino','Casino Royaal'],['transport','Snelvracht De Haas']];
  for(const ruim of[420,320,220,130,70])for(const e of c)if(uit.length<L.length&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);
  const n={casino:0,transport:0,loods:0};w.casinos=[];w.transporten=[];w.loods=null;w.handelPanden=uit.map((e,i)=>{const [soort,naam]=L[i],b=w.buildings[e.building],nr=n[soort]++;return {e,b,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':'+soort+'-'+nr,nr,soort,name:naam,building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}});
  w.zetHandel=(q,aan)=>{if(q.aan===aan)return;q.aan=aan;const s=q.p.soort,l=s==='casino'?'casinos':'transporten';if(aan){Object.assign(q.b,{kind:s==='casino'?'casino':'transport',name:q.p.name,z:s==='casino'?44:30});if(s==='loods')w.loods=q.p;else w[l].push(q.p);w.estates=w.estates.filter(e=>e!==q.e)}else{Object.assign(q.b,q.oud);if(s==='loods')w.loods=null;else w[l]=w[l].filter(p=>p!==q.p);w.estates.push(q.e)}};
  for(const q of w.handelPanden)w.zetHandel(q,true)}
 // --- Tankstations: drie gewone panden per stad en één langs de snelweg. `zetTank` draait het terug als het pand al van jou is. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.handelPanden.map(q=>q.p),...w.lines.flatMap(l=>l.stops)],uit=[],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=38&&vol.every(q=>d(q,e)>58)}).sort((a,b)=>d(a,S)-d(b,S));
  for(const ruim of[600,450,320,200,110])for(const e of c)if(uit.length<3&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);w.tanks=[];if(w.snelTank){const b=w.snelTank;w.tanks.push({key:name+':tank-3',name:b.name,building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy)})}
  w.tankPanden=uit.map((e,i)=>{const b=w.buildings[e.building];return {e,b,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':tank-'+i,name:'Tankstation '+['Pitstop','De Pomp','Volgas'][i],building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}});
  w.zetTank=(q,aan)=>{if(q.aan===aan)return;q.aan=aan;if(aan){Object.assign(q.b,{kind:'tank',name:q.p.name,z:24});w.tanks.push(q.p);w.estates=w.estates.filter(e=>e!==q.e)}else{Object.assign(q.b,q.oud);w.tanks=w.tanks.filter(p=>p!==q.p);w.estates.push(q.e)}};for(const q of w.tankPanden)w.zetTank(q,true)}
 // --- Spullenwinkels: twee gewone panden per stad. `zetSpul` draait het terug als het pand al van jou is. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.handelPanden.map(q=>q.p),...w.tanks,...w.lines.flatMap(l=>l.stops)],uit=[],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=38&&vol.every(q=>d(q,e)>58)}).sort((a,b)=>d(a,S)-d(b,S));
  for(const ruim of[700,450,250,110])for(const e of c)if(uit.length<2&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);w.spulwinkels=[];
  w.spulPanden=uit.map((e,i)=>{const b=w.buildings[e.building];return {e,b,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':spul-'+i,name:['Spyshop De Loep','Gereedschap Sleutel & Zo'][i],building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}});
  w.zetSpul=(q,aan)=>{if(q.aan===aan)return;q.aan=aan;if(aan){Object.assign(q.b,{kind:'spul',name:q.p.name,z:30});w.spulwinkels.push(q.p);w.estates=w.estates.filter(e=>e!==q.e)}else{Object.assign(q.b,q.oud);w.spulwinkels=w.spulwinkels.filter(p=>p!==q.p);w.estates.push(q.e)}};for(const q of w.spulPanden)w.zetSpul(q,true)}
 // --- Goudwinkels, scooterwinkel, hotel en beveiligingsbedrijf. `zetExtra` draait het terug als het pand al van jou is. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.handelPanden.map(q=>q.p),...w.tanks,...w.spulwinkels,...w.lines.flatMap(l=>l.stops)],uit=[],c=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=38&&vol.every(q=>d(q,e)>58)}).sort((a,b)=>d(a,S)-d(b,S));
  const L=[['goud','Goudwinkel De Klomp',30],['scoot','Scooterhuis Vroem',28],['hotelp','Hotel Het Kussen',72],['beveil','Beveiliging De Uil',36],['goud','Juwelier Fonkel',30]],n={};
  for(const ruim of[380,260,170,90,60])for(const e of c)if(uit.length<L.length&&!uit.includes(e)&&uit.every(q=>d(q,e)>ruim))uit.push(e);w.extra=[];
  w.extraPanden=uit.map((e,i)=>{const b=w.buildings[e.building],[soort,naam,z]=L[i],nr=n[soort]=(n[soort]??-1)+1;return {e,b,z,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':'+soort+'-'+nr,soort,name:naam,building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}}});
  w.zetExtra=(q,aan)=>{if(q.aan===aan)return;q.aan=aan;if(aan){Object.assign(q.b,{kind:q.p.soort,name:q.p.name,z:q.z});w.extra.push(q.p);w.estates=w.estates.filter(e=>e!==q.e)}else{Object.assign(q.b,q.oud);w.extra=w.extra.filter(p=>p!==q.p);w.estates.push(q.e)}};for(const q of w.extraPanden)w.zetExtra(q,true)}
 // --- Clubhuis: één gewoon pand per stad, gekozen na alle andere winkels. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.handelPanden.map(q=>q.p),...w.tanks,...w.spulwinkels,...w.extra,...w.lines.flatMap(l=>l.stops)],e=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=38&&vol.every(q=>d(q,e)>58)}).sort((a,b)=>Math.abs(d(a,S)-480)-Math.abs(d(b,S)-480))[0];
  if(e){const b=w.buildings[e.building],q={e,b,z:34,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':clubhuis-0',soort:'clubhuis',name:'Clubhuis De Haven',building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}};w.extraPanden.push(q);w.zetExtra(q,true)}}
 // --- Magazijn en twee fabrieken per stad: gewone panden, gekozen na het clubhuis. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),n={magazijn:0,fabriek:0};for(const [soort,naam,z] of[['magazijn','Magazijn Centraal',34],['fabriek','Fabriek De Zaagtand',34],['fabriek','Fabriek Noorderlicht',34]]){const vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.handelPanden.map(q=>q.p),...w.tanks,...w.spulwinkels,...w.extra,...w.lines.flatMap(l=>l.stops)];let e=null;
  for(const r of[58,44,30])e=e||w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=38&&vol.every(q=>d(q,e)>r)}).sort((a,b)=>Math.abs(d(a,S)-620)-Math.abs(d(b,S)-620))[0];if(!e)throw Error(name+': geen plek voor '+soort);
  const b=w.buildings[e.building],q={e,b,z,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':'+soort+'-'+n[soort]++,soort,name:naam,building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}};w.extraPanden.push(q);w.zetExtra(q,true)}}
 // --- Twee scholen, een cursusgebouw en de beurs per stad (0.55): gekozen na alles wat er al was. ---
 {const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),n={school:0,cursus:0,beurs:0,meldkamer:0,museum:0,boks:0,resto:0};for(const [soort,naam,z] of[['school','Basisschool De Regenboog',30],['school','College Stadzicht',44],['cursus','Leerhuis De Trap',38],['beurs','De Stadsbeurs',50],['meldkamer','De Meldkamer',36],['museum','Museum Het Venster',46],['boks','Boksschool De Bel',32],['resto','Restaurant Het Zilveren Bord',34]]){const vol=[S,w.autos,w.court,w.cbr,...Object.values(w.civic),...w.businesses,...w.hqs,...w.garages,...w.autopanden,...w.bijzonder,...w.banken,...w.handelPanden.map(q=>q.p),...w.tanks,...w.spulwinkels,...w.extra,...w.lines.flatMap(l=>l.stops)];let e=null,l=[];
  for(const r of[58,44,30])if(!l.length||l.length<12)l=w.estates.filter(e=>{const b=w.buildings[e.building];return b.kind==='huis'&&e.type!=='hof'&&!e.was&&b.w>=38&&vol.every(q=>d(q,e)>r)}).sort((a,b)=>Math.abs(d(a,S)-520)-Math.abs(d(b,S)-520));e=l[0];if(!e)continue;
  const b=w.buildings[e.building],q={e,b,z,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':'+soort+'-'+n[soort]++,soort,name:naam,building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}};q.plekken=l.slice(0,60);w.extraPanden.push(q);w.zetExtra(q,true)}
  // Is de plek al jouw huis, dan verhuist het gebouw naar het volgende vrije pand.
  w.verhuisExtra=vrij=>{for(const q of w.extraPanden){if(!q.plekken)continue;const e=q.plekken.find(e=>vrij(e.key)&&(e===q.e||w.estates.includes(e)&&!w.nacht.some(n=>n.e===e)&&![w.tankPanden,w.spulPanden,w.extraPanden,w.bankPanden,w.handelPanden].some(l=>l.some(o=>o!==q&&(o.e===e||o.plekken&&o.plekken[0]===e)))));if(!e||e===q.e)continue;w.zetExtra(q,false);const b=w.buildings[e.building];q.e=e;q.b=b;q.oud={kind:b.kind,name:b.name,z:b.z};Object.assign(q.p,{building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y});w.zetExtra(q,true);w.bouwVers=true}}}
 // --- Leeg veld in het grootste park: hier kun je een festival bouwen. ---
 {const o=w.obby,los=r=>![...w.water,...w.roads,...w.buildings,...(o?[{x:o.x-6,y:o.y-6,w:o.size+12,h:o.size+12}]:[])].some(q=>r.x<q.x+q.w+6&&r.x+r.w>q.x-6&&r.y<q.y+q.h+6&&r.y+r.h>q.y-6);let r=null;w.fest=null;
  for(const [W,H] of[[240,190],[200,180],[160,190],[130,200],[104,200],[104,160],[190,104],[92,200],[240,60]])for(const p of [...w.parks].sort((a,b)=>b.w*b.h-a.w*a.h))for(let y=p.y+6;!r&&y+H<p.y+p.h-4;y+=8)for(let x=p.x+6;!r&&x+W<p.x+p.w-4;x+=8)if(los({x,y,w:W,h:H}))r={x,y,w:W,h:H};
  if(r){
   {const k=[],laag=r.h<100,pb=Math.min(96,r.w-20);if(laag){k.push({x:r.x+6,y:r.y+3,w:62,h:22,s:'podium'});for(let i=0;i<4;i++)k.push({x:r.x+92+i*38,y:r.y+3,w:20,h:14,s:'kraam'})}else k.push({x:r.x+(r.w-pb)/2,y:r.y+8,w:pb,h:26,s:'podium'});if(!laag)for(let i=0;i<4;i++)k.push({x:i%2?r.x+r.w-24:r.x+4,y:r.y+62+(i>>1)*44,w:20,h:16,s:'kraam'});const a=w.address(r.x+r.w/2,r.y+r.h);w.fest={...r,laag,blok:k,vol:false,poort:{x:r.x+r.w/2,y:r.y+r.h-14},link:a};w.trees=w.trees.filter(t=>!inside(r,t.x,t.y,4))}}}
 // --- De huizen en straten van de zuidwijken. ---
 {const weg='#555c62',stoep='#b5aea0',st=(x,y,w1,h,c)=>w.strips.push({x,y,w:w1,h,c}),L=Z.laan;st(Z.x,Z.y,Z.w,Z.h,'#7fa25e');st(L.x,L.y,L.w,Z.sy[0]-L.y,stoep);
  for(const y of Z.sy)st(Z.sx[0]-32,y-32,Z.sx[2]-Z.sx[0]+64,64,stoep);for(const x of Z.sx)st(x-32,Z.sy[0],64,Z.sy[2]-Z.sy[0],stoep);
  for(const x of Z.sx)st(x-18,Z.sy[0],36,Z.sy[2]-Z.sy[0],weg);for(const y of Z.sy)st(Z.sx[0]-18,y-18,Z.sx[2]-Z.sx[0]+36,36,weg);st(Z.gx-Math.min(36,L.w-6)/2,L.y,Math.min(36,L.w-6),Z.sy[0]-L.y,weg);
  for(const y of Z.sy)for(let x=Z.sx[0]+30;x<Z.sx[2]-30;x+=30)st(x,y-.7,13,1.4,'#e2dfd0');
  for(const k of Z.kavels.filter(k=>!k.ind)){st(k.cx-53,k.cy-53,106,106,'#8d7a55');st(k.cx-50,k.cy-50,100,100,'#b09a6c');st(k.cx-9,Z.sy[2]+32,18,12,'#b5aea0')}
  w.trees=w.trees.filter(t=>!inside(L,t.x,t.y,6));const n={},kleur=['#b5654a','#c98f6b','#d9c7a8','#a8553f','#e0d6c4','#8f5b4a'],naam={huis:'Woonhuis Tuinwijk',villa:'Villa Tuinwijk',flat:'Flat Hoogzicht',penthouse:'Penthouse Hoogzicht'};
  Z.huizen.forEach((q,i)=>{const hoog=q.type==='flat'||q.type==='penthouse',b={id:w.buildings.length,x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s,cx:q.cx,cy:q.cy,z:q.type==='penthouse'?132+i%3*12:hoog?92+i%3*14:q.type==='villa'?36:28+i%3*4,wall:hoog?['#d8d3c8','#c9b7a0','#b9c3c9'][i%3]:kleur[i*7%6],roof:hoog?'plat':'zadel',kind:'huis',front:true,wijk:hoog?'Hoogzicht':'Tuinwijk',district:w.districtAt(q.cx,q.cy)};
   w.buildings.push(b);n[q.type]=(n[q.type]||0)+1;w.estates.push({key:name+':wijk-'+i,type:q.type,name:naam[q.type]+' '+n[q.type],building:b.id,cx:b.cx,cy:b.cy,...w.address(b.cx,b.cy<q.om?q.om-10:q.om+10),wijk:true})});
  for(const y of Z.sy)for(let x=Z.sx[0]+60;x<Z.sx[2]-40;x+=86)for(const s of[-27,27])if(Math.abs(x-Z.mid)>40&&Math.abs(x-Z.gx)>36)w.trees.push({x,y:y+s,s:.7+(x%5)/12});
  if(HV){const T=HV.ty;st(HV.x,HV.y,HV.w,HV.h,'#7fa25e');st(HV.x,T-32,HV.w,64,stoep);st(HV.x,T-18,HV.w+12,36,weg);st(HV.x,T+138,HV.w,94,'#9aa1a3');for(const x of[180,320,460,600]){st(x-26,T+18,52,122,stoep);st(x-16,T+18,32,122,weg)}for(let x=HV.x+20;x<HV.x+HV.w-30;x+=30)st(x,T-.7,13,1.4,'#e2dfd0');st(HV.x,T+232,HV.w,HV.h-278,'#3f86a8');st(HV.x,T+228,HV.w,5,'#d9a441');st(HV.brug.x,HV.brug.y,HV.brug.w,HV.brug.h,'#a57f52');const E=HV.eiland;st(E.x,E.y,E.w,E.h,'#e6d3a0');st(E.x+18,E.y+18,E.w-36,E.h-36,'#86b56a');st(HV.brug.x+10,E.y,16,92,'#d2c19a');
   w.extra=w.extra||[];[['wasstraat','Wasstraat De Bubbel',26],['parkeer','Parkeergarage Zuid',46],['taxis','Taxicentrale',30],['veiling','Veilinghal De Hamer',36],['havenk','Havenkantoor',44]].forEach(([soort,naam,z],i)=>{const cx=110+i*140,cy=T+80,b={id:w.buildings.length,x:cx-42,y:cy-42,w:84,h:84,cx,cy,z,wall:'#c3cdd6',roof:'plat',kind:soort,name:naam,front:true,wijk:'Havengebied',district:w.districtAt(cx,cy)};w.buildings.push(b);w.extra.push({key:name+':'+soort+'-0',soort,name:naam,building:b.id,cx,cy,x:cx,y:T+27})})}
  if(PW){const top=PW.ty;st(PW.x,PW.y,PW.w,PW.h,'#7fa25e');for(const c of[PW.wx,PW.ox]){st(c-26,Z.sy[2]+18,52,top-Z.sy[2]+14,stoep);st(c-18,Z.sy[2],36,top-Z.sy[2]+18,weg)}st(PW.wx-26,top-32,PW.ox-PW.wx+52,64,stoep);st(PW.wx-18,top-18,PW.ox-PW.wx+36,36,weg);
   for(const q of PW.wijken){st(q.x,q.y,q.w,q.h,q.id==='kroon'?'#86b56a':'#8a9470');st(q.gx-30,top+18,60,q.sy-top,stoep);st(q.x+30,q.sy-30,q.w-60,60,stoep);st(q.gx-18,top,36,q.sy-top,weg);st(q.x+36,q.sy-18,q.w-72,36,weg);if(q.id==='kroon')q.plek.forEach((k,i)=>{const b={id:w.buildings.length,x:k.cx-26,y:k.cy-26,w:52,h:52,cx:k.cx,cy:k.cy,z:38+i%3*5,wall:['#f0e8d8','#e8d2b8','#dfe3e6'][i%3],roof:'zadel',kind:'huis',front:true,wijk:'Kroonpark',district:w.districtAt(k.cx,k.cy)};w.buildings.push(b);w.estates.push({key:k.key,type:'villa',name:'Villa Kroonpark '+(i+1),building:b.id,cx:b.cx,cy:b.cy,x:k.x,y:k.y,link:Z.poort.link,kroon:true});w.trees.push({x:k.cx+44,y:k.cy,s:.9})});else for(const k of q.plek){st(k.cx-46,k.cy-46,92,92,'#8d7a55');st(k.cx-44,k.cy-44,88,88,'#b09a6c')}}
   for(let x=PW.x+80;x<PW.x+PW.w-60;x+=120)if(PW.wijken.every(q=>Math.abs(x-q.gx)>50))w.trees.push({x,y:top+44,s:.8})}
  const plaats=w.placeAt;w.placeAt=(x,y)=>HV&&y>HV.y&&x<HV.x+HV.w?'Havengebied':PW&&y>PW.y?(PW.wijken.find(q=>inside(q,x,y))||{naam:'Zuidpoort'}).naam:y>H?(x<Z.mid?'Tuinwijk':'Hoogzicht'):plaats(x,y)}
 // --- Huizen en straten van de dorpen, met het vliegveldje. ---
 {const D=w.dorp,weg='#555c62',stoep='#b5aea0',st=(x,y,w1,h,c)=>w.strips.push({x,y,w:w1,h,c}),L=D.laan,x0=D.x+20,br=D.w-40;st(D.x,D.y,D.w,D.h,'#86ad63');for(const [x,y,b,h] of[[D.dorpen[0].x1+20,D.sy+34,D.mid-D.dorpen[0].x1-90,84],[D.mid+70,D.sy+34,D.dorpen[1].x0-D.mid-90,84]])for(let i=0;i*14<h-6;i++)st(x,y+i*14,b,8,i%2?'#c9b45a':'#a9a14e');
  st(L.x,L.y+(w.poortwijk?2:38),L.w,L.h,stoep);for(const y of[D.ty,D.sy])st(x0,y-30,br,60,stoep);for(const x of D.kol)st(x-28,D.ty,56,D.sy-D.ty,stoep);st(L.x+8,L.y+2,36,L.h,weg);for(const y of[D.ty,D.sy])st(x0,y-17,br,34,weg);for(const x of D.kol)st(x-16,D.ty,32,D.sy-D.ty,weg);for(const y of[D.ty,D.sy])for(let x=x0+20;x<x0+br-20;x+=30)st(x,y-.7,13,1.4,'#e2dfd0');
  const R=D.baan;st(D.mid-60,D.sy+24,120,R.y-D.sy-20,'#8f979a');st(R.x,R.y,R.w,R.h,'#5d9a4e');st(R.x+10,R.y+10,R.w-20,R.h-20,'#6a7075');for(let x=R.x+60;x<R.x+R.w-60;x+=70)st(x,R.y+R.h/2-1.5,36,3,'#f3f3ee');for(const x of[R.x+20,R.x+R.w-52])for(let i=0;i<4;i++)st(x,R.y+16+i*11,32,5,'#f3f3ee');
  st(D.ox-28,D.sy,56,D.iy-D.sy+30,stoep);st(x0,D.iy-30,br,60,stoep);st(D.ox-16,D.sy,32,D.iy-D.sy+17,weg);st(x0,D.iy-17,br,34,weg);for(let x=x0+60;x<x0+br-20;x+=30)st(x,D.iy-.7,13,1.4,'#e2dfd0');for(const k of Z.kavels.filter(k=>k.ind)){st(k.cx-53,k.cy-53,106,106,'#8d7a55');st(k.cx-50,k.cy-50,100,100,'#b09a6c');st(k.cx-9,k.cy<D.iy?D.iy-44:D.iy+30,18,14,'#b5aea0')}
  const n={},muur=['#b5654a','#c98f6b','#d9c7a8','#e0d6c4','#a8553f'];D.huizen.forEach((q,i)=>{const T=q.type,naam=T==='molen'?'Molen van '+q.naam:T==='kerk'?'Dorpskerk '+q.naam:T==='vlieg'?'Vliegschool De Vleugel':null,b={id:w.buildings.length,x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s,cx:q.cx,cy:q.cy,z:{huis:26+i%3*4,villa:34,kantoor:66+i%2*14,molen:58,kerk:46,vlieg:30}[T],wall:T==='kantoor'?'#b9c3c9':muur[i*3%5],roof:T==='kantoor'?'plat':'zadel',kind:['huis','villa','kantoor'].includes(T)?'huis':T,front:true,wijk:q.naam||'Vliegveld',district:w.districtAt(q.cx,q.cy)};if(naam)b.name=naam;w.buildings.push(b);const p={x:q.cx,y:q.cy<q.om?q.cy+q.s/2+10:q.cy-q.s/2-10};
   if(T==='vlieg'){(w.extra=w.extra||[]).push({key:name+':vlieg-0',soort:'vlieg',name:naam,building:b.id,cx:b.cx,cy:b.cy,...p});return}const k=q.naam+T;n[k]=(n[k]||0)+1;w.estates.push({key:name+':dorp-'+i,type:T,name:naam||{huis:'Dorpshuis ',villa:'Boerderij ',kantoor:'Kantoorpand '}[T]+q.naam+' '+n[k],building:b.id,cx:b.cx,cy:b.cy,...p,link:Z.poort.link,dorp:q.naam})});
  for(let x=x0+30;x<x0+br;x+=64)if(Math.abs(x-D.lx)>40)w.trees.push({x,y:D.ty-46,s:.7+x%5/10});for(let x=x0+20;x<x0+br;x+=90)w.trees.push({x,y:D.baan.y+D.baan.h+14,s:.7+x%4/10});
  const plaats=w.placeAt;w.placeAt=(x,y)=>y<D.y||x>W?plaats(x,y):y>D.baan.y+D.baan.h+20?'Bedrijventerrein':y>D.baan.y-10||Math.abs(x-D.mid)<90&&y>D.sy?'Vliegveld':(D.dorpen.find(d=>x>d.x0-40&&x<d.x1+20)||{naam:'Het buitengebied'}).naam}
 // --- 0.70: politiebureaus in de nieuwe wijken en helikopterplekken; als laatste gekozen, zodat al het andere op zijn plek blijft. ---
 {const D=w.dorp;for(const [i,l,naam] of[[0,w.estates.filter(e=>e.wijk&&e.type==='huis'),'Politiebureau Tuinwijk'],[1,w.estates.filter(e=>e.dorp&&e.type==='huis'),'Politiebureau '+D.dorpen[0].naam]]){const m=i?{x:D.lx,y:D.ty}:{x:Z.gx,y:Z.sy[0]},p=l.sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y)).slice(0,40),e=p[0];if(!e)continue;const b=w.buildings[e.building],q={e,b,z:44,oud:{kind:b.kind,name:b.name,z:b.z},aan:false,p:{key:name+':politie-'+i,soort:'politie',name:naam,building:b.id,cx:b.cx,cy:b.cy,x:e.x,y:e.y}};q.plekken=p;w.extraPanden.push(q);w.zetExtra(q,true)}
  const o=w.obby,vol=[...w.buildings,...w.roads,...w.water,w.rail,...(o?[{x:o.x,y:o.y,w:o.size,h:o.size}]:[]),...(w.fest?[w.fest]:[])],l=[];for(const p of w.parks)for(let y=p.y+8;y+60<p.y+p.h;y+=10)for(let x=p.x+8;x+60<p.x+p.w;x+=10)if(!vol.some(q=>x<q.x+q.w+6&&x+60>q.x-6&&y<q.y+q.h+6&&y+60>q.y-6))l.push({x:x+30,y:y+30});
  w.pads=[{key:'pad-veld',name:'Helikopterplek vliegveld',x:D.mid+66,y:D.baan.y-34},...(l.length?[{key:'pad-park',name:'Helikopterplek stadspark',...l[l.length>>1]}]:[])];w.trees=w.trees.filter(t=>!w.pads.some(p=>Math.hypot(t.x-p.x,t.y-p.y)<44));for(const p of w.pads)for(const [x,y,b,h,c] of[[-26,-26,52,52,'#f2c14e'],[-24,-24,48,48,'#59636b'],[-11,-13,5,26,'#f4f6f7'],[6,-13,5,26,'#f4f6f7'],[-6,-2.5,12,5,'#f4f6f7']])w.strips.push({x:p.x+x,y:p.y+y,w:b,h,c})}
 // --- 0.71: gebouwen en straten van de Schoolwijk, en alle landingsbanen. Als laatste, zodat al het andere op zijn plek blijft. ---
 {const C=w.campus,D=w.dorp,weg='#555c62',stoep='#b5aea0',st=(x,y,w1,h,c)=>w.strips.push({x,y,w:w1,h,c}),x0=C.x+20,br=C.w-40;st(C.x,C.y,C.w,C.h,'#7fae66');for(const y of[C.ay,C.by])st(x0,y-30,br,60,stoep);st(D.ox-28,D.iy+17,56,C.by-D.iy,stoep);for(const x of C.kol.slice(1))st(x-28,C.ay,56,C.by-C.ay,stoep);for(const y of[C.ay,C.by])st(x0,y-17,br,34,weg);st(D.ox-16,D.iy-17,32,C.by-D.iy+34,weg);for(const x of C.kol.slice(1))st(x-16,C.ay,32,C.by-C.ay,weg);for(const y of[C.ay,C.by])for(let x=x0+50;x<x0+br-20;x+=30)st(x,y-.7,13,1.4,'#e2dfd0');
  const muur=['#c98f6b','#b9c3c9','#b5654a','#d9c7a8','#e0d6c4'];campusPlan(w,W).forEach((q,i)=>{const huis=q.soort==='huis',b={id:w.buildings.length,x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s,cx:q.cx,cy:q.cy,z:q.z,wall:q.soort==='kazerne'?'#7d8a63':q.soort==='kraan'?'#d9b23c':muur[i%5],roof:huis?'zadel':'plat',kind:q.soort,front:true,wijk:'Schoolwijk',district:w.districtAt(q.cx,q.cy)};if(q.naam){b.name=q.naam;b.nr=q.nr}w.buildings.push(b);const p={x:q.cx,y:q.cy<q.om?q.cy+q.s/2+10:q.cy-q.s/2-10};
   if(q.soort==='school'){st(q.cx-70,q.cy-q.s/2-6,140,q.s+30,'#c9b48a');for(const [dx,c] of[[-60,'#ff8fd0'],[52,'#6cc4ff']])for(let r=0;r<4;r++)st(q.cx+dx,q.cy-20+r*12,8,8,r%2?c:'#ffd95a')}
   if(huis){C.huizen.push(p);w.estates.push({key:name+':campus-'+C.huizen.length,type:'huis',name:'Studentenhuis '+C.huizen.length,building:b.id,cx:b.cx,cy:b.cy,...p,link:Z.poort.link,dorp:'Schoolwijk'})}else w.extra.push({key:name+':'+q.soort+'-'+q.nr,soort:q.soort,name:q.naam,building:b.id,cx:b.cx,cy:b.cy,campus:true,...p})});
  // Oefenveld naast de kazerne: een stormbaan.
  const V=C.veld={x:Math.round(W*.22)+60,y:C.by+36,w:220,h:94};st(V.x,V.y,V.w,V.h,'#a08a5a');for(let i=0;i<6;i++)st(V.x+16+i*34,V.y+10,10,V.h-20,i%2?'#6b5a3a':'#7d8a63');
  // Banen: het vliegveldje, twee in de Schoolwijk en twee op de buitenste wegen van de stad.
  const bn=(key,naam,x,y,b,h,stad)=>({key,naam,x,y,w:b,h,stad:!!stad,stop:stad?x+b-90:x+b/2}),hor=w.roads.filter(r=>r.w>r.h&&r.x<W&&r.x>w.rail.x+w.rail.w),ys=[...new Set(hor.map(r=>r.y))].sort((a,b)=>a-b),stad=(key,naam,y)=>{const l=hor.filter(r=>r.y===y),a=Math.min(...l.map(r=>r.x))+90,e=Math.max(...l.map(r=>r.x+r.w))-90;return bn(key,naam,a,y,e-a,86,true)};
  w.banen=[{...bn('baan-veld','Vliegveldje',D.baan.x,D.baan.y,D.baan.w,D.baan.h),stop:D.mid},bn('baan-school','Schoolbaan',100,C.by+150,W-200,62),bn('baan-leger','Legerbaan',100,C.by+230,W-200,62),stad('baan-noord','Stadsbaan Noord',ys[0]),stad('baan-zuid','Stadsbaan Zuid',ys.at(-1))];
  for(const R of w.banen.slice(1)){if(!R.stad){st(R.x,R.y,R.w,R.h,'#5d9a4e');st(R.x+10,R.y+8,R.w-20,R.h-16,'#6a7075');for(let x=R.x+60;x<R.x+R.w-60;x+=70)st(x,R.y+R.h/2-1.5,36,3,'#f3f3ee')}for(const x of[R.x+20,R.x+R.w-52])for(let i=0;i<4;i++)st(x,R.y+R.h/2-20+i*11,32,5,'#f3f3ee');if(R.stad)for(let x=R.x+80;x<R.x+R.w-70;x+=60)for(const dy of[-24,22])st(x,R.y+R.h/2+dy,14,2,'#7ff0bd')}
  for(let x=x0+90;x<x0+br;x+=110)if(C.kol.every(k=>Math.abs(k-x)>40))w.trees.push({x,y:C.by+140,s:.7+x%4/10});
  const plaats=w.placeAt;w.placeAt=(x,y)=>y>C.y&&x<W?'Schoolwijk':plaats(x,y)}
 pedaalBouw(w,name,W);
 // Hoogte van de vloer onder iemands voeten, en of een blok de weg verspert.
 w.floor=(x,y,z)=>{let g=0;if(w.obby)for(const p of w.obby.steps)if(Math.abs(x-p.x)<p.r+1.5&&Math.abs(y-p.y)<p.r+1.5&&z>=p.top-1.5&&p.top>g)g=p.top;return g};
 w.wall=(x,y,z)=>!!w.obby&&w.obby.steps.some(p=>Math.abs(x-p.x)<p.r+1.5&&Math.abs(y-p.y)<p.r+1.5&&z<p.top-1.5&&z+12>p.top-4);
 return w;
}
// Steden met een snelweg; air = met vliegveld.
const AIRPORTS={Utrecht:{label:'Verzorgingsplaats De Lus',road:'A2'},Amsterdam:{label:'Schiphol',road:'A2',air:true},Eindhoven:{label:'Eindhoven Airport',road:'A2',air:true}};
const cache={};
// --- 0.75: de Pedaalwijk onder de Schoolwijk: woningen, magazijnen, kappers, vermommingswinkels en de driewielergang ---
const VERMOMZAAK=[['kok','De Koksmuts'],['bouwer','De Bouwhelm'],['postbode','De Posttas'],['monteur','De Sleutelman'],['arts','De Witte Jas'],['zakenman','Het Nette Pak'],['brandweer','De Rode Helm'],['piloot','De Vliegpet']];
function pedaalPlan(w,W){const C=w.pedaal,l=[],mid=w.dorp.mid,t=(i,k,a,b)=>Math.round(a+(b-a)*(i+.5)/k),vrij=(cx,s)=>Math.abs(cx-mid)>s/2+34,rij=(n,s,k)=>{const o=[];for(let m=n;o.length<n&&m<n+6;m++){o.length=0;for(let i=0;i<m&&o.length<n;i++){const cx=t(i,m,110,W-110);if(vrij(cx,s))o.push(cx)}}return o.map(k)};
 const groot=[['Politiebureau Pedaalwijk','politie',5,38],...['Noord','Oost','Zuid','West'].map((n,i)=>['Magazijn Pedaal '+n,'magazijn',6+i,32]),['Clubhuis De Driewielers','trio',0,30]];
 rij(6,84,(cx,i)=>l.push({naam:groot[i][0],soort:groot[i][1],nr:groot[i][2],cx,cy:C.ay-72,om:C.ay,s:84,z:groot[i][3]}));
 const winkels=[...['Knip & Klaar','De Gouden Schaar','Haarhuis Krul','Kapsalon Zwier'].map((n,i)=>['Kapper '+n,'kapper',i]),...VERMOMZAAK.map(([,n],i)=>['Vermommingen '+n,'vermomw',i])],om=winkels.slice(4).flatMap((q,i)=>i%2?[q]:[winkels[i/2],q]);
 rij(12,54,(cx,i)=>l.push({naam:om[i][0],soort:om[i][1],nr:om[i][2],cx,cy:C.by-58,om:C.by,s:54,z:26}));
 const tx=Math.round(W*.72);l.push({naam:'Trainingscentrum De Schaduw',soort:'overtrain',nr:0,cx:tx,cy:C.by+78,om:C.by,s:84,z:34});
 const huis=(cy,om,weg)=>{for(let i=0,k=Math.floor((W-260)/84);i<k;i++){const cx=t(i,k,130,W-130);if(vrij(cx,46)&&weg(cx))l.push({soort:'huis',cx,cy,om,s:44,z:24+i%4*5})}};
 huis(C.ay+62,C.ay,()=>true);huis(C.by+62,C.by,cx=>cx<tx-75||cx>tx+310);return l}
function pedaalBouw(w,name,W){const C=w.pedaal,S=w.campus,weg='#555c62',stoep='#b5aea0',st=(x,y,w1,h,c)=>w.strips.push({x,y,w:w1,h,c}),x0=C.x+14,br=C.w-28;st(-700,C.y+40,W+1400,C.h+700,'#7fa65c');st(C.x,C.y,C.w,C.h,'#86ad62');for(const y of[C.ay,C.by])st(x0,y-30,br,60,stoep);for(const x of[70,W-78])st(x-24,S.by,48,C.by-S.by,stoep);st(C.kol[1]-28,C.ay,56,C.by-C.ay,stoep);for(const y of[C.ay,C.by])st(x0,y-17,br,34,weg);for(const x of[70,W-78])st(x-16,S.by,32,C.by-S.by,weg);st(C.kol[1]-16,C.ay,32,C.by-C.ay,weg);for(const y of[C.ay,C.by]){for(let x=x0+50;x<x0+br-20;x+=30)st(x,y-.7,13,1.4,'#e2dfd0');for(const e of[-24,20])st(x0,y+e,br,4,'#b0503f')}
 const muur=['#d98f5f','#c4ccd2','#a8584a','#e3d3b0','#8fae9a'],Z=w.zuid;pedaalPlan(w,W).forEach((q,i)=>{const huis=q.soort==='huis',b={id:w.buildings.length,x:q.cx-q.s/2,y:q.cy-q.s/2,w:q.s,h:q.s,cx:q.cx,cy:q.cy,z:q.z,wall:muur[i%5],roof:huis?'zadel':'plat',kind:q.soort,front:true,wijk:'Pedaalwijk',district:w.districtAt(q.cx,q.cy)};if(q.naam){b.name=q.naam;b.nr=q.nr}w.buildings.push(b);const p={x:q.cx,y:q.cy<q.om?q.cy+q.s/2+10:q.cy-q.s/2-10};
  if(huis){C.huizen.push(p);w.estates.push({key:name+':pedaal-'+C.huizen.length,type:'huis',name:'Pedaalhuis '+C.huizen.length,building:b.id,cx:b.cx,cy:b.cy,...p,link:Z.poort.link,dorp:'Pedaalwijk'})}else w.extra.push({key:name+':'+q.soort+'-'+q.nr,soort:q.soort,name:q.naam,nr:q.nr,building:b.id,cx:b.cx,cy:b.cy,campus:true,pedaal:true,...p,...(q.soort==='overtrain'?{veld:C.veld={x:q.cx+62,y:C.by+34,w:230,h:92}}:{})})});
 {const c=w.kermis.centrum;st(c.x-16,c.y-16,c.w+32,c.h+66,'#c9c3b4');st(c.s.x-14,C.by+30,28,c.y-C.by-30,stoep)}{const K=w.kermis,q=K.vak;st(K.x-14,C.by,28,q.y-C.by+10,stoep);st(q.x,q.y,q.w,q.h,'#d8c39a');for(let i=0;i<10;i++)st(q.x+i*38,q.y,19,4,'#d8342c');st(K.baan.x,K.baan.y,K.baan.w,K.baan.h,'#3c434b');st(K.rad.x-44,K.rad.y+28,88,14,'#f2c14e');st(K.tent.x-34,K.tent.y+26,68,12,'#f2c14e')}
 const V=C.veld;st(V.x,V.y,V.w,V.h,'#4a5058');for(let i=0;i<5;i++)st(V.x+20+i*44,V.y+(i%2?8:44),12,40,['#d8342c','#f2c14e'][i%2]);for(const y of[V.y,V.y+V.h-3])st(V.x,y,V.w,3,'#f4f6f7');
 for(let x=x0+60;x<x0+br;x+=120)if(C.kol.every(k=>Math.abs(k-x)>40)&&(x<V.x-20||x>V.x+V.w+20))w.trees.push({x,y:C.by+130,s:.7+x%5/10});const plaats=w.placeAt;w.placeAt=(x,y)=>y>C.y&&x<W?'Pedaalwijk':plaats(x,y)}
// Alle gebouwen van de Schoolwijk: plek, maat en soort. Vaste volgorde, want de sleutels hangen eraan.
function campusPlan(w,W){const C=w.campus,l=[],n=['Basisschool De Zonnebloem','Vakschool De Werkplaats','Het Lyceum','Muziekschool Allegro','De Universiteit'],t=(i,k,a,b)=>Math.round(a+(b-a)*(i+.5)/k);
 n.forEach((naam,i)=>l.push({naam,soort:'school',nr:i+2,cx:t(i,5,150,W-150),cy:C.ay-70,om:C.ay,s:[72,76,80,68,88][i],z:[30,34,46,32,70][i]}));
 for(let i=0,k=Math.floor((W-300)/92);i<k;i++){const cx=t(i,k,150,W-150);if(Math.abs(cx-w.dorp.mid)>62)l.push({soort:'huis',cx,cy:C.ay+64,om:C.ay,s:46,z:26+i%3*6})}
 ['De Asfaltkings','De Turbowolven','De Nachtrijders','De Chroomcrew','De Driftkoningen','De Bliksembende'].forEach((naam,i)=>l.push({naam:'Clubhuis '+naam,soort:'autogang',nr:i,cx:t(i,6,150,W-150)+(i===2?-20:i===3?20:0),cy:C.by-68,om:C.by,s:66,z:30}));
 l.push({naam:'Kazerne De Leeuw',soort:'kazerne',nr:0,cx:Math.round(W*.22),cy:C.by+82,om:C.by,s:92,z:38},{naam:'Huiskraanbedrijf De Tilman',soort:'kraan',nr:0,cx:Math.round(W*.72),cy:C.by+78,om:C.by,s:80,z:34});return l}
// Welk stuk van de wereld een plattegrond laat zien: de stad, de weg naar het oosten of (klein kaartje) de zuidwijken. De verhouding blijft gelijk.
const DORPEN={Utrecht:['Weiderwoud','Lindeveen'],Amsterdam:['Rietmeer','Zilverwoud'],Rotterdam:['Dijkerhoek','Ankerveen'],'Den Haag':['Duinlo','Zandwoude'],Eindhoven:['Heiderloo','Beukendonk'],Groningen:['Wierhorn','Noorderlo'],Maastricht:['Heuvelrade','Bronsdal']};
function kaartVak(w,p,groot){if(p.x>w.cityW)return {x:w.cityW-150,y:0,w:w.W-w.cityW+150,h:w.H,s:'o'};if(groot)return {x:0,y:0,w:w.cityW,h:w.diep,s:'g'};if(p.y>w.dorp.y){const b=w.cityW*.7,h=b*w.H/w.cityW,c=p.y>w.campus.y-40,v=p.y>w.pedaal.y-40;const q=Math.max(0,Math.min(2,Math.round(p.x/w.cityW*2)));return {x:(w.cityW-b)/2*q,y:(v?w.diep:c?w.pedaal.y:w.campus.y)-h,w:b,h,s:(v?'p':c?'c':'d')+q}}if(p.y>w.H){const b=w.zuid.w+80,h=b*w.H/w.cityW;return {x:w.zuid.x-40,y:w.dorp.y-h,w:b,h,s:'z',...(p.x<w.zuid.x?{x:0,s:'h'}:{})}}return {x:0,y:0,w:w.cityW,h:w.H,s:'s'}}
// De achtbaan: een gesloten baan rond het midden van het park. `u` loopt van 0 tot 1, `a` is de richting en `h` de helling.
const BAANZ=[[0,8],[.06,8],[.27,92],[.39,18],[.5,62],[.6,14],[.7,42],[.8,12],[.92,8],[1,8]];
function baanPlek(u){u=(u%1+1)%1;const t=2*Math.PI*u,f=1-.2*Math.sin(2*t)**2,i=BAANZ.findIndex((q,i)=>i&&u<=q[0]),A=BAANZ[i-1],B=BAANZ[i],k=(u-A[0])/(B[0]-A[0]);return {x:172*Math.sin(t)*f,y:88*Math.cos(t)*f,z:A[1]+(B[1]-A[1])*(1-Math.cos(Math.PI*k))/2}}
function spoor(u){const p=baanPlek(u),q=baanPlek(u+.004),l=Math.hypot(q.x-p.x,q.y-p.y);return {...p,a:Math.atan2(q.y-p.y,q.x-p.x),h:Math.atan2(q.z-p.z,l)}}
const SPOORLENGTE=Array.from({length:300},(_,i)=>[baanPlek(i/300),baanPlek((i+1)/300)]).reduce((n,[a,b])=>n+Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),0);
return {spoor,SPOORLENGTE,kaartVak,AIRPORTS,get:(name,cities)=>cache[name]||(cache[name]=build(name,cities)),rng,inside,hits,HALF,WALK,ROAD,LANE,R,DIR};
});
