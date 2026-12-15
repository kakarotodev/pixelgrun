'use strict';
const Input={keys:{},mouse:{x:0,y:0,down:false},sticks:{},touch:false,reload:false,
 clear(){this.keys={};this.sticks={};this.mouse.down=false},
 apply(a){const k=this.keys,i=a.input;
  i.mx=((k.KeyD||k.ArrowRight)?1:0)-((k.KeyA||k.ArrowLeft)?1:0);i.my=((k.KeyS||k.ArrowDown)?1:0)-((k.KeyW||k.ArrowUp)?1:0);
  if(this.reload){i.reload=true;this.reload=false}
  if(this.touch){const l=this.sticks.l,r=this.sticks.r;
   if(l){i.mx=(l.x-l.ox)/45;i.my=(l.y-l.oy)/45}
   if(r&&Math.hypot(r.x-r.ox,r.y-r.oy)>12)i.aim=Math.atan2(r.y-r.oy,r.x-r.ox);else if(i.mx||i.my)i.aim=Math.atan2(i.my,i.mx);
   i.fire=!!r}
  else{i.aim=Math.atan2(this.mouse.y/View.s+View.y-a.y,this.mouse.x/View.s+View.x-a.x);i.fire=this.mouse.down}}};
addEventListener('keydown',e=>{Input.keys[e.code]=true;if(e.code=='KeyR')Input.reload=true;if(e.code=='Escape')UI.pause();if(e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>Input.keys[e.code]=false);
cv.addEventListener('pointerdown',e=>{Input.touch=e.pointerType=='touch';
 if(Input.touch){const s=e.clientX<innerWidth/2?'l':'r';Input.sticks[s]={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}}
 else if(!e.button){Input.mouse.down=true}});
addEventListener('pointermove',e=>{if(e.pointerType!='touch'){Input.mouse.x=e.clientX;Input.mouse.y=e.clientY}
 for(const s of Object.values(Input.sticks))if(s.id==e.pointerId){s.x=e.clientX;s.y=e.clientY}});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(e.pointerType!='touch')Input.mouse.down=false;
 for(const k in Input.sticks)if(Input.sticks[k].id==e.pointerId)delete Input.sticks[k]});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{Input.clear();UI.pause(true)});
document.getElementById('trl').addEventListener('pointerdown',()=>Input.reload=true);
