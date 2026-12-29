(() => {
 'use strict';
 const E=window.PepeEngine;
 class World {
  constructor(){this.next=1;this.entities=new Map}
  create(components={}){const id=this.next++;this.entities.set(id,components);return id}
  get(id){return this.entities.get(id)}
  remove(id){this.entities.delete(id)}
  query(...names){return [...this.entities.values()].filter(c=>names.every(n=>n in c))}
  clear(){this.entities.clear();this.next=1}
 }
 const hit=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r;
 function segmentHit(x,y,X,Y,b,r){
  const dx=X-x,dy=Y-y,t=E.clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(x+t*dx-b.x,y+t*dy-b.y)<=r;
 }
 class Sparks {
  constructor(){this.pool=new E.Pool(()=>({}), (p,v)=>Object.assign(p,v),256)}
  burst(x,y,color,n,rand=Math.random){
   for(let i=0;i<n&&this.pool.live.length<200;i++){const a=rand()*Math.PI*2,v=30+rand()*130;
    this.pool.take({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color,life:.35+rand()*.4})}
  }
  step(dt){const a=this.pool.live;for(let i=a.length-1;i>=0;i--){const p=a[i];p.life-=dt;if(p.life<=0){this.pool.release(i);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=45*dt}}
  draw(g){E.Particles.draw(g,this.pool.live)}
  clear(){this.pool.clear()}
 }
 const Runs={
  best(mode){try{return JSON.parse(localStorage.getItem('pepe-fly-modes-v6')||'{}')[mode]||0}catch{return 0}},
  save(mode,score){try{const all=JSON.parse(localStorage.getItem('pepe-fly-modes-v6')||'{}');all[mode]=Math.max(Number(all[mode])||0,score);localStorage.setItem('pepe-fly-modes-v6',JSON.stringify(all))}catch{}}
 };
 Object.assign(E,{World,Collision:{hit,segmentHit},Sparks,Runs});
})();
