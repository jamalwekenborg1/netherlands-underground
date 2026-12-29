// Zelfstandige simulatie: verkeer met regels, openbaar vervoer en NPC's met een dagritme. Geen DOM.
(function(root,factory){if(typeof module==='object')module.exports=factory(require('./logic.js'),require('./world.js'));else root.NUSim=factory(root.NU,root.NUWorld)})(typeof window!=='undefined'?window:globalThis,function(G,N){
const {R}=N,GREEN=9,AMBER=2,CLEAR=1,CYCLE=2*(GREEN+AMBER+CLEAR),STOP=15,CARS=['#718999','#8d5a50','#5c7a63','#b9b6aa','#3f5870','#a98d4f','#d6d9da','#59505f'];
const LEN={auto:24,taxi:24,politie:24,ambulance:30,brandweer:40,bus:46,tram:78,vlucht:24,vracht:40,geldwagen:30,scooter:12,motor:14,jw:30,gt:30,rr:30,driewieler:14,bliksem:24,stads:22,sport:24,luxe:26},SPEED={auto:88,taxi:92,politie:98,ambulance:96,brandweer:84,bus:76,tram:80,vlucht:110,vracht:78,geldwagen:80,scooter:88,motor:96,jw:86,gt:94,rr:100,driewieler:88,bliksem:150,stads:90,sport:110,luxe:100};
const hour=m=>(m%1440)/60;
const ROLES={kantoor:'kantoormedewerker',winkel:'winkelmedewerker',horeca:'horecamedewerker',student:'student',senior:'gepensioneerde',toerist:'dagjesmens',agent:'wijkagent',rivaal:'rivaal',crew:'ganglid',verkoper:'verkoper',bewaker:'bewaker',koper:'klant',geboeid:'vastgebonden agent',klusser:'klusser',werkzoeker:'zoekt werk',wapenklant:'klant',bouwvakker:'bouwvakker',voetballer:'voetballer',inbreker:'inbreker',verdachte:'verdachte'};

function create(world,opts={}){
 const rnd=opts.rng||Math.random,w=world,{nodes,edges}=w,pick=a=>a[Math.floor(rnd()*a.length)];
 const sim={world:w,time:0,vehicles:[],peds:[],trains:[],metros:[],events:[],stats:{redRuns:0,trips:0,rides:0,arrivals:0,visits:0},closed:{}};
 const emit=(type,data)=>{if(sim.events.length<200)sim.events.push({type,...data})};
 const zone=nodes.map(()=>({occ:[],peds:[0,0,0,0],wait:[0,0,0,0]}));

 // --- Verkeerslichten: as 0 = oost-west, as 1 = noord-zuid ---
 function light(n,axis){if(!n.signal)return 'geen';const t=(sim.time+n.phase+(axis?CYCLE/2:0))%CYCLE;return t<GREEN?'groen':t<GREEN+AMBER?'oranje':'rood'}
 const walkTime=(n,axis)=>{const t=(sim.time+n.phase+(axis?0:CYCLE/2))%CYCLE;return t<GREEN?GREEN-t:0}; // voetganger loopt mee met de andere as
 sim.light=light;

 // --- Voertuigen op het wegennet ---
 const onConn=v=>v.conn!==null;
 function place(v,back){let d=v.s-back;if(onConn(v)){if(d>=0)return w.connector(v.edge,v.conn).at(d);return w.edgePos(v.edge,edges[v.edge].len-R+d)}if(d>=R||v.prev===null)return w.edgePos(v.edge,d);const c=w.connector(v.prev,v.edge);d+=c.len-R;return d>=0?c.at(d):w.edgePos(v.prev,edges[v.prev].len-R+d)}
 sim.place=place;
 function spawn(type,edge,s,extra={}){const v={id:sim.vehicles.length+1,type,edge,s,conn:null,prev:null,v:0,len:LEN[type],max:SPEED[type]*(.92+rnd()*.14),granted:null,wait:0,want:null,dwell:0,doors:false,parked:false,...extra};const p=place(v,v.len/2);v.x=p.x;v.y=p.y;v.a=p.a;sim.vehicles.push(v);return v}
 function choose(v){
  const node=edges[v.edge].b;
  if(v.line){return v.line.loop[(v.k+1)%v.line.loop.length]}
  if(v.pilot)return pilotChoice(v);
  if(v.goal===undefined||v.goal===node)v.goal=pick(nodes).id;
  let e=w.nextEdge(node,v.goal);if(e===null||edges[e].b===edges[v.edge].a){const o=nodes[node].out.filter(x=>x!==null&&edges[x].b!==edges[v.edge].a);e=pick(o)}return e;
 }
 let onEdge=[];
 function index(){onEdge=edges.map(()=>[]);for(const z of zone)if(z.occ.length)z.occ=z.occ.filter(v=>v.zone===z&&sim.vehicles.includes(v));for(const v of sim.vehicles)if(!v.parked&&!onConn(v))onEdge[v.edge].push(v);for(const l of onEdge)l.sort((a,b)=>a.s-b.s)}
 const turn=(a,b)=>(edges[b].d-edges[a].d+4)%4; // 0 rechtdoor, 1 rechtsaf, 3 linksaf
 function mayEnter(v){
  const e=edges[v.edge],n=nodes[e.b],z=zone[n.id],to=v.want,f=edges[to],myTurn=turn(v.edge,to),axis=e.dy?1:0,fromArm=(e.d+2)%4;
  if(n.signal&&!v.siren&&light(n,axis)!=='groen')return false;
  for(const arm of[fromArm,f.d]){if(z.peds[arm]>0)return false;if(!n.signal&&z.wait[arm]>.4&&v.wait<6)return false} // zebrapad gaat voor
  let queued=0;
  for(const o of z.occ){if(o===v)continue;if(o.to===to)queued+=o.len+8;if(o.from===v.edge)continue;const opp=(edges[o.from].d+2)%4===e.d;if(!(opp&&o.to!==to&&turn(o.from,o.to)!==3&&myTurn!==3))return false}
  const tail=onEdge[to][0];if(tail&&tail.s-tail.len<R+v.len+10+queued)return false; // kruising vrijhouden
  if(queued&&!tail&&edges[to].len-2*R<queued+v.len)return false;
  for(let arm=0;arm<4;arm++){ // naderend verkeer
   const out=n.out[arm];if(out===null||arm===fromArm)continue;const inc=edges.find(x=>x.a===edges[out].b&&x.b===n.id).id,lead=onEdge[inc].at(-1);
   if(!lead||lead.want===null||edges[inc].len-lead.s>75||lead.dwell>0||lead.blocked)continue;
   const rel=(arm-fromArm+4)%4; // 3 = van rechts, 2 = tegenligger
   if(n.signal){if(rel===2&&myTurn===3&&turn(inc,lead.want)!==3&&v.wait<7)return false;continue} // linksaf wacht op tegenliggers
   if(lead.type==='tram'&&v.type!=='tram'&&v.wait<8)return false; // tram gaat voor
   if(v.type==='tram'&&lead.type!=='tram')continue;
   if(rel===3&&v.wait<2.5+v.id%5*.4)return false; // rechts heeft voorrang
   if(rel===2&&myTurn===3&&turn(inc,lead.want)!==3&&v.wait<3.5)return false;
  }
  return true;
 }
 function obstacle(v,player,free){ // speler als weggebruiker
  if(!player||player.hidden||player.pilot||v.pilot)return free;const c=Math.cos(v.a0),s=Math.sin(v.a0),dx=player.x-v.fx,dy=player.y-v.fy,ahead=dx*c+dy*s,side=Math.abs(-dx*s+dy*c),need=player.vehicle?15:12;
  if(ahead>-6&&ahead<90&&side<need){v.honk=true;return Math.min(free,Math.max(0,ahead-(player.vehicle?20:12)))}return free}
 function drive(v,dt,player){
  if(v.parked){if(sim.time>v.until){const e=pick(edges);if(!onEdge[e.id].some(o=>o.s>R-10&&o.s-o.len<R+v.len+30)&&!zone[e.a].occ.length){Object.assign(v,{parked:false,edge:e.id,s:R+v.len,prev:null,conn:null,want:null,granted:null,v:0,goal:pick(nodes).id});onEdge[e.id].unshift(v);const p=place(v,v.len/2);v.x=p.x;v.y=p.y;v.a=p.a}}return}
  const front=place(v,0);v.fx=front.x;v.fy=front.y;v.a0=front.a;v.honk=false;v.blocked=false;
  let free=1e9,limit=v.max;const lim=w.limitAt(v.x,v.y);if(lim===30&&v.type!=='politie')limit=Math.min(limit,58);if(v.pilot){limit=lim*(v.siren?3.6:2.4)*v.throttle;if(v.cop)limit=Math.min(limit,v.bliksem?300:v.havik?240:190);if(!v.throttle){v.wait=0;if(v.granted&&!onConn(v)&&v.v<3){v.zone.occ=v.zone.occ.filter(o=>o!==v);v.zone=v.granted=null}}}
  if(onConn(v)){
   const c=w.connector(v.edge,v.conn),tail=onEdge[v.conn][0];if(tail&&tail!==v)free=Math.min(free,c.len-v.s+tail.s-tail.len-R-8);
   for(const o of zone[edges[v.edge].b].occ)if(o!==v&&onConn(o)&&o.edge===v.edge&&o.s>v.s)free=Math.min(free,o.s-o.len-v.s-8);
   limit=Math.min(limit,turn(v.edge,v.conn)?46:limit);
  }else{
   const e=edges[v.edge],list=onEdge[v.edge],i=list.indexOf(v),lead=list[i+1],end=e.len-R-STOP;
   if(v.want===null||v.pilot&&!v.granted)v.want=choose(v);
   if(v.goals)for(const g of v.goals)if(g.edge===v.edge){const d=g.s-v.s;if(d>-8){free=Math.min(free,Math.max(0,d));if(d<4&&v.v<6)v.arrived=true}}
   if(lead)free=Math.min(free,lead.s-lead.len-v.s-8);
   else for(const o of zone[e.b].occ)if(o!==v&&o.from===v.edge&&onConn(o))free=Math.min(free,e.len-R+o.s-o.len-v.s-8);
   if(e.barrier&&v.s<e.barrier.from){ // overweg: wachten voor de bomen, nooit stilstaan op het spoor
    const room=lead?lead.s-lead.len-e.barrier.to>v.len+12:true;if(sim.closed[e.barrier.y]||!room){const d=e.barrier.from-8-v.s;free=Math.min(free,Math.max(0,d));if(d<10)v.blocked=true}}
   if(v.line&&!v.served){const st=v.line.stops.find(s=>s.edge===v.edge&&s.k===v.k);
    if(st){const d=st.s+v.len/2-v.s;if(d>=-4)free=Math.min(free,Math.max(0,d));
     if(d<2){if(!v.doors){v.doors=true;v.at=st;v.dwell=5}v.dwell-=dt;if(v.dwell<=0){v.doors=false;v.at=null;v.served=true;v.dwell=0}}}}
   if(!v.granted&&!lead&&end-v.s<55&&!v.doors&&mayEnter(v)){v.granted=true;v.from=v.edge;v.to=v.want;v.zone=zone[e.b];zone[e.b].occ.push(v)}
   if(!v.granted)free=Math.min(free,Math.max(0,end-v.s));
   if(v.granted&&turn(v.edge,v.want))limit=Math.min(limit,Math.max(46,46+(e.len-R-v.s)));
  }
  free=obstacle(v,player,free);
  // Een dichte weg: het gewone verkeer en de gevangenisbus stoppen ervoor.
  if(sim.versper&&(!v.pilot||v.gevang)){const c=Math.cos(v.a0),s=Math.sin(v.a0),dx=sim.versper.x-v.fx,dy=sim.versper.y-v.fy,ver=dx*c+dy*s;if(ver>8&&ver<160&&Math.abs(-dx*s+dy*c)<22)free=Math.min(free,Math.max(0,ver-34))}
  const target=Math.min(limit,Math.sqrt(2*110*Math.max(0,free-1)));v.v=target<v.v?Math.max(target,v.v-240*dt):Math.min(target,v.v+70*dt);
  const ds=Math.min(v.v*dt,Math.max(0,free));v.s+=ds;v.wait=ds<.05&&!v.doors?v.wait+dt:0;
  if(!onConn(v)){const e=edges[v.edge];if(v.s>=e.len-R&&v.granted){
    v.conn=v.want;v.s-=e.len-R}}
  if(onConn(v)){const c=w.connector(v.edge,v.conn);if(v.s>=c.len){v.prev=v.edge;v.edge=v.conn;v.conn=null;v.s=v.s-c.len+R;v.want=null;v.granted=null;v.served=false;v.turn=null;if(v.line)v.k=(v.k+1)%v.line.loop.length;else if(edges[v.edge].b===v.goal)v.goalNear=true}}
  else if(v.zone&&!v.granted&&v.s-v.len>R-6){v.zone.occ=v.zone.occ.filter(o=>o!==v);v.zone=null;
   if(v.goalNear){v.goalNear=false;sim.stats.trips++;v.goal=pick(nodes).id;}}
  // Bestemming bereikt: auto verdwijnt soms halverwege een straat in een parkeergarage.
  if(!v.line&&!v.pilot&&v.type==='auto'&&!onConn(v)&&!v.zone&&!v.granted&&v.s>edges[v.edge].len*.5&&v.s<edges[v.edge].len*.5+4&&rnd()<.04){v.parked=true;v.until=sim.time+8+rnd()*40;return}
  const p=place(v,v.len/2);v.x=p.x;v.y=p.y;v.a=p.a;
 }

 // --- Rijhulp: de speler rijdt als echt voertuig mee in het verkeer en geeft alleen gas en richting ---
 const reverse=e=>nodes[edges[e].b].out.find(o=>o!==null&&edges[o].b===edges[e].a);
 const roadLen=(a,b)=>{let d=0;while(a!==b){const e=w.nextEdge(a,b);if(e===null)break;d+=edges[e].len;a=edges[e].b}return d};
 function routeEdge(from,goals){let best=null,bc=1e9;for(const o of nodes[edges[from].b].out){if(o===null||edges[o].b===edges[from].a)continue;for(const g of goals){const c=o===g.edge?g.s:edges[o].len+roadLen(edges[o].b,edges[g.edge].a)+g.s;if(c<bc){bc=c;best=o}}}return best}
 function pilotChoice(v){const out=nodes[edges[v.edge].b].out.filter(o=>o!==null&&edges[o].b!==edges[v.edge].a),by=t=>out.find(o=>turn(v.edge,o)===t);
  const pick=v.turn==='L'?by(3):v.turn==='R'?by(1):v.turn==='S'?by(0):undefined;if(pick!==undefined)return pick;if(v.goals)return routeEdge(v.edge,v.goals);return by(0)??by(1)??by(3)}
 const nearestLanes=(x,y)=>edges.map(e=>{const a=nodes[e.a],s=Math.max(R+30,Math.min(e.len-R-STOP-4,(x-a.x)*e.dx+(y-a.y)*e.dy)),p=w.edgePos(e.id,s);return {edge:e.id,s,d:Math.hypot(p.x-x,p.y-y)}}).sort((a,b)=>a.d-b.d);
 const spotFree=(edge,s,len)=>!sim.vehicles.some(o=>!o.parked&&(o.conn===null&&o.edge===edge&&s>o.s-o.len-len*0-12&&s-len<o.s+12||o.conn===edge));
 sim.pilot=(type,x,y,line)=>{
  const len=LEN[type],extra={pilot:true,throttle:0,turn:null,goals:null,arrived:false,color:G.vehicles[type].color};
  if(line){const c=w.centralStop('tram').k,n=line.loop.length;for(let i=0;i<n;i++){const k=(c+i)%n,e=line.loop[k],s=Math.max(R+len+4,edges[e].len*.5);if(!edges[e].barrier&&spotFree(e,s,len))return spawn(type,e,s,{...extra,line,k})}return null}
  for(const l of nearestLanes(x,y).slice(0,12)){const e=edges[l.edge];for(const o of[0,40,-40,80,-80]){const s=l.s+o;if(s<R+len+4||s>e.len-R-STOP-2||e.barrier&&s>e.barrier.from-6&&s-len<e.barrier.to+6)continue;if(spotFree(l.edge,s,len))return spawn(type,l.edge,s,extra)}}return null};
 sim.unpilot=v=>{sim.vehicles=sim.vehicles.filter(o=>o!==v);if(v.zone)v.zone.occ=v.zone.occ.filter(o=>o!==v);for(const p of sim.peds)if(p.ride===v){p.ride=null;p.plan=null;p.at=w.address(v.x,v.y);p.x=p.at.x;p.y=p.at.y;p.path=p.dest?w.walk(p.at,p.dest):null;p.i=0}};
 sim.setGoal=(v,t)=>{v.arrived=false;if(!t){v.goals=null;return}const l=nearestLanes(t.x,t.y)[0],r=reverse(l.edge),fit=(e,s)=>({edge:e,s:Math.max(R+v.len*.5+10,Math.min(edges[e].len-R-STOP-3,s+v.len/2))});v.goals=[fit(l.edge,l.s),fit(r,edges[l.edge].len-l.s)];for(const g of v.goals){const b=edges[g.edge].barrier;if(b&&g.s>b.from-8&&g.s<b.to+v.len)g.s=b.from-10}};
 // Politieauto in een achtervolging: rijdt over de weg achter de speler aan.
 sim.cop=(x,y)=>{const v=sim.pilot('politie',x,y);if(v)Object.assign(v,{throttle:1,siren:true,cop:true,flip:0});return v};
 // Staat de politieauto vast in de file, dan stapt er een agent uit die te voet verdergaat.
 sim.agent=(x,y,stopt)=>{const p=person('agent',{inside:false,act:'achtervolging',stopt});p.at=w.address(x,y);p.x=p.at.x;p.y=p.at.y;p.id=9900+sim.peds.length;return p};
 sim.steerCop=(v,t)=>{sim.setGoal(v,t);const q=Math.atan2(t.y-v.y,t.x-v.x)-v.a,d=Math.hypot(t.x-v.x,t.y-v.y);if(d>90&&Math.cos(q)<-.5&&sim.time>v.flip){v.flip=sim.time+4;const s=v.v;v.v=0;if(!sim.uturn(v))v.v=s}};
 sim.uturn=v=>{if(v.line||onConn(v)||v.v>4||v.zone)return false;const r=reverse(v.edge),s=Math.max(R+v.len+2,Math.min(edges[r].len-R-STOP-2,edges[r].len-v.s+v.len));const b=edges[r].barrier;if(b&&s>b.from-4&&s-v.len<b.to+4)return false;if(!spotFree(r,s,v.len))return false;Object.assign(v,{edge:r,s,prev:null,want:null,turn:null,arrived:false});const p=place(v,v.len/2);v.x=p.x;v.y=p.y;v.a=p.a;return true};
 // Rijstrook bij een plek; a is de gewenste rijrichting (mag ontbreken).
 sim.lane=(x,y,a)=>{const o=nearestLanes(x,y).slice(0,6).map(l=>{const p=w.edgePos(l.edge,l.s);return {...p,edge:l.edge,s:l.s,d:Math.hypot(p.x-x,p.y-y)+(a===undefined?0:(1-Math.cos(p.a-a))*30)}});return o.sort((p,q)=>p.d-q.d)[0]};
 // Route over de weg voor wie zelf stuurt. Is omkeren veel korter, dan begint de route de andere kant op.
 sim.routeFrom=(x,y,a,t)=>{const l=sim.lane(x,y,a),go=(edge,s)=>{const v={type:'auto',len:24,edge,s:Math.max(R,Math.min(edges[edge].len-R,s)),conn:null,want:null};sim.setGoal(v,t);return sim.pathOf(v)};const p=go(l.edge,l.s),q=go(reverse(l.edge),edges[l.edge].len-l.s);const o=q.length&&q.length<p.length*.5-4?q:p;let b=0;for(let i=1;i<Math.min(10,o.length);i++)if(Math.hypot(o[i].x-x,o[i].y-y)<Math.hypot(o[b].x-x,o[b].y-y))b=i;const n=o[b+1];if(n&&(n.x-o[b].x)*(x-o[b].x)+(n.y-o[b].y)*(y-o[b].y)>=0)b++;return o.slice(b)};
 // Punten langs de route, voor de lijn op het wegdek.
 sim.pathOf=(v,step=22)=>{const o=[];let e=v.edge,s=v.s,n=0;if(onConn(v)){e=v.conn;s=R}while(n++<30){const g=v.goals&&v.goals.find(g=>g.edge===e&&g.s>=s-8),end=g?g.s:edges[e].len-R;for(;s<end;s+=step)o.push(w.edgePos(e,s));if(g||!v.goals||o.length>140)break;const f=n===1&&!onConn(v)&&v.want!==null?v.want:routeEdge(e,v.goals);if(f===null)break;const c=w.connector(e,f);for(let q=0;q<c.len;q+=step/2)o.push(c.at(q));e=f;s=R}return o};

 // --- Treinen en overwegen ---
 const tl=w.lines.find(l=>l.type==='trein'),TR=170;
 w.rail.tracks.forEach((x,i)=>sim.trains.push({id:'t'+i,type:'trein',line:tl,x,y:i?w.H*.75:w.H*.3,dir:i?-1:1,v:0,dwell:0,doors:false,at:null,last:null,len:TR}));
 function moveTrain(t,dt,player){
  if(t.dwell>0){t.dwell-=dt;if(t.dwell<1.5)t.doors=false;if(t.dwell<=0)t.at=null;return}
  let free=1e9;for(const s of tl.stops){const d=(s.py-t.y)*t.dir;if(s!==t.last&&d>=-2)free=Math.min(free,Math.max(0,d))}
  let block=1e9;if(player&&!player.hidden&&Math.abs(player.x-t.x)<16){const d=(player.y-t.y)*t.dir;if(d>0)block=Math.max(0,d-TR/2-(player.vehicle==='trein'?TR/2+10:30))}
  const target=Math.min(190,Math.sqrt(2*90*Math.min(free,block)));t.v=target<t.v?target:Math.min(target,t.v+45*dt);t.y+=t.dir*Math.min(t.v*dt,Math.min(free,block));
  if(free<2){const s=tl.stops.find(s=>Math.abs(s.py-t.y)<4);if(s){t.y=s.py;t.at=t.last=s;t.dwell=7;t.doors=true;t.v=0}}
  if(t.dir>0&&t.y>w.H+TR||t.dir<0&&t.y<-TR){t.dir*=-1;t.last=null;t.dwell=6}
 }
 function crossings(player){for(const y of w.crossings){let c=false;const all=sim.trains.map(t=>({y:t.y,dir:t.dir,still:t.dwell>2,vracht:t.vracht}));if(player&&player.vehicle==='trein')all.push({y:player.y,dir:player.dir||1,still:false});
   for(const t of all){const front=(y-t.y)*t.dir-TR/2-34,tail=(y-t.y)*t.dir+TR/2+34+(t.vracht||0)*42;if(tail>0&&front<(t.still?0:340))c=true}sim.closed[y]=c}}
 // --- Metro ---
 const ml=w.lines.find(l=>l.type==='metro');for(let i=0;i<3;i++)sim.metros.push({id:'m'+i,type:'metro',line:ml,t:ml.total*i/3,dwell:0,doors:false,at:null,x:0,y:0,len:80});
 function moveMetro(m,dt){if(m.dwell>0){m.dwell-=dt;if(m.dwell<=0){m.doors=false;m.at=null}}else{const o=m.t;m.t=(m.t+125*dt)%ml.total;for(const s of ml.stops)if(s!==m.last&&((s.t>=o&&s.t<=o+125*dt)||(m.t<o&&s.t<=m.t))){m.t=s.t;m.at=m.last=s;m.dwell=6;m.doors=true}}const p=ml.at(m.t);m.x=p.x;m.y=p.y;m.a=p.a}

 // --- NPC's ---
 const businessAddr=w.businesses,dagZaken=businessAddr.filter(b=>!b.nacht&&!['club','bar','coffeeshop'].includes(b.type));
 function person(role,extra={}){const id=sim.peds.length,home=pick(w.homes);
  const p={id,role,name:G.firstNames[(id*5+2)%G.firstNames.length],home,work:null,fav:pick(w.leisure),shop:pick(dagZaken),off:(rnd()-.5)*50,speed:42+rnd()*12,x:home.x,y:home.y,at:home,inside:true,act:'thuis',path:null,i:0,ride:null,wait:null,until:0,side:(rnd()-.5)*8,mood:rnd(),a:0,step:rnd()*9,...extra};
  if((role==='kantoor'||role==='student')&&id%3===0){p.bike=true;p.speed=74+rnd()*14}if(role==='kantoor')p.work=pick(w.homes);if(role==='student')p.work=w.address(...(b=>[b.cx,b.cy])(w.buildings.find(b=>b.kind==='campus')||pick(w.buildings.filter(b=>!b.wijk))));if(role==='winkel'||role==='horeca')p.work=pick(dagZaken.filter(b=>(role==='horeca')===['cafe','hotel','muziek'].includes(b.type)));
  sim.peds.push(p);return p}
 // Wat wil deze NPC op dit moment van de dag doen?
 function desire(p,minute){if(p.klus)return [p.klus,p.post];
  if(p.rally)return [p.rallyAct,p.rally];
  if(p.uc)return [p.uc,p.post];if(p.vast)return [p.vastAct||'op wacht',p.vast];const h=hour(minute+p.off),day=Math.floor(minute/1440);
  switch(p.role){
   case 'kantoor':case 'winkel':if(h>=8.5&&h<12.2||h>=13&&h<17.3)return ['werk',p.work];if(h>=12.2&&h<13)return ['lunch',p.fav];if(h>=17.3&&h<18.6)return ['winkelen',p.shop];if(h>=19.3&&h<22&&(p.id+day)%2)return ['uitgaan',p.fav];return ['thuis',p.home];
   case 'horeca':if(h>=11&&h<15||h>=16.5&&h<23.5)return ['werk',p.work];if(h>=15&&h<16.5)return ['pauze',p.fav];return ['thuis',p.home];
   case 'student':if(h>=9.5&&h<15)return ['college',p.work];if(h>=15&&h<17)return ['winkelen',p.shop];if(h>=20||h<1.5)return ['uitgaan',p.fav];return ['thuis',p.home];
   case 'senior':if(h>=9&&h<10.5)return ['winkelen',p.shop];if(h>=10.5&&h<12.5||h>=14&&h<16.5)return ['wandelen',p.fav];return ['thuis',p.home];
   case 'toerist':if(h>=8&&h<23.5)return ['bezichtigen',p.tour||p.fav];return ['thuis',p.home];
   case 'verkoper':if(p.kraam)return ['werkt in de wapenhandel',p.post];return h>=10?['verkoopt',p.post]:['thuis',p.home];
   case 'koper':return ['wacht op je',p.post];
   case 'bewaker':return [p.kraam?'bewaakt de kisten':'bewaakt het lab',p.post];
   default:return ['patrouille',p.post||p.fav];
  }}
 const placeIn=d=>{const o=w.homes.filter(h=>w.districtAt(h.x,h.y)===d);return pick(o.length?o:w.homes)};
 function nextPost(p){if(p.role==='agent')return pick(w.homes);const d=pick(p.areas&&p.areas.length?p.areas:G.districts);return placeIn(d)}
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 // Lopen of met het OV? Vergelijkt geschatte reistijd.
 function travelTo(p,dest){
  p.dest=dest;p.inside=false;p.ride=null;p.wait=null;p.plan=null;const direct=dist(p.at||p,dest);
  if(direct>520&&p.role!=='agent'&&p.role!=='rivaal'&&p.role!=='crew'&&!p.rally){let best=direct*1.25/p.speed;for(const L of w.lines)for(const a of L.stops)for(const b of L.stops){if(a===b)continue;const walk=(dist(p,a)+dist(b,dest))*1.25/p.speed;if(walk>best)continue;const ride=L.type==='trein'?Math.abs(a.py-b.py)/110+14:(((b.t-a.t)+L.total)%L.total)/(L.type==='metro'?95:42)+10,c=walk+ride;if(c<best){best=c;p.plan={line:L,from:a,to:b}}}}
  p.path=w.walk(p.at,p.plan?p.plan.from:dest);p.i=0;if(!p.path){p.path=null;p.plan=null}
 }
 function arrive(p,minute){
  const d=p.dest;p.at=d;p.path=null;p.dest=null;p.x=d.x;p.y=d.y;sim.stats.arrivals++;p.until=sim.time+6+rnd()*14;
  p.inside=['thuis','werk','college','winkelen'].includes(p.act);
  if(p.act==='winkelen'||p.act==='lunch'||p.act==='uitgaan'){const b=p.act==='winkelen'?d:businessAddr.slice().sort((a,b)=>dist(a,p)-dist(b,p)).find(b=>(p.act==='uitgaan'?['cafe','bakkerij','muziek','club','bar','coffeeshop']:['cafe','bakkerij','muziek']).includes(b.type)&&G.isOpen(b.type,minute));if(b&&b.key&&(b===d||dist(b,p)<420)){sim.stats.visits++;emit('klant',{key:b.key,npc:p})}}
  if(p.role==='toerist'){p.tour=pick([...w.leisure,...businessAddr])}
  if(['agent','rivaal','crew'].includes(p.role))p.post=nextPost(p);
 }
 function crossOk(z){const n=nodes[z.node],q=zone[z.node];if(n.signal&&walkTime(n,z.arm%2)<1.9)return false;return !q.occ.some(v=>edges[v.to].d===z.arm||(edges[v.from].d+2)%4===z.arm)}
 function walkStep(p,dt,player,minute){
  const t=p.path[p.i];if(!t){if(p.plan&&!p.wait){p.wait=p.plan.from;p.at=p.plan.from;p.path=null;p.since=sim.time;return}arrive(p,minute);return}
  if(t.zebra&&!p.crossing){const z=zone[t.zebra.node];if(!crossOk(t.zebra)){z.wait[t.zebra.arm]=Math.min(9,z.wait[t.zebra.arm]+dt*2);p.idle=true;return}p.crossing=t.zebra;z.peds[t.zebra.arm]++}
  const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy);
  if(!p.crossing&&Math.abs(dx)>1){const r=w.rail,nx=p.x+Math.sign(dx)*8;const out=p.x<r.x-2||p.x>r.x+r.w+2;if(out&&nx>r.x-6&&nx<r.x+r.w+6){const y=w.crossings.find(y=>Math.abs(y-p.y)<50);if(y!==undefined&&sim.closed[y]){p.idle=true;return}}}
  p.idle=false;let sp=p.speed*(p.crossing?1.25:1);if(p.flee>sim.time)sp*=2;if(p.chasing)sp=78;
  const m=Math.min(d,sp*dt);if(d>0){p.x+=dx/d*m;p.y+=dy/d*m;p.a=Math.atan2(dy,dx)}p.step+=m*.16;
  if(d-m<.5){if(p.crossing){zone[p.crossing.node].peds[p.crossing.arm]--;p.crossing=null}p.i++}
 }
 // --- Overname van een gebied: crew en rivalen verzamelen bij het hoofdkwartier ---
 const letGo=p=>{if(p.crossing){zone[p.crossing.node].peds[p.crossing.arm]--;p.crossing=null}};
 function reroute(p){letGo(p);p.at=w.address(p.x,p.y);p.x=p.at.x;p.y=p.at.y;p.path=p.wait=p.plan=p.ride=null;p.until=0;p.inside=false}
 sim.rally=dest=>{let i=0;for(const p of sim.peds)if(p.role==='crew'){p.rally={...dest,x:dest.x,y:dest.y};p.rallyAct='overname';if(dist(p,dest)>500){const h=pick(w.homes.filter(h=>dist(h,dest)<330&&dist(h,dest)>90));if(h){letGo(p);p.x=h.x;p.y=h.y}}reroute(p);p.speed=70;p.side=(i++%5-2)*4}};
 sim.disband=()=>{for(const p of sim.peds)if(p.rally){p.rally=null;if(p.temp){p.act='vlucht';p.goneAt=sim.time+5;p.flee=sim.time+9;p.post=pick(w.homes)}reroute(p)}};
 sim.raid=(dest,n)=>{const spots=w.homes.filter(h=>dist(h,dest)>130&&dist(h,dest)<340);for(let i=0;i<n;i++){const h=pick(spots.length?spots:w.homes),p=person('rivaal',{temp:true,inside:false,rally:{...dest},rallyAct:'verzet',act:'verzet',speed:62,side:(i%4-1.5)*5});p.x=h.x;p.y=h.y;p.at=h;p.id=5000+Math.floor(rnd()*4000);p.name=pick(G.firstNames);travelTo(p,p.rally)}};
 sim.banish=p=>{p.rally=null;p.act='vlucht';p.post=pick(w.homes);reroute(p);p.flee=sim.time+9;p.goneAt=sim.time+5};
 sim.around=(dest,r)=>{let crew=0;const rivals=[];for(const p of sim.peds)if(p.rally&&dist(p,dest)<r)p.role==='crew'?crew++:rivals.push(p);return {crew,rivals}};
 const carriers=()=>[...sim.vehicles.filter(v=>v.line),...sim.trains,...sim.metros];
 // Een treinhalte telt voor beide richtingen: stap alleen in als de trein de goede kant op gaat.
 const goesTo=(c,from,to)=>c.type!=='trein'||Math.sign(to.py-from.py)===c.dir;
 function follow(p,player,d,speed,dt){
  if(!p.hunt||sim.time>(p.repath||0)){p.repath=sim.time+.9+rnd()*.4;p.hunt=w.hunt(p,player)||[{x:player.x,y:player.y}]}
  p.path=null;p.at=null;p.idle=false;let m=speed*dt;const q=d<40?[player]:p.hunt;while(m>0&&q.length){const t=q[0],l=dist(p,t);if(l>.01)p.a=Math.atan2(t.y-p.y,t.x-p.x);if(l<=m){p.x=t.x;p.y=t.y;m-=l;if(q===p.hunt)q.shift();else break}else{p.x+=(t.x-p.x)/l*m;p.y+=(t.y-p.y)/l*m;m=0}}p.step+=speed*dt*.16}
 // Je partner of date loopt met je mee en stapt met je in.
 sim.companion=null;sim.blok=[];sim.versper=null;
 sim.join=(p,at)=>{letGo(p);Object.assign(p,{path:null,plan:null,wait:null,ride:null,dest:null,at:null,hunt:null,inside:false,act:'samen op stap'});if(dist(p,at)>350){const o=w.homes.filter(h=>dist(h,at)>90&&dist(h,at)<300),h=o.length?pick(o):at;p.x=h.x;p.y=h.y}sim.companion=p};
 sim.follow=(p,at,slot=0)=>{const c=sim.companion;sim.join(p,at);sim.companion=c;p.party=true;p.slot=slot;p.act='met jou mee'};
 sim.unfollow=p=>{Object.assign(p,{party:false,inside:false,hunt:null,path:null,at:w.address(p.x,p.y),act:'onderweg',until:0})};
 sim.thief=near=>{const l=businessAddr.filter(b=>dist(b,near)>220&&dist(b,near)<700),b=pick(l.length?l:businessAddr),p=person('verdachte',{suspect:true,inside:false,act:'patrouille'});p.x=b.x;p.y=b.y;p.at=w.address(b.x,b.y);p.id=9000+Math.floor(rnd()*900);p.name=pick(G.firstNames);p.shopName=b.name;return p};
 // Een los figuur op een vaste plek, bijvoorbeeld de contactpersoon van een missie.
 sim.figuur=(role,plek,extra={})=>{const q=w.address(plek.x,plek.y),p=person(role,{inside:false,post:{...q},...extra});p.at=q;p.x=q.x;p.y=q.y;p.id=9950+Math.floor(rnd()*40);return p};
 // Een plek om naartoe te rennen, bijvoorbeeld tijdens een overval. `kijk` is de richting waarin iemand richt.
 sim.taak=(p,t,snel=110)=>{if(p.path||p.crossing||p.wait||p.ride)letGo(p);Object.assign(p,{path:null,wait:null,ride:null,plan:null,hunt:null,taak:{x:t.x,y:t.y},taakSnel:snel})};
 sim.klaar=p=>{Object.assign(p,{taak:null,kijk:null,hunt:null,path:null,at:w.address(p.x,p.y),until:0})};
 sim.remove=p=>{letGo(p);sim.peds=sim.peds.filter(q=>q!==p)};
 sim.part=()=>{const p=sim.companion;sim.companion=null;if(p)Object.assign(p,{inside:false,hunt:null,path:null,at:w.address(p.x,p.y),act:'onderweg',until:0})};
 // Een overmeesterde agent zit een tijdje vast. Daarna gaat die weer gewoon aan het werk.
 sim.boei=(p,duur=45)=>{letGo(p);Object.assign(p,{role:'geboeid',losOp:sim.time+duur,act:'zit vast',chasing:false,stopt:false,hunt:null,path:null,idle:true});if(p.goneAt)p.goneAt=sim.time+duur+20};
 function stepPed(p,dt,player,minute,heat){
  if(p.role==='geboeid'&&!p.party){if(sim.time<p.losOp){p.idle=true;return}p.role='agent';p.act='patrouille';p.at=w.address(p.x,p.y);p.path=null;p.until=0}
  if(p.taak&&!(p.party&&(!player||player.hidden||player.vehicle))){if(p.inside){p.inside=false;if(p.party)Object.assign(p,w.nearestFree(player.x+14,player.y+12))}const d=dist(p,p.taak);if(d<5)p.idle=true;else follow(p,p.taak,d,p.taakSnel,dt);if(p.kijk!=null)p.a=p.kijk;return}
  if(p===sim.companion||p.party){if(!player)return;if(player.hidden||player.vehicle){p.inside=true;p.x=player.x;p.y=player.y;return}
   if(p.inside){p.inside=false;p.hunt=null;Object.assign(p,w.nearestFree(player.x+14,player.y+12))}const d=dist(p,player);if(d<24+(p.slot||0)*7){p.idle=true;return}// Bijblijven: sneller lopen als de afstand groeit, en opnieuw aansluiten als iemand echt vastzit.
   if(d>320){Object.assign(p,w.nearestFree(player.x+18,player.y+14));p.hunt=null;return}follow(p,player,d,Math.min(240,70+d*1.5),dt);return}
  // Een verdachte loopt gewoon rond tot de agent te dichtbij komt en rent dan weg. Na een tijdje raakt die moe.
  if(p.suspect&&player&&!player.hidden){const d=dist(p,player);if(d<130)p.scared=sim.time+3;if(p.scared>sim.time){letGo(p);p.inside=false;p.tired=(p.tired||0)+dt;p.act='op de vlucht';
    if(!p.goal||dist(p,p.goal)<45||sim.time>p.newGoal){p.newGoal=sim.time+5;p.hunt=null;const h=w.homes.filter(h=>dist(h,p)>120&&dist(h,p)<520),score=h=>dist(h,player)-dist(h,p)*.6+((h.x-p.x)*(p.x-player.x)+(h.y-p.y)*(p.y-player.y))/(dist(h,p)*Math.max(d,1))*200;p.goal=h.sort((a,b)=>score(b)-score(a))[0]||w.homes[0]}
    follow(p,p.goal,dist(p,p.goal),p.tired<7?80:46,dt);return}if(p.act==='op de vlucht'){p.act='patrouille';p.goal=null;p.hunt=null}p.tired=Math.max(0,(p.tired||0)-dt*.5)}
  if(p.ride){const c=p.ride;p.x=c.x;p.y=c.y;if(c.doors&&c.at===p.plan.to){const s=p.plan.to;p.ride=null;p.plan=null;p.x=s.x;p.y=s.y;p.at=s;p.path=w.walk(s,p.dest);p.i=0;sim.stats.rides++}return}
  if(p.wait){p.idle=true;const c=carriers().find(c=>c.doors&&c.at===p.wait&&c.line===p.plan.line&&goesTo(c,p.plan.from,p.plan.to));if(c){p.ride=c;p.wait=null;return}
   if(sim.time-p.since>150){p.wait=null;p.plan=null;p.path=w.walk(p.at,p.dest);p.i=0}return}
  if(p.role==='agent'&&player&&!player.hidden&&(heat>=40||p.stopt)&&!p.crossing){const d=dist(p,player);if(d<320){p.chasing=true;p.act='achtervolging';if(d<26){emit(p.stopt?'controle':'gepakt',{npc:p});p.stopt=false;p.chasing=false;return}
    follow(p,player,d,p.havik?94:78,dt);return}}
  if(p.chasing){p.chasing=false;p.hunt=null;p.act='patrouille';p.at=w.address(p.x,p.y);p.path=null}
  if(p.path){walkStep(p,dt,player,minute);return}
  p.idle=true;if(sim.time<p.until&&!p.inside)return;
  if(!p.at)p.at=w.address(p.x,p.y);
  const [act,dest]=desire(p,minute);if(act!==p.act||dist(p.at,dest)>4){p.act=act;if(dist(p,dest)>4)travelTo(p,dest);else p.inside=['thuis','werk','college'].includes(act)}
 }

 // --- Vullen van de stad ---
 const nCars=opts.cars??30,nPeds=opts.peds??78;
 for(let i=0;i<nCars;i++){const type=i<2?'politie':i<6?'taxi':i===6?'ambulance':i===7?'brandweer':'auto';for(let k=0;k<60;k++){const e=pick(edges),s=R+30+rnd()*(e.len-2*R-70);if(e.barrier&&s>e.barrier.from-20&&s<e.barrier.to+40)continue;if(sim.vehicles.some(v=>v.edge===e.id&&Math.abs(v.s-s)<95))continue;spawn(type,e.id,s,{color:type==='taxi'?'#e1b54c':G.vehicles[type].service?G.vehicles[type].color:pick(CARS)});break}}
 for(const L of w.lines)if(L.loop){const n=L.loop.length>12?3:2;for(let i=0;i<n;i++){const k=Math.floor(L.loop.length*i/n);const e=edges[L.loop[k]],s=e.barrier?e.barrier.from-15:e.len*.5-(L.type==='tram'?10:30);sim.vehicles=sim.vehicles.filter(v=>v.edge!==e.id);spawn(L.type,e.id,s,{line:L,k,color:L.color})}}
 sim.vehicles.forEach((v,i)=>v.id=i+1);
 const mix=['kantoor','kantoor','student','winkel','toerist','horeca','senior','kantoor','toerist'];
 for(let i=0;i<nPeds;i++)person(i<5?'agent':i<13?'rivaal':mix[i%mix.length]);if(nPeds>20)for(let i=0;i<3;i++)person('agent');
 // Iedereen begint waar hij volgens zijn schema hoort te zijn; een deel is nog onderweg.
 sim.settle=minute=>{for(const p of sim.peds){if(['agent','rivaal','crew'].includes(p.role))p.post=nextPost(p);const [act,dest]=desire(p,minute);p.act=act;const from=p.id%3?dest:pick(w.homes);p.at=from;p.x=from.x;p.y=from.y;p.inside=['thuis','werk','college','winkelen'].includes(act)&&from===dest;p.path=null;p.until=0;if(from!==dest)p.act='onderweg'}};
 sim.settle(opts.minute??540);
 // Koppelt eigen crew en rivalen aan de actuele stand van de gebieden.
 // Personeel van het netwerk: verkopers op een vaste plek in hun wijk, bewakers bij de deur van het lab.
 sim.syncNet=state=>{const hier=[state.lab,...(state.labs||[])].filter(Boolean).map(l=>w.estates.find(e=>e.key===l.key)).filter(Boolean),lab=hier[0],want=state.net.staff.filter(m=>!m.vast&&(m.job==='verkoper'&&m.key.startsWith(state.city+':')||m.job==='bewaker'&&lab));if(state.arms&&w.market)state.arms.staff.filter(m=>!m.vast).forEach((m,i)=>want.push({...m,kraam:i+1}));
  for(const p of sim.peds)if(p.staff&&!want.some(m=>m.id===p.staff))p.gone=true;
  for(const m of want)if(!sim.peds.some(p=>p.staff===m.id)){let q;if(m.kraam){const c=w.market,a=.5+m.kraam*.9;q=w.address(c.x+Math.cos(a)*30,c.y+Math.sin(a)*30)}else if(m.job==='bewaker'){const l=hier[m.id%hier.length];q=w.address(l.x,l.y)}else{const d=m.key.split(':')[1],hq=w.hqs.find(h=>h.district===d),l=w.homes.filter(h=>w.districtAt(h.x,h.y)===d&&(!hq||dist(h,hq)>60)).sort((a,b)=>dist(a,hq||a)-dist(b,hq||b));q=l[(m.id*3)%Math.min(16,l.length)]||w.homes[0]}
   const p=person(m.job==='bewaker'?'bewaker':'verkoper',{staff:m.id,kraam:!!m.kraam,name:m.name,inside:false,act:'onderweg',post:q});p.id=7000+m.id;p.at=q;p.x=q.x+(m.job==='bewaker'&&!m.kraam?(m.id%2?9:-9):0);p.y=q.y}};
 // Klanten die een bestelling hebben geplaatst, wachten zichtbaar op straat.
 sim.syncKopers=state=>{const l=state.app.lijst.filter(o=>o.ja&&o.city===state.city);for(const p of sim.peds)if(p.order&&!l.some(o=>o.id===p.order))p.gone=true;for(const o of l)if(!sim.peds.some(p=>p.order===o.id)){const q=w.address(o.x,o.y),p=person('koper',{order:o.id,name:o.name,inside:false,act:'wacht op je',post:q});p.id=8000+o.id;p.at=q;p.x=q.x;p.y=q.y}};
 sim.syncGang=state=>{sim.syncKopers(state);sim.syncNet(state);const own=G.districts.filter(d=>state.areas[state.city+':'+d]),free=G.districts.filter(d=>!own.includes(d));
  for(const p of sim.peds)if(p.role==='rivaal')p.areas=free.length?free:null;
  const hier=m=>!!m.task&&['post','zaak','lok','kraak','plof'].includes(m.task.kind)&&m.task.city===state.city,plek=m=>m.task.kind==='zaak'?w.estates.find(e=>e.key===m.task.key)||w.spawn:m.task,members=state.members.filter(m=>!m.task||['bewaken','werk'].includes(m.task.kind)||hier(m)).sort((a,b)=>hier(b)-hier(a)).slice(0,12),have=sim.peds.filter(p=>p.role==='crew');
  for(const p of have)if(!members.some(m=>m.id===p.member))p.gone=true;
  for(const p of sim.peds)if(p.gone&&p.crossing){zone[p.crossing.node].peds[p.crossing.arm]--;p.crossing=null}
  sim.peds=sim.peds.filter(p=>!p.gone);
  for(const m of members){let p=sim.peds.find(p=>p.member===m.id);if(!p){p=person('crew',{member:m.id,name:m.name,inside:false,act:'patrouille'});p.id=1000+m.id}
   {const v=hier(m)?w.address(plek(m).x,plek(m).y):null;p.vastAct=v&&({zaak:'aan het werk',lok:'maakt lawaai',kraak:'overval'})[m.task.kind]||'op wacht';if(v?!p.vast||Math.hypot(p.vast.x-v.x,p.vast.y-v.y)>1:p.vast){p.vast=v;if(!p.party)reroute(p)}}
   const g=m.task&&(m.task.kind==='bewaken'||m.task.kind==='kapitein')&&m.task.key.startsWith(state.city+':')?[m.task.key.split(':')[1]]:own.length?own:['Stationsgebied'];if(!p.areas||p.areas.join()!==g.join()){p.areas=g;p.post=nextPost(p)}}};
 // player: {x,y,vehicle,hidden,dir}
 sim.update=(dt,minute=540,player=null,heat=0)=>{
  sim.time+=dt;if(sim.peds.some(p=>p.goneAt&&p.goneAt<sim.time)){for(const p of sim.peds)if(p.goneAt<sim.time)letGo(p);sim.peds=sim.peds.filter(p=>!(p.goneAt<sim.time))}
  for(const z of zone)for(let i=0;i<4;i++)z.wait[i]=Math.max(0,z.wait[i]-dt);
  crossings(player);index();for(const v of sim.vehicles)drive(v,dt,player);for(const t of sim.trains)moveTrain(t,dt,player);for(const m of sim.metros)moveMetro(m,dt);for(const p of sim.peds)stepPed(p,dt,player,minute,heat)};
 sim.drain=()=>sim.events.splice(0);
 sim.scare=(x,y,r)=>{let n=0;for(const p of sim.peds)if(!p.inside&&!p.ride&&Math.hypot(p.x-x,p.y-y)<r){p.flee=sim.time+4;n++}return n};
 sim.carriers=carriers;sim.zone=zone;
 sim.nextArrival=stop=>{let b=null;for(const c of carriers()){if(!c.line.stops.includes(stop))continue;let d;if(c.type==='trein')d=(stop.py-c.y)*c.dir>=0?Math.abs(stop.py-c.y)/110:(w.H+400)/110;else{const t=c.type==='metro'?c.t:c.line.project(c.x,c.y);d=((stop.t-t+c.line.total)%c.line.total)/(c.type==='metro'?95:42)}if(b===null||d<b)b=d}return b};
 return sim;
}
return {create,ROLES,LEN,CYCLE,GREEN,hour};
});
