(() => {
  'use strict';
  const KEY='pepe-arcade-meta-v1',games=['pond','orbit','jump','fly'];
  const skins=[
    {id:'classic',price:0},{id:'astronaut',price:60},
    {id:'pirate',price:90},{id:'chef',price:120}
  ];
  const goals={pond:200,orbit:100,jump:200,fly:150};
  let memory=null;
  function day(){
    const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  }
  const n=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000?v:0;
  function ticket(d){const game=games[((d%games.length)+games.length)%games.length];return {day:d,game,goal:goals[game],score:0,claimed:false}}
  function clean(raw){
    const today=day(),t=raw?.ticket;
    const owned=['classic',...skins.slice(1).filter(s=>Array.isArray(raw?.owned)&&raw.owned.includes(s.id)).map(s=>s.id)];
    return {balance:n(raw?.balance),xp:n(raw?.xp),owned,equipped:owned.includes(raw?.equipped)?raw.equipped:'classic',
      lastClaim:Number.isSafeInteger(raw?.lastClaim)?raw.lastClaim:null,streak:n(raw?.streak),bestStreak:n(raw?.bestStreak),
      ticket:t?.day===today?{...ticket(today),score:n(t.score),claimed:!!t.claimed}:ticket(today)};
  }
  function load(){try{const raw=localStorage.getItem(KEY);return clean(raw?JSON.parse(raw):memory)}catch{return clean(memory)}}
  let data=load();
  function refresh(){if(data.ticket.day!==day()){data.ticket=ticket(day());if(data.lastClaim!==day()-1&&data.lastClaim!==day())data.streak=0}}
  function save(){
    memory=JSON.parse(JSON.stringify(data));
    try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}
    window.dispatchEvent(new Event('pepe-economy'));
  }
  function get(){refresh();return JSON.parse(JSON.stringify(data))}
  function complete(game,score,seconds){
    if(!games.includes(game)||!Number.isFinite(score)||!Number.isFinite(seconds)||(score<=0&&seconds<10))return 0;
    refresh();
    const reward=Math.min(25,2+Math.floor(Math.max(0,score)/100)+Math.floor(Math.max(0,seconds)/60));
    data.balance=Math.min(100000000,data.balance+reward);
    data.xp=Math.min(100000000,data.xp+Math.min(100,10+Math.floor(seconds/10)+Math.floor(score/25)));
    if(data.ticket.game===game)data.ticket.score=Math.max(data.ticket.score,Math.floor(score));
    save();return reward;
  }
  function claim(){
    refresh();const t=data.ticket,d=day();
    if(t.claimed||t.score<t.goal)return false;
    t.claimed=true;data.balance=Math.min(100000000,data.balance+20);
    data.streak=data.lastClaim===d-1?data.streak+1:1;
    data.bestStreak=Math.max(data.bestStreak,data.streak);data.lastClaim=d;save();return true;
  }
  function select(id){
    const skin=skins.find(s=>s.id===id);if(!skin)return false;
    if(!data.owned.includes(id)){if(data.balance<skin.price)return false;data.balance-=skin.price;data.owned.push(id)}
    data.equipped=id;save();return true;
  }
  window.PepeProgress={get,complete,claim,select,skins,equipped:()=>data.equipped,level:()=>1+Math.floor(data.xp/100)};
  window.addEventListener('storage',e=>{if(e.key===KEY){data=load();window.dispatchEvent(new Event('pepe-economy'))}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();window.dispatchEvent(new Event('pepe-economy'))}});
  // Refresh the ticket at the next local midnight, including across daylight saving changes.
  function midnight(){
    const d=new Date(),next=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);
    setTimeout(()=>{refresh();window.dispatchEvent(new Event('pepe-economy'));midnight()},Math.max(1000,next-d+100));
  }
  midnight();
})();
