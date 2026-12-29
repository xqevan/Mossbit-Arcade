(() => {
  'use strict';
  const KEY='pepe-arcade-records-v2', PLAYER='pepe-arcade-player-v2';
  const games=['pond','orbit','jump','fly'], memory=new Map();
  function read(key,fallback=null){
    try{const raw=localStorage.getItem(key);return raw===null?(memory.get(key)??fallback):JSON.parse(raw)}
    catch{return memory.get(key)??fallback}
  }
  function write(key,value){
    memory.set(key,value);
    try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
  }
  function valid(n){return Number.isSafeInteger(n)&&n>=0&&n<=100000000}
  function clean(raw){
    const top={};
    for(const k of games)top[k]=Array.isArray(raw?.top?.[k])?raw.top[k].filter(r=>valid(r?.score)&&valid(r?.seconds)).sort((a,b)=>b.score-a.score||a.seconds-b.seconds).slice(0,3):[];
    return {version:2,resetApplied:true,top};
  }
  // A new namespace makes the reset permanent without deleting the original site's data.
  let raw=read(KEY),data=clean(raw);
  if(!raw||raw.version!==2){
    const old=read('mossbit-player-v1');
    if(old&&old.version===1&&!read(PLAYER)){
      const migrated=JSON.parse(JSON.stringify(old));
      for(const stat of Object.values(migrated.stats||{}))if(stat&&typeof stat==='object')stat.best=0;
      write(PLAYER,migrated);
    }
    write(KEY,data);
  }
  function top(k){return (data.top[k]||[]).map(r=>({...r}))}
  function add(k,score,seconds){
    score=Math.floor(score);seconds=Math.floor(seconds);
    if(!games.includes(k)||!valid(score)||!valid(seconds)||(!score&&!seconds))return;
    data.top[k].push({score,seconds});
    data=clean(data);write(KEY,data);window.dispatchEvent(new Event('pepe-records'));
  }
  window.PepeStore={top,add,best:k=>top(k)[0]?.score??0,playerKey:PLAYER};
  window.addEventListener('storage',e=>{if(e.key===KEY){data=clean(read(KEY));window.dispatchEvent(new Event('pepe-records'))}});
})();
