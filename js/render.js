'use strict';
const cv=document.getElementById('c'),cx=cv.getContext('2d');
const View={x:0,y:0,s:1,shake:0},Parts=[];
function resize(){cv.width=innerWidth;cv.height=innerHeight;cx.imageSmoothingEnabled=false}
addEventListener('resize',resize);resize();
const box=(c,x,y,w,h)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
function burst(x,y,c,n,v=150){for(let i=0;i<n&&Parts.length<300;i++){const a=Math.random()*7,s=Math.random()*v;Parts.push({x,y,c,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.2+Math.random()*.4})}}
// Sprite em pixels de 3x3: pernas animadas, tronco, cabeça, capacete e arma girando com a mira
function sprite(a,time){const[,body,helm,style]=SKINS[a.skin],p=(x,y,w,h,c)=>box(c,x*3,y*3,w*3,h*3);
 const moving=a.walk>0,step=moving?Math.round(Math.sin(a.walk)):0,bob=moving?0:Math.round(Math.sin(time*3+a.id)*.6),left=Math.cos(a.input.aim)<0;
 cx.save();cx.translate(Math.round(a.x),Math.round(a.y));box('#0005',-12,11,24,6);if(left)cx.scale(-1,1);
 p(-3,3,2,2+(step>0?0:1),'#161033');p(1,3,2,2+(step<0?0:1),'#161033');
 cx.translate(0,bob);p(-4,-1,8,5,'#000');p(-3,-1,6,4,a.hurt?'#fff':body);p(-3,2,6,1,helm);
 p(-3,-6,7,5,a.hurt?'#fff':'#f2b98a');p(-4,-7,8,2,helm);p(2,-4,1,1,'#000');
 if(style==1)p(-1,-9,2,2,'#fde047');if(style==2){p(-4,-6,2,5,helm);p(3,-9,1,2,helm)}if(style==3){p(-4,-3,8,2,helm);p(-6,-5,2,1,body)}
 if(left)cx.scale(-1,1);cx.rotate(a.input.aim);if(left)cx.scale(1,-1);
 const long={pistola:3,metralhadora:5,escopeta:5,rifle:7,foguete:6}[a.wpn];
 cx.translate(a.shot?-3:0,0);p(2,0,long,a.wpn=='foguete'?3:2,'#1f2937');p(2,0,2,2,'#f2b98a');
 if(a.shot>.07)p(2+long,-1,3,3,WEAPONS[a.wpn].c);cx.restore()}
function draw(g,time,dt){const m=g.map,W=COLS*TILE,H=ROWS*TILE,me=g.me;
 for(const e of g.events){const snd=g.o.human;
  if(e.type=='boom'){burst(e.x,e.y,'#ff9f1c',45,260);burst(e.x,e.y,'#555',20,90);View.shake=.3;if(snd)Sound.sfx(90,.5,'sawtooth',.2,20)}
  else if(e.type=='die'){burst(e.x,e.y,e.c,30);if(snd)Sound.sfx(300,.4,'square',.1,40)}
  else if(e.type=='pick'){burst(e.x,e.y,e.c,16,90);if(snd)Sound.sfx(500,.15,'square',.08,1200)}
  else if(e.type=='shot'){burst(e.x,e.y,'#fff3b0',3,80);if(snd&&me&&dist(me,e)<450)Sound.sfx(WEAPONS[e.c].f,.09,e.c=='rifle'?'sawtooth':'square',.05)}
  else if(e.type!='reload')burst(e.x,e.y,e.c,6)}
 g.events.length=0;
 View.s=Math.max(.6,Math.min(2,Math.min(cv.width,cv.height)/(g.o.human?500:640)));
 const vw=cv.width/View.s,vh=cv.height/View.s,f=me||{x:W/2,y:H/2},cl=(p,v,max)=>v>=max?(max-v)/2:Math.max(0,Math.min(max-v,p-v/2));
 View.x=cl(f.x,vw,W);View.y=cl(f.y,vh,H);View.shake=Math.max(0,View.shake-dt);const sh=Store.data.shake?View.shake*20:0;
 cx.setTransform(1,0,0,1,0,0);box('#161033',0,0,cv.width,cv.height);
 cx.setTransform(View.s,0,0,View.s,(-View.x+(Math.random()-.5)*sh)*View.s,(-View.y+(Math.random()-.5)*sh)*View.s);
 for(let x=0;x<COLS;x++)for(let y=0;y<ROWS;y++){box(m.g[(x+y)%2],x*TILE,y*TILE,TILE,TILE);
  if((x*7+y*13)%5==0)box('#ffffff18',x*TILE+9,y*TILE+21,6,3);if(m.night&&(y==9||y==10)&&x%2&&y==10)box('#ffd23f88',x*TILE,y*TILE-2,24,4)}
 for(const r of m.rects){box('#0005',r.x+6,r.y+8,r.w,r.h);
  for(let x=r.x;x<r.x+r.w;x+=TILE)for(let y=r.y;y<r.y+r.h;y+=TILE){
   if(r.t==1){box('#6b3f1d',x,y,40,40);box('#b7793e',x+4,y+4,32,32);for(let i=6;i<32;i+=4)box('#6b3f1d',x+i,y+i,5,5)}
   else if(r.t==2){const tree=m.n=='Grass Arena';box(tree?'#1f5c2e':'#7c2d12',x+4,y,32,40);box(tree?'#2f8a3e':'#c2410c',x,y+6,40,28);box(tree?'#55b85a':'#fdba74',x+8,y+8,12,6)}
   else{box(m.w,x,y,40,40);box('#0004',x,y+18,40,3);box('#0004',x+19,y,3,18);box('#fff3',x,y,40,4);
    if(m.night)for(let i=8;i<32;i+=14)box((x+y+i)%3?'#ffd23f':'#161033',x+i,y+24,8,8)}}}
 cx.textAlign='center';cx.font='bold 12px monospace';
 for(const it of g.items){if(it.life<4&&Math.floor(time*8)%2)continue;const y=it.y+Math.sin(time*4+it.id)*3,w=WEAPONS[it.k],c=w?w.c:ITEMS[it.k][1];
  box(c+'44',it.x-15,y-15,30,30);box('#161033',it.x-10,y-10,20,20);
  if(w){box(c,it.x-8,y-3,16,5);box(c,it.x-6,y,4,8)}else{cx.fillStyle=c;cx.fillText(ITEMS[it.k][2],it.x,y+4)}}
 for(const a of g.actors){if(a.dead){if(a.resp>2){cx.globalAlpha=a.resp-2;box(SKINS[a.skin][1],a.x-14,a.y,28,10);box('#f2b98a',a.x+(3-a.resp)*20,a.y-4,10,10);cx.globalAlpha=1}continue}
  sprite(a,time);if(a.shield){cx.strokeStyle='#5aa9ff';cx.lineWidth=2;cx.strokeRect(a.x-17,a.y-24,34,42)}
  box('#000',a.x-16,a.y-31,32,6);box(a==me?'#4ade50':'#ff4d5e',a.x-15,a.y-30,a.hp*.3,4);cx.fillStyle='#fff';cx.fillText(a.name,a.x,a.y-34)}
 for(const b of g.bullets){const s=b.w.boom?9:5;box(b.w.c+'66',b.x-b.vx*.025-2,b.y-b.vy*.025-2,4,4);box(b.w.c,b.x-s/2,b.y-s/2,s,s)}
 for(let i=Parts.length-1;i>=0;i--){const p=Parts[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.t<=0){Parts[i]=Parts[Parts.length-1];Parts.pop()}else box(p.c,p.x-2,p.y-2,4,4)}
 cx.setTransform(1,0,0,1,0,0);
 if(g.count>0&&g.o.human){cx.font='bold 90px monospace';cx.fillStyle='#ffd23f';cx.fillText(g.count>.5?Math.ceil(g.count-.5):'VAI!',cv.width/2,cv.height/2)}}
