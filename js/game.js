'use strict';
// Simulação pura (sem DOM): jogadores e bots só enviam "input". Base para um futuro multiplayer.
const R=13,NAMES=['Zeca','Nina','Bolt','Luna','Rex','Kira','Tito','Vera','Max','Juca'];
function buildMap(i){const m=MAPS[i],rects=[],solid=new Uint8Array(COLS*ROWS);
 for(const[x,y,w,h,t]of m.o)for(const X of[x,COLS-x-w])for(const Y of[y,ROWS-y-h]){
  rects.push({x:X*TILE,y:Y*TILE,w:w*TILE,h:h*TILE,t});
  for(let a=X;a<X+w;a++)for(let b=Y;b<Y+h;b++)solid[b*COLS+a]=1}
 return{...m,rects,solid}}
class Game{
 constructor(o){this.o={mode:'dm',map:0,bots:4,diff:1,time:180,human:true,skin:0,...o};
  Object.assign(this,{uid:0,map:buildMap(this.o.map),actors:[],bullets:[],items:[],events:[],t:this.o.time,count:this.o.human?3.5:0,itemT:3,wave:0,gap:2,over:null});
  if(this.o.human)this.add('Você',this.o.skin,false);
  if(this.o.mode!='sv')for(let i=0;i<this.o.bots;i++)this.add(NAMES[i],(i+1)%6,true)}
 get me(){return this.o.human?this.actors[0]:null}
 emit(type,x,y,c){this.events.push({type,x,y,c})}
 solidAt(x,y){return x<0||y<0||x>=COLS*TILE||y>=ROWS*TILE||this.map.solid[Math.floor(y/TILE)*COLS+Math.floor(x/TILE)]==1}
 los(a,b){const n=Math.ceil(dist(a,b)/10);for(let i=1;i<n;i++)if(this.solidAt(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
 freePoint(){let x,y;do{x=(Math.floor(Math.random()*COLS)+.5)*TILE;y=(Math.floor(Math.random()*ROWS)+.5)*TILE}while(this.solidAt(x,y));return{x,y}}
 spawnPoint(){let best,bd=-1;for(let i=0;i<30;i++){const p=this.freePoint();
   const d=Math.min(2000,...this.actors.filter(a=>!a.dead).map(a=>dist(a,p)+(this.los(a,p)?0:200)));if(d>bd){bd=d;best=p}}return best}
 add(name,skin,bot,team){const a={id:++this.uid,name,skin,bot,dead:true,lives:this.o.mode=='ls'?3:this.o.mode=='sv'?(bot?1:3):Infinity,
   k:0,d:0,streak:0,best:0,input:{mx:0,my:0,aim:0,fire:false,reload:false}};
  a.team=team||a.id;this.actors.push(a);this.respawn(a);return a}
 respawn(a){Object.assign(a,this.spawnPoint(),{dead:false,hp:100,shield:0,speed:0,boost:0,cd:0,rl:0,hurt:0,shot:0,walk:0,vx:0,vy:0});
  this.equip(a,a.bot?Object.keys(WEAPONS)[Math.floor(Math.random()*(this.o.diff?5:3))]:'pistola');
  a.ai={state:'IDLE',think:Math.random()*.3,dodge:0,stuck:0,seen:0,strafe:Math.random()<.5?1:-1,aggr:Math.random(),errv:0}}
 equip(a,k){a.wpn=k;a.ammo=WEAPONS[k].mag;a.res=k=='pistola'?Infinity:WEAPONS[k].mag*3;a.rl=0}
 move(a,dx,dy){a.x=Math.max(R,Math.min(COLS*TILE-R,a.x+dx));a.y=Math.max(R,Math.min(ROWS*TILE-R,a.y+dy));
  for(const r of this.map.rects){const cx=Math.max(r.x,Math.min(a.x,r.x+r.w)),cy=Math.max(r.y,Math.min(a.y,r.y+r.h)),d=Math.hypot(a.x-cx,a.y-cy);
   if(d<R&&d>0){a.x=cx+(a.x-cx)/d*R;a.y=cy+(a.y-cy)/d*R}}}
 update(a,dt){const i=a.input,w=WEAPONS[a.wpn];
  for(const k of['cd','hurt','shot','speed','boost','shield'])a[k]=Math.max(0,a[k]-dt);
  if(a.bot)botThink(this,a,dt);
  const len=Math.max(1,Math.hypot(i.mx,i.my)),v=a.speed?230:160,ox=a.x,oy=a.y;
  this.move(a,i.mx/len*v*dt,i.my/len*v*dt);a.vx=(a.x-ox)/dt;a.vy=(a.y-oy)/dt;
  a.walk=a.vx||a.vy?a.walk+dt*(a.speed?16:10):0;
  if(a.rl>0){a.rl-=dt;if(a.rl<=0){const n=Math.min(w.mag-a.ammo,a.res);a.ammo+=n;a.res-=n;a.rl=0}}
  else if((i.reload&&a.ammo<w.mag&&a.res)||(!a.ammo&&a.res)){a.rl=w.rl;this.emit('reload',a.x,a.y)}
  else if(!a.ammo&&!a.res)this.equip(a,'pistola');
  i.reload=false;
  if(i.fire&&!a.cd&&!a.rl&&a.ammo){a.cd=w.cd;a.ammo--;a.shot=.12;
   for(let k=0;k<w.k;k++){const g=i.aim+(Math.random()-.5)*2*w.sp;
    this.bullets.push({id:++this.uid,x:a.x,y:a.y,vx:Math.cos(g)*w.v,vy:Math.sin(g)*w.v,left:w.rg,w,d:w.d*(a.boost?1.5:1),owner:a,team:a.team,seen:new Set()})}
   this.emit('shot',a.x+Math.cos(i.aim)*20,a.y+Math.sin(i.aim)*20,a.wpn)}}
 damage(t,dmg,by){if(t.dead||this.over)return;t.hp-=dmg*(t.shield?.4:1);t.hurt=.2;this.emit('hit',t.x,t.y,'#e11d48');
  if(t.hp>0)return;t.hp=0;t.dead=true;t.resp=3;t.d++;t.lives--;t.streak=0;
  if(by&&by!=t){by.k++;by.streak++;by.best=Math.max(by.best,by.streak)}this.emit('die',t.x,t.y,SKINS[t.skin][1])}
 moveBullets(dt){const bs=this.bullets;
  for(let i=bs.length-1;i>=0;i--){const b=bs[i],n=Math.ceil(b.w.v*dt/6);let hit=null,end=false;
   for(let s=0;s<n&&!end;s++){const nx=b.x+b.vx*dt/n,ny=b.y+b.vy*dt/n;b.left-=b.w.v*dt/n;
    if(this.solidAt(nx,ny)){end=true;break}b.x=nx;b.y=ny;
    hit=this.actors.find(a=>!a.dead&&a.team!=b.team&&dist(a,b)<R+3);end=!!hit||b.left<=0}
   if(!end)continue;
   if(b.w.boom){this.emit('boom',b.x,b.y);for(const a of this.actors){const d=dist(a,b);
      if(d<b.w.boom&&(a.team!=b.team||a==b.owner)&&this.los(b,a))this.damage(a,b.d*(1-d/b.w.boom*.6)*(a==b.owner?.4:1),b.owner)}}
   else{if(hit)this.damage(hit,b.d,b.owner);else this.emit('spark',b.x,b.y,b.w.c)}
   bs[i]=bs[bs.length-1];bs.pop()}}
 moveItems(dt){this.itemT-=dt;
  if(this.itemT<=0&&this.items.length<6){this.itemT=5;const keys=[...Object.keys(ITEMS),...Object.keys(WEAPONS).slice(1)];
   this.items.push({id:++this.uid,...this.freePoint(),k:keys[Math.floor(Math.random()*keys.length)],life:18})}
  this.items=this.items.filter(it=>{it.life-=dt;const a=this.actors.find(a=>!a.dead&&dist(a,it)<R+12);if(!a)return it.life>0;
   if(WEAPONS[it.k])this.equip(a,it.k);else if(it.k=='med')a.hp=Math.min(100,a.hp+50);
   else if(it.k=='ammo'){a.ammo=WEAPONS[a.wpn].mag;a.res+=WEAPONS[a.wpn].mag*2}
   else a[it.k=='dmg'?'boost':it.k]=8;
   this.emit('pick',it.x,it.y,ITEMS[it.k]?.[1]||WEAPONS[it.k].c);return false})}
 step(dt){if(this.over)return;if(this.count>0){this.count-=dt;return}
  const sv=this.o.mode=='sv',me=this.me;if(!sv)this.t-=dt;
  for(const a of this.actors){if(!a.dead)this.update(a,dt);else if((a.resp-=dt)<=0&&a.lives>0)this.respawn(a)}
  const live=this.actors.filter(a=>!a.dead);
  for(const a of live)for(const b of live){const d=dist(a,b);if(a!=b&&d>0&&d<R*2){const p=(R*2-d)/2/d,x=(a.x-b.x)*p,y=(a.y-b.y)*p;this.move(a,x,y);this.move(b,-x,-y)}}
  this.moveBullets(dt);this.moveItems(dt);
  if(sv){
   if(me.lives<=0)return this.end(false);
   if(!this.actors.some(a=>a.bot&&a.lives>0)){
    if(this.gap==2&&this.wave){me.hp=100;me.shield=8;this.equip(me,Object.keys(WEAPONS)[1+this.wave%4])}
    if((this.gap-=dt*(this.wave?.5:1))<=0){this.gap=2;this.wave++;this.actors.length=1;
     const diff=Math.min(2,this.o.diff+Math.floor(this.wave/4));this.o.diff=diff;
     for(let i=0;i<Math.min(10,this.wave+1);i++)this.add(NAMES[i],1+i%5,true,'e')}}}
  else if(this.o.mode=='ls'){const alive=this.actors.filter(a=>a.lives>0);
   if(me&&me.lives<=0)this.end(false);
   else if(alive.length<2)this.end(true);
   else if(this.t<=0)this.end(me&&alive.every(a=>a==me||a.lives<me.lives))}
  else if(this.t<=0)this.end(me&&this.actors.every(a=>a==me||a.k<me.k))}
 end(win){this.over={win:!!win}}
 rank(){return[...this.actors].sort((a,b)=>this.o.mode=='ls'?b.lives-a.lives||b.k-a.k:b.k-a.k||a.d-b.d)}
 score(){const m=this.me;return m.k*100+(this.o.mode=='sv'?Math.max(0,this.wave-1)*250:0)+(this.over?.win?500:0)}}
