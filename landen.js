'use strict';
// 0.73: vliegtuigen zelf landen. Fase 'zelf' van `vlucht`: het toestel draait zelf voor de baan, daarna stuur jij.
// Misgaan kan niet erg: naast of voorbij de baan trek je vanzelf op en probeer je het opnieuw.
const LANDPUNT=420,LANDAF=1140,LANDSNEL=95,LANDZAK=10,landMidden=v=>v.baan.y+v.baan.h/2,landIdeaal=v=>3+Math.max(0,(v.baan.stop-LANDPUNT-v.x)/LANDSNEL*LANDZAK);
function landStart(B){const v=vlucht,kant=Math.random()<.5?-1:1;Object.assign(v,{fase:'zelf',baan:B,k:0,zak:0,stuit:0,grond:false,ster:0,van:{x:v.x,y:v.y,z:v.z},eind:{x:B.stop-LANDPUNT-LANDAF,y:B.y+B.h/2+kant*(30+Math.random()*30),z:150}});lastRoute=0;notify('We draaien voor de baan. Daarna land jij zelf!',true)}
const landPiloot=v=>!v.grond&&(v.k<1||v.x<v.baan.stop-900);
function landAuto(){const v=vlucht;v.fase='land';v.k=0;v.van={x:v.x,y:v.y,z:v.z};notify('De piloot neemt het over.')}
function landOp(v,t){Object.assign(v,{fase:'lucht',zak:0,rol:0,p:v.p||[]});lastRoute=0;notify(t+' Je trekt weer op. Probeer het nog eens!',true)}
function stepLanden(dt,i){const v=vlucht,B=v.baan,by=landMidden(v),stuur=Math.max(-1,Math.min(1,i.x)),knuppel=Math.max(-1,Math.min(1,i.y));
 if(v.k<1){v.k=Math.min(1,v.k+dt/4.2);const k=v.k*v.k*(3-2*v.k),m=1-k,o=v.van,e=v.eind,cx=e.x-420;v.x=m*m*o.x+2*m*k*cx+k*k*e.x;v.y=m*m*o.y+2*m*k*e.y+k*k*e.y;v.a=Math.atan2(2*m*(e.y-o.y),2*m*(cx-o.x)+2*k*420);v.z=o.z+(e.z-o.z)*k;v.rol*=.9;v.v=LANDSNEL;if(v.k>=1){v.a=0;v.zak=LANDZAK;notify('Nu jij! ◀ ▶ naar het midden, ▼ zakken, ▲ omhoog. Raak de baan zacht.',true)}return}
 if(v.grond){v.a*=Math.exp(-dt*3);v.rol*=Math.exp(-dt*4);v.y+=(by-v.y)*Math.min(1,dt*1.5);v.z=3;v.v=Math.max(30,v.v-(knuppel<-.1?55:34)*dt);v.x+=v.v*dt;if(v.x>=B.stop-20)vliegKlaarNu();return}
 v.rol+=(stuur-v.rol)*Math.min(1,dt*4);v.a=Math.max(-.5,Math.min(.5,(v.a+v.rol*dt*.8)*Math.exp(-dt*(Math.abs(stuur)>.1?.2:1.6))));v.v+=(LANDSNEL-v.v)*Math.min(1,dt);v.x+=Math.cos(v.a)*v.v*dt;v.y+=Math.sin(v.a)*v.v*dt;
 const wil=knuppel<-.12?LANDZAK-knuppel*22:knuppel>.12?LANDZAK-knuppel*32:LANDZAK;v.zak+=(wil-v.zak)*Math.min(1,dt*3);v.z=Math.min(220,v.z-v.zak*dt);
 if(v.z<=3){v.z=3;const naast=Math.abs(v.y-by);if(naast>B.h/2-4||v.x<B.x-40)return landOp(v,'Naast de baan!');if(v.zak>25){v.stuit++;v.zak=-14;v.z=3.2;return notify('Stuiter! Laat ▼ los vlak voor de baan.')}v.grond=true;v.ster=naast<10&&v.zak<15&&!v.stuit?3:naast<20&&v.stuit<2?2:1;return notify('We staan op de grond! Houd ▼ vast om te remmen.')}
 if(v.x>B.stop-120)landOp(v,'Te ver doorgevlogen!')}
function landHint(){const v=vlucht;if(v.k<1)return 'We draaien voor de baan…';if(v.grond)return 'Rem met ▼';const d=v.z-landIdeaal(v),y=v.y-landMidden(v),l=[];if(Math.abs(y)>9)l.push(y>0?'Stuur ◀':'Stuur ▶');l.push(d>22?'Te hoog · houd ▼':d<-14?'Te laag · houd ▲':v.zak>22?'Laat ▼ los':'Hoogte is goed');return l.join(' · ')+' · '+Math.round(v.z)+' m'}
const landMarkers=()=>vlucht&&vlucht.fase==='zelf'?[{x:vlucht.baan.stop-LANDPUNT,y:landMidden(vlucht),color:'#7ff0bd',text:'Landingspunt'}]:null;
function landBonus(v){if(!v.ster)return '';const g=G.landing(state,v.ster);return '★'.repeat(v.ster)+' '+['','Geland!','Nette landing!','Perfecte landing!'][v.ster]+' + '+money(g)+'. '}
