/* PepeEngine 6.1: cached layers, adaptive rendering and arcade feedback. */
(() => {
 'use strict';
 const E=window.PepeEngine,cache=new Map,quality={level:0,avg:16.7,bad:0,good:0};
 function sample(ms){
  if(!Number.isFinite(ms)||ms<=0||ms>1000)return;
  ms=Math.min(ms,100);
  quality.avg=quality.avg*.96+ms*.04;
  if(quality.avg>24){quality.bad++;quality.good=0}
  else if(quality.avg<19){quality.good++;quality.bad=0}
  else {quality.bad=0;quality.good=0}
  const before=quality.level;
  if(quality.bad>90&&quality.level<2){quality.level++;quality.bad=0}
  if(quality.good>360&&quality.level>0){quality.level--;quality.good=0}
  if(before!==quality.level)window.dispatchEvent(new Event('pepe-quality'));
 }
 function layer(g,key,paint,w=800,h=480){
  const d=Math.min(2,Math.max(1,g.canvas.width/w)),q=quality.level===2?1:d;
  const id=key+'@'+q;
  let c=cache.get(id);
  if(!c){
   c=document.createElement('canvas');c.width=Math.round(w*q);c.height=Math.round(h*q);
   const ctx=c.getContext('2d');ctx.setTransform(q,0,0,q,0,0);paint(ctx);
   if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(id,c)
  }
  g.drawImage(c,0,0,w,h);
 }
 function burstText(text,kind='score'){
  const host=document.getElementById('gameDialog')?.open?document.getElementById('gameDialog'):document.body;
  const el=document.createElement('div');el.className='engineToast '+kind;el.textContent=text;el.setAttribute('role','status');host.append(el);
  const timer=setTimeout(()=>el.remove(),1500);el.addEventListener('animationend',()=>{clearTimeout(timer);el.remove()},{once:true});
 }
 const frogTop=(g,x,y,a,t,carry=false)=>{
  g.save();g.translate(x,y);g.rotate(a);
  const poly=(p,c)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#20251b';g.lineWidth=2;g.stroke()};
  const oval=(x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();g.strokeStyle='#20251b';g.lineWidth=1.6;g.stroke()};
  const kick=Math.sin(t*10)*3;
  poly([[-10,-10],[-23,-16],[-27,-9],[-14,-4]],'#698344');poly([[-10,10],[-23,16],[-27,9],[-14,4]],'#698344');
  poly([[-19,-13],[-25-kick,-18],[-29-kick,-12],[-24,-8]],'#9aaf62');
  poly([[-19,13],[-25-kick,18],[-29-kick,12],[-24,8]],'#9aaf62');
  oval(-4,0,18,15,'#789746');oval(-8,0,8,10,'#b84431');oval(7,0,16,13,'#9bb85d');
  oval(12,-10,6,6,'#d9d9a4');oval(12,10,6,6,'#d9d9a4');
  oval(14,-10,2.5,3,'#20251b');oval(14,10,2.5,3,'#20251b');
  g.strokeStyle='#684329';g.lineWidth=2;g.beginPath();g.moveTo(18,-6);g.quadraticCurveTo(23,0,18,6);g.stroke();
  window.PepeOutfit?.paint(g,0,-12,.55);
  if(carry)oval(-5,0,5,5,'#e4b63c');g.restore()
 };
 const director=()=>({next:10,bossAt:48,event:0,boss:0});
 function advance(d,time,onEvent,onBoss){
  if(time>=d.next){d.event++;d.next+=24;onEvent(d.event)}
  if(time>=d.bossAt){d.boss++;d.bossAt+=90;onBoss(d.boss)}
 }
 const hints={
  board:['Reach the skiff for faster travel','Доберись до лодки, чтобы плыть быстрее'],
  delivered:['Delivery complete','Доставка выполнена'],
  dock:['Skiff aboard · faster dash','Лодка на борту · рывок быстрее'],
  surge:['Current surge · avoid the pike','Течение усилилось · берегись щуки'],
  heron:['Heron! Deliver 3 times to drive it away','Цапля! Три доставки прогонят её'],
  away:['Heron away · +300','Цапля улетела · +300'],
  lane:['Switch rings with ↑↓ or tap a ring','Меняй орбиту стрелками ↑↓ или касанием'],
  reverse:['Reverse beat · watch the direction','Обратный ритм · следи за направлением'],
  prism:['Prism boss · switch rings and catch 3 beats','Призма · меняй орбиты и поймай 3 такта'],
  prismHit:['Prism cracked','Призма треснула'],
  jet:['Jetpack gate · land to refill','Джетпак · приземлись для зарядки'],
  flood:['Rising tide · climb above the water','Прилив · поднимайся выше воды'],
  cloud:['Cloud guardian · pass through 3 gates','Облачный страж · пройди 3 кольца'],
  gate:['Gate cleared','Кольцо пройдено']
 };
 const hint=k=>hints[k]?.[document.documentElement.lang==='en'?0:1]||k;
 function tag(g,k,y=72){if(!k)return;const text=hint(k);g.save();g.font='bold 15px Rubik,Arial';g.textAlign='center';
  const w=Math.min(760,g.measureText(text).width+26);g.fillStyle='#191b16e8';g.fillRect(400-w/2,y,w,28);
  g.fillStyle='#f3d486';g.fillText(text,400,y+19);g.restore()}
 Object.assign(E,{Art:{layer,frogTop,tag,clear:()=>cache.clear()},hint,Quality:quality,sampleFrame:sample,Toast:burstText,ArcadeDirector:{create:director,step:advance}});
 const drawParticles=E.Particles.draw;
 E.Particles.draw=(g,list)=>{
  if(!quality.level){drawParticles(g,list);return}
  const stride=quality.level===2?3:2;
  for(let i=0;i<list.length;i+=stride){const p=list[i];g.globalAlpha=Math.min(1,p.life*3);g.fillStyle=p.color;g.fillRect(p.x,p.y,5,5)}
  g.globalAlpha=1;
 };
 window.addEventListener('pepe-quality',()=>{cache.clear()});
})();
