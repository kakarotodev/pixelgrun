'use strict';
const Store={data:{played:0,wins:0,losses:0,kills:0,deaths:0,best:0,streak:0,waves:0,skin:0,sfx:true,music:true,shake:true},
 load(){try{Object.assign(this.data,JSON.parse(localStorage.getItem('pixelArena')))}catch(e){}},
 save(){try{localStorage.setItem('pixelArena',JSON.stringify(this.data))}catch(e){}},
 unlocked(i){const s=SKINS[i];return !s[4]||this.data[s[5]]>=s[6]}};
Store.load();
