'use strict';
const el=id=>document.getElementById(id),MODES={dm:'Deathmatch',ls:'Last Survivor',sv:'Survival'};
const demo=()=>new Game({human:false,bots:6,map:Math.floor(Math.random()*4),time:90});
const cfg={mode:'dm',map:0,bots:4,diff:1,time:180};
let game=demo(),paused=false,last=0,hudT=0,board=false,recorded=false;
const UI={
 show(html){el('ui').innerHTML=html?`<div class="box">${html}</div>`:''},
 btn:(t,a,c='big')=>`<button class="${c}" data-a="${a}">${t}</button>`,
 menu(){if(game.o.human)game=demo();paused=false;el('hud').innerHTML='';el('touch').style.display='none';const d=Store.data,b=this.btn;
  this.show(`<h1>PIXEL<br>ARENA</h1><p>Melhor pontuação: ${d.best}</p>${b('JOGAR','setup')}${b('PERSONALIZAR','skins')}${b('ESTATÍSTICAS','stats')}${b('CONFIGURAÇÕES','conf')}${b('COMO JOGAR','help')}${b(d.sfx||d.music?'Som ligado':'Som desligado','mute')}`)},
 setup(){const sel=(k,l,o)=>`<label>${l}<select data-k="${k}">${o.map(([v,t])=>`<option value="${v}"${cfg[k]==v?' selected':''}>${t}</option>`).join('')}</select></label>`;
  this.show('<h2>Nova partida</h2>'+sel('mode','Modo',Object.entries(MODES))+sel('map','Mapa',MAPS.map((m,i)=>[i,m.n]))+sel('bots','Bots',[2,4,6,8,10].map(n=>[n,n]))+sel('diff','Dificuldade',[[0,'Fácil'],[1,'Normal'],[2,'Difícil']])+sel('time','Tempo',[[120,'2 min'],[180,'3 min'],[240,'4 min']])+'<p>No Survival, bots e tempo seguem as ondas.</p>'+this.btn('COMEÇAR','start')+this.btn('Voltar','menu'))},
 skins(){this.show('<h2>Personagens</h2>'+SKINS.map((s,i)=>`<button data-a="skin" data-i="${i}" style="border-left:14px solid ${s[1]}">${Store.data.skin==i?'✔ ':''}${s[0]}${Store.unlocked(i)?'':'<br><small>Bloqueado: '+s[4]+'</small>'}</button>`).join('')+this.btn('Voltar','menu'))},
 stats(){const d=Store.data,n={played:'Partidas',wins:'Vitórias',losses:'Derrotas',kills:'Eliminações',deaths:'Mortes',best:'Melhor pontuação',streak:'Maior sequência',waves:'Ondas sobrevividas'};
  this.show('<h2>Estatísticas</h2>'+Object.entries(n).map(([k,t])=>`<label><span>${t}</span><span>${d[k]}</span></label>`).join('')+'<h2><br>Conquistas</h2>'+ACHIEVEMENTS.map(([t,k,v])=>`<p>${d[k]>=v?'★':'☆'} ${t}</p>`).join('')+this.btn('Voltar','menu'))},
 conf(){const d=Store.data;this.show('<h2>Configurações</h2>'+[['sfx','Efeitos'],['music','Música'],['shake','Tremor de tela']].map(([k,t])=>this.btn(t+': '+(d[k]?'sim':'não'),'tg" data-i="'+k)).join('')+this.btn('Voltar','menu'))},
 help(){this.show('<h2>Como jogar</h2><p>WASD ou setas movem. Mouse mira, clique atira. R recarrega, ESC pausa, TAB mostra o placar.</p><p>No celular: arraste no lado esquerdo para andar e no direito para mirar e atirar.</p><p>Deathmatch: mais eliminações vence. Last Survivor: 3 vidas. Survival: resista às ondas.</p>'+this.btn('Voltar','menu'))},
 start(){Input.clear();Parts.length=0;game=new Game({...cfg,skin:Store.data.skin});paused=false;recorded=false;this.show('');
  el('hud').innerHTML=`<div id="info"></div>${this.btn('II','pause','')}<div class="sc" id="sc"></div>`;
  el('touch').style.display=matchMedia('(pointer:coarse)').matches?'block':'none';Input.touch=matchMedia('(pointer:coarse)').matches},
 pause(force){if(!game.o.human||game.over)return;paused=force||!paused;Input.clear();
  this.show(paused?'<h2>Pausado</h2>'+this.btn('Continuar','pause')+this.btn('Placar','board')+this.btn('Reiniciar','start')+this.btn('Menu','menu'):'')},
 result(){const g=game,m=g.me,d=Store.data,score=g.score();recorded=true;
  d.played++;d[g.over.win?'wins':'losses']++;d.kills+=m.k;d.deaths+=m.d;d.best=Math.max(d.best,score);d.streak=Math.max(d.streak,m.best);
  d.waves=Math.max(d.waves,g.wave-1);Store.save();
  const title=g.o.mode=='sv'?`Você sobreviveu a ${Math.max(0,g.wave-1)} ondas`:g.over.win?(g.o.mode=='ls'?'👑 Último sobrevivente!':'Vitória!'):'Fim de jogo';
  this.show(`<h2>${title}</h2><p>Pontos: ${score} | Eliminações: ${m.k} | Mortes: ${m.d}</p>`+(g.o.mode=='sv'?'':g.rank().map((a,i)=>`<label><span>${i+1}. ${a.name}</span><span>${a.k}</span></label>`).join(''))+this.btn('Jogar novamente','start')+this.btn('Menu','menu'))},
 hud(){const g=game,m=g.me;if(!m||!el('info'))return;const w=WEAPONS[m.wpn],sv=g.o.mode=='sv',t=Math.max(0,Math.ceil(g.t));
  const near=g.items.find(i=>dist(i,m)<220);
  el('info').innerHTML=`<i><b style="width:${m.hp}%"></b></i>${w.n} ${m.rl?'recarregando…':m.ammo+'/'+(m.res==Infinity?'∞':m.res)}
${sv?'Onda '+g.wave:Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}  Abates ${m.k}
${m.lives==Infinity?'':'Vidas '+Math.max(0,m.lives)+'  '}Em jogo ${g.actors.filter(a=>a.lives>0).length}${m.dead?'\nReaparecendo…':''}${near?'\nPerto: '+(ITEMS[near.k]?.[0]||WEAPONS[near.k].n):''}`;
  el('sc').innerHTML=g.rank().slice(0,board||Input.keys.Tab?11:3).map(a=>`${a.name} ${g.o.mode=='ls'?'♥'+Math.max(0,a.lives):a.k}`).join('<br>')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;Sound.init();Sound.sfx(600,.07,'square',.06,900);
 const a=b.dataset.a,i=b.dataset.i,d=Store.data;b.blur();
 if(a=='skin'){if(Store.unlocked(+i))d.skin=+i;Store.save();UI.skins()}
 else if(a=='tg'){d[i]=!d[i];Store.save();UI.conf()}
 else if(a=='mute'){d.sfx=d.music=!(d.sfx||d.music);Store.save();UI.menu()}
 else if(a=='board'){board=!board;UI.hud()}
 else UI[a]()});
document.addEventListener('change',e=>{const k=e.target.dataset.k;if(k)cfg[k]=k=='mode'?e.target.value:+e.target.value});
addEventListener('keydown',e=>{if(e.code=='Tab'&&game.me&&!paused&&!game.over)e.preventDefault()});
function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;
 if(!paused){if(game.me&&!game.me.dead)Input.apply(game.me);game.step(dt)}
 draw(game,ts/1000,paused?0:dt);
 if(game.o.human){if((hudT-=dt)<=0){hudT=.1;UI.hud()}if(game.over&&!recorded)UI.result()}
 else if(game.over)game=demo();
 requestAnimationFrame(loop)}
UI.menu();requestAnimationFrame(loop);
