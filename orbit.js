(() => {
 'use strict';
 const W=800,H=480,T=Math.PI*2,CX=400,CY=240,R=[94,145,194];
 const pt=(r,a)=>[CX+Math.cos(a)*r,CY+Math.sin(a)*r];
 const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 function arc(g,r,a,b,c,w){g.beginPath();g.arc(CX,CY,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function gem(g,x,y,r,c){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.8,y);g.lineTo(x,y+r);g.lineTo(x-r*.8,y);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#191b16';g.lineWidth=3;g.stroke()}
 function base(g){
  g.fillStyle='#263536';g.fillRect(0,0,W,H);
  for(let x=0;x<W;x+=32){g.fillStyle='#334847';g.fillRect(x,0,1,H)}
  for(let y=0;y<H;y+=32){g.fillStyle='#334847';g.fillRect(0,y,W,1)}
  for(const r of R){arc(g,r,0,T,'#192522',13);arc(g,r,0,T,'#617267',5);
   for(let i=0;i<48;i++){const [x,y]=pt(r-8,i*T/48);g.fillStyle=i%4?'#81927a':'#dfbe70';g.fillRect(x-1,y-1,3,3)}}
  gem(g,CX,CY,25,'#a39466');
 }
 window.PepeOrbit=({beep})=>{
  const E=window.PepeEngine;let s,d;
  function reset(){s={phase:0,target:1.4,targetBase:1.4,score:0,hits:0,streak:0,life:3,time:0,cool:0,
   lane:1,targetLane:1,dir:1,reverse:0,boss:null,notice:'lane',noticeTime:5,fx:[],end:''};d=E.ArcadeDirector.create()}
  function note(k){s.notice=k;s.noticeTime=5}
  function lane(n){s.lane=Math.max(0,Math.min(2,n))}
  function key(k,on){if(!on)return;if(k==='ArrowUp'||k==='KeyW')lane(s.lane+1);if(k==='ArrowDown'||k==='KeyS')lane(s.lane-1)}
  function tap(x,y){
   const r=Math.hypot(x-CX,y-CY),[px,py]=pt(R[s.lane],s.phase);
   if(Math.hypot(x-px,y-py)<32){input();return}
   lane(R.reduce((best,v,i)=>Math.abs(v-r)<Math.abs(R[best]-r)?i:best,0));beep(380,.035)
  }
  function input(){
   if(s.end||s.cool>0)return;s.cool=.28;
   const w=Math.max(.25,.7-s.hits*.006),dist=delta(s.phase,s.target);
   if(s.lane===s.targetLane&&dist<=w){
    s.streak++;s.hits++;const beat=Math.abs((s.time/.48+.5)%1-.5)<.16;
    const points=(dist<w*.35?25:10)*Math.min(5,s.streak)*(beat?2:1);s.score+=points;beep(beat?760:520,.09);
    const [x,y]=pt(R[s.lane],s.phase);E.Particles.radial(s.fx,x,y,'#e4b63c',18);
    if(s.boss){s.boss.hp--;note('prismHit');if(s.boss.hp<=0){s.boss=null;s.score+=150;beep(850,.18)}}
    s.targetBase=(s.targetBase+1.7+(s.hits%4)*.43)%T;s.target=s.targetBase;
    if(s.hits>=2){s.targetLane=(s.targetLane+1+(s.hits%2))%3;if(s.targetLane!==s.lane)note('lane')}
   }else{s.life--;s.streak=0;beep(190,.1);if(s.life<=0)s.end='lost'}
  }
  function tick(dt){
   s.time+=dt;s.cool=Math.max(0,s.cool-dt);s.noticeTime=Math.max(0,s.noticeTime-dt);s.reverse=Math.max(0,s.reverse-dt);
   E.ArcadeDirector.step(d,s.time,()=>{s.reverse=8;note('reverse')},()=>{s.boss={hp:3};s.targetLane=(s.lane+1)%3;note('prism')});
   const speed=Math.min(3.2,1.15+s.time*.009+s.hits*.018);
   s.phase=(s.phase+dt*speed*(s.reverse?-1:1)+T)%T;
   s.target=s.targetBase+(s.hits>8?Math.sin(s.time*1.3)*.22:0);
   E.Particles.update(s.fx,dt,0)
  }
  function draw(g,t,dt,preview=false){
   E.Art.layer(g,'orbit-base',base);
   const phase=preview?t*.9:s.phase,target=preview?1.5:s.target,idx=preview?1:s.targetLane,w=Math.max(.25,.7-s.hits*.006);
   const beat=1-Math.abs((s.time/.48+.5)%1-.5)*2;
   for(let i=0;i<3;i++){
    if(i!==idx)arc(g,R[i],target-w,target+w,'#ac5748',7);
    else arc(g,R[i],target-w,target+w,'#a0bd72',12+beat*3)
   }
   if(s.boss&&!preview){gem(g,CX,CY,33+beat*4,'#d64c35');txtBoss(g,s.boss.hp)}
   else E.Sprite.draw(g,CX,CY,.9,.9,()=>E.Art.frogTop(g,0,0,phase,t));
   const [x,y]=pt(R[preview?1:s.lane],phase);gem(g,x,y,10,'#e4b63c');
   for(let i=1;i<=5;i++){const [a,b]=pt(R[preview?1:s.lane],phase-i*.025*(s.reverse?-1:1));g.fillStyle='#e4b63c88';g.fillRect(a-2,b-2,4,4)}
   E.Particles.draw(g,s.fx);
   if(!preview){g.fillStyle='#191b16e8';g.fillRect(10,10,215,45);g.fillStyle='#f3d486';g.font='bold 15px Rubik,Arial';g.fillText('×'+Math.max(1,s.streak)+'  ·  '+s.life+' ♥',20,29);
    g.fillText((s.lane+1)+' / 3',20,47);if(s.noticeTime)E.Art.tag(g,s.notice)}
  }
  function txtBoss(g,hp){g.fillStyle='#fff0c3';g.font='bold 18px Rubik,Arial';g.textAlign='center';g.fillText(String(hp),CX,CY+6);g.textAlign='left'}
  return E.Game({reset,tick,draw,input,tap,key,clear:()=>{},get:()=>s,debug:g=>{const [x,y]=pt(R[s.lane],s.phase);E.Debug.circle(g,x,y,12)}},{fields:['phase','target'],angles:['phase','target']})
 };
})();
