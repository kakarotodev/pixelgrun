'use strict';
const SKILL=[{rt:.8,err:.24,fire:.5,dodge:.08,cover:.1},{rt:.4,err:.1,fire:.8,dodge:.45,cover:.35},{rt:.18,err:.035,fire:1,dodge:.8,cover:.75}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Busca em largura na grade: devolve o próximo ponto até o destino, contornando obstáculos
function nextStep(map,a,to){
 const id=p=>Math.floor(p.y/TILE)*COLS+Math.floor(p.x/TILE),start=id(a),goal=id(to);
 if(start==goal)return to;
 const prev=new Int16Array(COLS*ROWS).fill(-1),q=[goal];prev[goal]=goal;
 for(let i=0;i<q.length;i++){const c=q[i],x=c%COLS;
  if(c==start){const n=prev[c];return{x:(n%COLS+.5)*TILE,y:(Math.floor(n/COLS)+.5)*TILE}}
  for(const n of[x?c-1:-1,x<COLS-1?c+1:-1,c-COLS,c+COLS])
   if(n>=0&&n<COLS*ROWS&&prev[n]<0&&(!map.solid[n]||n==start)){prev[n]=c;q.push(n)}}
 return to}
function coverSpot(g,a,enemy){let best=null,bd=1e9;
 for(let i=0;i<40;i++){const p=g.freePoint(),d=dist(a,p);if(d<bd&&!g.los(p,enemy)){best=p;bd=d}}return best}
function botThink(g,b,dt){
 const s=SKILL[g.o.diff],ai=b.ai,w=WEAPONS[b.wpn],inp=b.input;
 ai.think-=dt;ai.dodge-=dt;
 if(ai.think<=0){ai.think=.15+Math.random()*.1;
  // só enxerga quem está no alcance de visão e sem obstáculo na frente
  let t=null,td=460;for(const e of g.actors)if(!e.dead&&e.team!=b.team){const d=dist(b,e);if(d<td&&g.los(b,e)){t=e;td=d}}
  if(t!=ai.target)ai.seen=0;ai.target=t;if(t)ai.last={x:t.x,y:t.y};
  ai.errv=(Math.random()-.5)*2*s.err;
  if(Math.random()<.18)ai.strafe*=-1;
  const low=b.hp<25+25*(1-ai.aggr),empty=!b.ammo||b.rl>0;
  if(t&&(empty||low)){
   if(ai.state!='TAKE_COVER'&&ai.state!='RETREAT'){const c=Math.random()<s.cover&&coverSpot(g,b,t);ai.state=c?'TAKE_COVER':'RETREAT';ai.goal=c||null}}
  else if(empty||(!t&&b.ammo<w.mag/3)){ai.state='RELOAD';inp.reload=true}
  else if(t)ai.state='ATTACK';
  else{
   const item=g.items.find(i=>dist(b,i)<300&&g.los(b,i));
   if(item){ai.state='PATROL';ai.goal=item}
   else if(ai.last&&dist(b,ai.last)>40){ai.state='SEEK_TARGET';ai.goal=ai.last}
   else{ai.last=null;if(ai.state!='PATROL'||!ai.goal||dist(b,ai.goal)<30){ai.state='PATROL';ai.goal=g.freePoint()}}}}
 // esquiva: cada projétil é avaliado uma única vez
 for(const p of g.bullets){if(p.team==b.team||p.seen.has(b.id))continue;
  const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);
  if(d<130&&(dx*p.vx+dy*p.vy)/(d*Math.hypot(p.vx,p.vy))>.93){p.seen.add(b.id);
   if(Math.random()<s.dodge){ai.dodge=.25;const side=dx*p.vy-dy*p.vx>0?1:-1;ai.dx=side*p.vy;ai.dy=-side*p.vx}}}
 let mx=0,my=0;const t=ai.target&&!ai.target.dead?ai.target:null;
 const go=p=>{const n=nextStep(g.map,b,p);mx=n.x-b.x;my=n.y-b.y};
 if(ai.dodge>0){mx=ai.dx;my=ai.dy}
 else if(ai.state=='ATTACK'&&t){const d=dist(b,t),want=w.rg*(.6-.3*ai.aggr)+(w.boom||0);
  if(d>want+40)go(t);else{const a=Math.atan2(t.y-b.y,t.x-b.x),f=d<want-40?-1:0;
   mx=Math.cos(a)*f-Math.sin(a)*ai.strafe;my=Math.sin(a)*f+Math.cos(a)*ai.strafe}}
 else if(ai.state=='RETREAT'&&t){mx=b.x-t.x+(t.y-b.y)*ai.strafe;my=b.y-t.y+(b.x-t.x)*ai.strafe}
 else if(ai.goal&&dist(b,ai.goal)>8)go(ai.goal);
 // preso na parede: troca de direção e de destino
 ai.stuck=(mx||my)&&Math.hypot(b.vx,b.vy)<20?ai.stuck+dt:0;
 if(ai.stuck>.5){ai.stuck=0;ai.strafe*=-1;ai.goal=g.freePoint();ai.state='PATROL';ai.dodge=.3;ai.dx=Math.random()-.5;ai.dy=Math.random()-.5}
 const l=Math.hypot(mx,my)||1;inp.mx=mx/l;inp.my=my/l;inp.fire=false;
 if(t){ai.seen+=dt;inp.aim=Math.atan2(t.y-b.y,t.x-b.x)+ai.errv;const d=dist(b,t);
  inp.fire=ai.seen>s.rt&&d<w.rg&&!(w.boom&&d<w.boom)&&Math.random()<s.fire}
 else if(mx||my)inp.aim=Math.atan2(my,mx)}
