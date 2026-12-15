'use strict';
// Armas: d=dano v=velocidade cd=cadência(s) mag=pente rl=recarga rg=alcance sp=dispersão k=projéteis f=som boom=raio
const WEAPONS={
 pistola:{n:'Pistola',d:20,v:520,cd:.34,mag:12,rl:1,rg:420,sp:.03,k:1,f:420,c:'#ffe66d'},
 metralhadora:{n:'Metralhadora',d:8,v:560,cd:.09,mag:35,rl:1.8,rg:360,sp:.13,k:1,f:260,c:'#ffa04d'},
 escopeta:{n:'Escopeta',d:11,v:480,cd:.8,mag:6,rl:1.9,rg:200,sp:.25,k:6,f:110,c:'#ff6b6b'},
 rifle:{n:'Rifle',d:34,v:800,cd:.6,mag:8,rl:1.7,rg:640,sp:.01,k:1,f:620,c:'#7df9ff'},
 foguete:{n:'Foguetes',d:65,v:270,cd:1.2,mag:3,rl:2.5,rg:500,sp:.02,k:1,f:80,c:'#ff3d81',boom:85}};
const TILE=40,COLS=30,ROWS=20;
// Um quadrante [x,y,largura,altura,tipo] espelhado 4x. Tipos: 0 muro, 1 caixa, 2 árvore/barril
const MAPS=[
 {n:'Grass Arena',g:['#4f9d4a','#57a852'],w:'#8b8f98',o:[[4,3,2,2,2],[9,2,1,4,0],[6,7,2,1,1],[12,7,2,2,2],[2,8,2,1,0]]},
 {n:'Desert Base',g:['#d9b36c','#e2bd76'],w:'#a8623a',o:[[3,3,4,1,0],[3,4,1,2,0],[10,3,2,2,1],[8,7,1,1,2],[12,8,1,2,0],[6,8,1,1,2]]},
 {n:'Factory',g:['#59606e','#626a79'],w:'#343a46',o:[[4,2,1,5,0],[5,6,4,1,0],[9,3,3,1,1],[11,7,2,2,0],[2,8,1,1,1]]},
 {n:'Night City',g:['#22243d','#272a47'],w:'#57479a',night:1,o:[[2,2,4,3,0],[9,2,3,3,0],[3,8,3,1,1],[10,7,2,1,1],[13,3,1,2,2]]}];
const ITEMS={med:['Kit médico','#ff4d5e','+'],ammo:['Munição','#ffd23f','≡'],speed:['Velocidade','#3ee6c1','»'],shield:['Escudo','#5aa9ff','O'],dmg:['Dano extra','#ff3d81','!']};
// [nome, uniforme, capacete, visual, requisito, estatística, valor]
const SKINS=[['Recruta','#3b82f6','#1e3a8a',0],['Brasa','#ef4444','#7f1d1d',1],['Selva','#65a30d','#365314',2],
 ['Ninja','#334155','#0f172a',3,'10 eliminações','kills',10],['Campeão','#f59e0b','#fde047',1,'5 vitórias','wins',5],['Fantasma','#e2e8f0','#a855f7',2,'50 eliminações','kills',50]];
const ACHIEVEMENTS=[['Primeira eliminação','kills',1],['Primeira vitória','wins',1],['10 eliminações','kills',10],['50 eliminações','kills',50],['5 vitórias','wins',5],['Sobreviver a 10 ondas','waves',10]];
