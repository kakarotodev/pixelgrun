'use strict';
const Sound={ctx:null,step:0,
 init(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  if(!this.ctx){this.ctx=new A();setInterval(()=>this.tick(),190)}this.ctx.resume()},
 beep(f,d=.1,type='square',v=.08,end=f/3){const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)},
 sfx(f,d,type,v,end){if(Store.data.sfx)this.beep(f,d,type,v,end)},
 tick(){if(!Store.data.music||document.hidden)return;const n=[110,0,165,110,131,0,196,165,98,0,147,98,123,147,165,196][this.step++%16];
  if(n){this.beep(n,.17,'triangle',.07,n);if(this.step%4==1)this.beep(n*4,.08,'square',.015,n*4)}}};
