(() => {
'use strict';
const W=800,H=480,T=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function factory({beep,meta}){
 const E=window.PepeEngine;
 let s,keys=new Set(),aim=null,director;
 const platform=(x,h,w,type='moss')=>({x,h,w,type,age:0,broken:false,phase:0,fly:false,rare:false});
 function rand(){s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296}
 function reset(){let seed=74193;s={seed,x:400,y:0,vy:515,camera:0,peak:0,viewPeak:0,score:0,bestScore:0,hits:0,rhythm:0,rhythmTime:0,bonus:0,penalty:0,points:0,lives:2,checkpoint:{x:400,h:0},wind:0,boost:1,fuel:2,water:-150,flood:0,boss:null,inv:0,notice:'jet',noticeTime:5,platforms:[],fx:[],end:'',time:0};director=E.ArcadeDirector.create();keys.clear();aim=null;
 let base=platform(310,0,180);s.platforms.push(base);for(let i=1;i<=8;i++){let p=platform(400+Math.sin(i*1.7)*105-60,i*78,120,i%4===0?'spring':i%3===0?'fragile':'moss');p.fly=i%2===0;s.platforms.push(p)}}
 function pos(p){return p.x+(p.type==='moving'?Math.sin(s.time*1.8*(p.rate||1)+p.phase)*25:0)}
 function particle(x,y,col,n=9){E.Particles.radial(s.fx,x,y,col,n,{speed:50,life:.45,limit:220})}
 function key(code,down){if(!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code))return;if(down){keys.add(code);aim=null}else keys.delete(code)}
 function clear(){keys.clear();aim=null}
 function steer(x){aim=clamp(x,18,W-18)}
 function tap(x){steer(x)}
 function release(){aim=null}
 function input(){if(s.end||s.fuel<=0)return;s.fuel--;s.boost=s.fuel;s.vy=Math.max(s.vy,670);particle(s.x,s.y,'#c7bf86',15);beep(520)}
 function extend(){let p=s.platforms.at(-1);while(p.h<s.camera+H+180){
 let h=p.h+70+rand()*20,x=clamp(p.x+p.w/2+(rand()-.5)*300-60,18,662),r=rand(),type=r<.22?'moving':r<.43?'fragile':r<.61?'spring':'moss';
 let difficulty=clamp(h/12000,0,1),q=platform(x,h,100+rand()*42-difficulty*22,type);if(Math.floor(h/800)>Math.floor(p.h/800)){q.type='moss';q.checkpoint=true}q.phase=rand()*T;q.rate=1+difficulty*.8;q.fly=rand()<.68;q.rare=q.fly&&rand()<.18;q.enemy=!q.checkpoint&&rand()<.23;s.platforms.push(q);p=q;
 if(rand()<.24){let side=x<400?Math.min(W-96,x+180):Math.max(12,x-100);let bonus=platform(side,h+27,83,'fragile');bonus.fly=true;bonus.rare=true;s.platforms.splice(s.platforms.length-1,0,bonus)}
 }s.platforms=s.platforms.filter(p=>p.h>Math.min(s.camera-95,s.checkpoint.h-95))}
 function tick(dt){if(s.end)return;s.time+=dt;s.inv=Math.max(0,s.inv-dt);s.noticeTime=Math.max(0,s.noticeTime-dt);s.flood=Math.max(0,s.flood-dt);
 E.ArcadeDirector.step(director,s.time,()=>{s.flood=10;s.notice='flood';s.noticeTime=5},()=>{
  s.boss={x:400,h:s.peak+140,age:0,gates:3};s.notice='cloud';s.noticeTime=6});
 if(s.flood)s.water=Math.max(s.water,s.camera-65)+dt*8;else s.water=Math.min(s.water,s.camera-150);
 if(s.boss){const b=s.boss;b.age+=dt;b.x=400+Math.sin(b.age*1.4)*245;
  if(s.y>b.h+85)b.h=s.y+95;
  if(Math.hypot(s.x-b.x,s.y+12-b.h)<34){b.gates--;s.points+=100;s.notice='gate';s.noticeTime=3;beep(720);particle(s.x,s.y,'#e4b76d',20);
   if(b.gates<=0){s.boss=null;s.points+=200}else b.h+=110}}
 let dir=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
 if(!dir&&aim!==null){let dx=aim-s.x;if(Math.abs(dx)<5){aim=null;dir=0}else dir=clamp(dx/35,-1,1)}
 
 let difficulty=clamp(s.peak/12000,0,1);s.wind=Math.sin(s.time*.8+s.peak*.0004)*(10+difficulty*50);s.x+=(dir*262+s.wind)*dt;if(s.x< -16)s.x=W+16;if(s.x>W+16)s.x=-16;
 let old=s.y;s.vy-=1050*dt;s.y+=s.vy*dt;
 let land=null;
 for(let p of s.platforms){if(p.broken)continue;let x=pos(p);
  if(p.enemy){const ex=x+p.w*.75+Math.sin(s.time*2+p.phase)*12,eh=p.h+19;
   if(Math.hypot(s.x-ex,s.y+12-eh)<22&&s.inv<=0){
    if(s.vy<0&&old+12>eh){p.enemy=false;s.vy=650;s.points+=80;particle(ex,eh,'#e4b76d',14);beep(690)}
    else {s.inv=1.5;s.penalty+=100;s.vy=450;beep(180);if(s.lives>0)s.lives--;else s.end='lost'}
   }
  }
 if(p.type==='fragile'&&p.age>0){p.age+=dt;if(p.age>.55){p.broken=true;continue}}
 if(s.vy<0&&old>=p.h&&s.y<=p.h&&s.x+13>x&&s.x-13<x+p.w&&(!land||p.h>land.h))land=p;
 if(p.fly){let fx=x+p.w*.52,fy=p.h+37,rad=25;if(Math.hypot(s.x-fx,s.y+12-fy)<rad){
 p.fly=false;s.hits++;s.rhythm++;s.rhythmTime=3.2;s.points+=60+Math.min(6,s.rhythm-1)*15+(p.rare?100:0);if(p.rare)s.bonus++;
 particle(fx,fy,'#ad9464',13);beep(560+Math.min(s.rhythm,6)*35);
 
 }}}
 if(land){s.y=land.h;s.vy=land.type==='spring'?725:515;s.fuel=2;s.boost=2;if(land.checkpoint&&land.h>s.checkpoint.h){s.checkpoint={x:land.x+land.w/2,h:land.h};s.points+=150;beep(680,.14)}if(land.type==='fragile'&&!land.age)land.age=.001;particle(s.x,s.y,'#9aaf86',5);beep(land.type==='spring'?520:260,.05)}
 if(s.rhythmTime>0){s.rhythmTime-=dt;if(s.rhythmTime<=0){if(s.rhythm>=3)s.penalty+=20;s.rhythm=0}}
 let oldBand=Math.floor(s.peak/800);s.peak=Math.max(s.peak,s.y);s.viewPeak=Math.max(s.viewPeak,s.y);s.camera=Math.max(0,s.viewPeak-160);if(Math.floor(s.peak/800)>oldBand){particle(s.x,s.y,'#9c9e73',24);beep(610,.16)}
 for(let p of s.platforms)if(p.checkpoint&&p.h<=s.peak&&p.h>s.checkpoint.h){s.checkpoint={x:p.x+p.w/2,h:p.h};s.points+=150}
 s.score=Math.max(0,Math.floor(s.peak/8+s.points-s.penalty));s.bestScore=Math.max(s.bestScore,s.score);
 if(s.y<s.camera-75||s.flood&&s.y<s.water){if(s.lives>0){s.lives--;s.penalty+=200;s.x=s.checkpoint.x;s.y=s.checkpoint.h;s.vy=515;s.viewPeak=s.checkpoint.h+90;s.camera=Math.max(0,s.viewPeak-160);s.boost=s.fuel=2;s.water=s.camera-150;particle(s.x,s.y,'#9a8a60',22);beep(280,.16)}else s.end='lost'}
 E.Particles.update(s.fx,dt,0);
 extend();
 }
 
 const circle=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()};
 function poly(g,pts,c){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
 function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function frog(g,x,y,v){E.Sprite.draw(g,x,y-15,1,1,()=>{g.rotate(clamp(v/1700,-.18,.18));
 poly(g,[[-23,7],[-19,-7],[-9,-16],[10,-16],[22,-4],[24,9],[13,15],[-14,15]],'#829c62');
 poly(g,[[-18,5],[-10,-9],[4,-10],[13,0],[7,12],[-13,12]],'#647f4d');
 circle(g,-10,-15,7,'#b0c48b');circle(g,10,-15,7,'#b0c48b');circle(g,-10,-16,3,'#27392b');circle(g,10,-16,3,'#27392b');
 poly(g,[[-20,-2],[-11,0],[-7,11],[-17,10]],'#b84431');line(g,-18,-1,-10,2,'#e4b76d',2);
 line(g,3,6,16,5,'#435936',2);line(g,-15,13,-23,18,'#9bb568',3);
 window.PepeOutfit.paint(g,0,-18,.7);line(g,-8,5,8,5,'#445b37',2);line(g,-18,9,-28,15,'#79915c',4);line(g,17,9,27,15,'#79915c',4);})}
 function paint(g,t,cam,platforms,x,y,vy,preview=false){
 const zone=Math.floor(Math.max(0,cam)/800)%5;E.Art.layer(g,'jump-bg-'+zone,g=>{ let tones=['#263d39','#303e36','#343d48','#3e3940','#414238'];let bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,tones[zone]);bg.addColorStop(.55,'#24342c');bg.addColorStop(1,'#19261f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let layer=0;layer<3;layer++){let pts=[[0,H]];for(let xx=0;xx<=W+40;xx+=40){let yy=170+layer*76+Math.sin(xx/100+layer+0*(.001+layer*.001))*30+Math.sin(xx/48+layer)*13;pts.push([xx,yy])}pts.push([W,H]);poly(g,pts,['#33493d','#2d4034','#24362b'][layer])}
 for(let i=0;i<65;i++){let xx=(i*139.7)%W,yy=((i*83.3+0*(.08+i%3*.04))%H+H)%H;circle(g,xx,yy,1+i%3*.45,'#82907166')}
 for(let i=0;i<12;i++){
  const x=i*72,y=135+(i%3)*9;
  if(zone===0){poly(g,[[x-25,y+20],[x,y-25],[x+25,y+20]],'#354c3c')}
  else if(zone===1){g.fillStyle='#35404b';g.fillRect(x-20,y-18,40,42);g.fillStyle='#a29365';g.fillRect(x-12,y-10,5,7)}
  else if(zone===2){circle(g,x,y-20,3,'#d7c58e');if(i%3===0)circle(g,x,y,15,'#65728a')}
  else {poly(g,[[x-22,y+18],[x-8,y-12],[x+10,y-4],[x+26,y+18]],'#484b40')}
 }
});
 for(let i=0;i<12;i++){const x=(i*139.7)%W,y=((i*83.3+cam*.12)%H+H)%H;circle(g,x,y,1.5,'#82907166')}
 const sy=h=>H-46-(h-cam);
 for(let p of platforms){if(p.broken)continue;let px=p.x+(p.type==='moving'?Math.sin(t*1.8*(p.rate||1)+p.phase)*25:0),py=sy(p.h);if(py< -35||py>H+35)continue;
 let top=p.type==='spring'?'#9e9476':p.type==='fragile'?'#887b65':p.type==='moving'?'#758f82':'#70865c';
 poly(g,[[px,py],[px+p.w,py],[px+p.w-14,py+24],[px+14,py+24]],'#303e30');
 g.fillStyle=top;g.fillRect(px,py,p.w,8);g.fillStyle='#a1ac8a';g.fillRect(px+3,py-3,p.w-6,4);
 for(let k=0;k<Math.floor(p.w/18);k++){let xx=px+8+k*18,yy=py+12+(k%3)*3;line(g,xx,yy,xx+8,yy-2,'#607057',1);if(p.type==='moss'){line(g,xx,py-2,xx-2,py-7-(k%3)*2,'#819364',1.5);line(g,xx,py-2,xx+3,py-6,'#a0ac75',1.5)}}
 if(p.type==='fragile'){for(let k=1;k<=3;k++){let q=px+p.w*k/4;line(g,q,py,q-5,py+11,'#493f33',2);line(g,q-5,py+11,q+1,py+20,'#493f33',2)}if(p.age>0){g.fillStyle='#c3a47b';g.fillRect(px,py-8,p.w*Math.max(0,1-p.age/.55),3)}}
 if(p.type==='spring')for(let q=px+9;q<px+p.w-12;q+=16){line(g,q,py+10,q+7,py+20,'#c2b08b',2);line(g,q+7,py+20,q+14,py+10,'#c2b08b',2)}
 if(p.checkpoint){line(g,px+12,py-2,px+12,py-23,'#d0bc86',2);poly(g,[[px+13,py-23],[px+30,py-18],[px+13,py-12]],'#c5ae79')}
 if(p.type==='moving'){line(g,px+12,py+15,px+30,py+15,'#bdd0bb',2);line(g,px+p.w-30,py+15,px+p.w-12,py+15,'#bdd0bb',2)}
 if(p.fly){let fx=px+p.w*.52,fy=py-37+Math.sin(t*4+p.phase)*3,gl=g.createRadialGradient(fx,fy,1,fx,fy,22);gl.addColorStop(0,'#aa955c55');gl.addColorStop(1,'#aa955c00');circle(g,fx,fy,22,gl);circle(g,fx,fy,p.rare?7:5,p.rare?'#b28b5d':'#b7a273');line(g,fx-11,fy-4,fx-7,fy,'#bec9a6',2);line(g,fx+11,fy-4,fx+7,fy,'#bec9a6',2)}
 if(p.enemy){const ex=px+p.w*.75+Math.sin(t*2+p.phase)*12,ey=py-19;
  poly(g,[[ex-10,ey+7],[ex-12,ey-3],[ex,ey-12],[ex+12,ey-3],[ex+10,ey+7]],'#b95a43');
  circle(g,ex-4,ey-2,2,'#fff0c3');circle(g,ex+4,ey-2,2,'#fff0c3')}
 }
 frog(g,x,sy(y),vy); 
 if(!preview){g.fillStyle='#15221dcc';g.fillRect(12,12,200,38);g.fillStyle='#8ea87b';g.fillRect(20,19,184*((Math.max(0,y)%800)/800),5);g.fillStyle='#cbd7c4';g.font='600 13px Segoe UI,Arial';g.fillText(Math.floor(s.peak)+' m  ·  '+Math.floor(s.rhythm)+'×',20,42);g.fillText('BOOST '+(s.boost?'●':'○'),W-95,26);g.fillText('♥ '+s.lives+'  '+(Math.abs(s.wind)>12?(s.wind>0?'→':'←'):''),W-95,43);if(s.y<s.viewPeak-130){g.fillStyle='#c9a283';g.fillText('↓',s.x-5,H-12)}}
 }
 function draw(g,t,dt,preview=false){if(preview){let cam=(t*48)%480,ps=[];for(let i=0;i<10;i++)ps.push({...platform(400+Math.sin(i*1.7)*105-60,i*78,120,i%4===0?'spring':'moss'),fly:i%2===0});paint(g,t,cam,ps,400+Math.sin(t*2)*80,cam+90+Math.abs(Math.sin(t*2))*90,0,true);return}
 g.save();paint(g,s.time,s.camera,s.platforms,s.x,s.y,s.vy);
 if(s.flood){const y=H-46-(s.water-s.camera);g.fillStyle='#397a9b99';g.fillRect(0,y,W,H-y);line(g,0,y,W,y,'#9bc6d0',3)}
 if(s.boss){const b=s.boss,y=H-46-(b.h-s.camera);g.save();g.translate(b.x,y);g.strokeStyle='#e4b76d';g.lineWidth=5;g.beginPath();g.arc(0,0,30,0,T);g.stroke();
  poly(g,[[-23,-34],[-13,-51],[0,-43],[13,-51],[23,-34]],'#b84431');g.fillStyle='#f3d486';g.font='bold 15px Rubik,Arial';g.textAlign='center';g.fillText(String(b.gates),0,5);g.restore()}
 if(s.noticeTime)E.Art.tag(g,s.notice);
 for(let p of s.fx){g.globalAlpha=Math.min(.55,Math.max(0,p.life/.45)*.55);circle(g,p.x,H-46-(p.y-s.camera),2,p.color)}g.globalAlpha=1;g.restore();
 }
 return E.Game({reset,tick,draw,input,tap,steer,release,key,clear,get:()=>s,debug:g=>{g.save();g.strokeStyle='#fff0c3';g.lineWidth=2;for(const p of s.platforms){if(p.broken)continue;const y=H-46-(p.h-s.camera);g.strokeRect(pos(p),y,p.w,5)}E.Debug.circle(g,s.x,H-46-(s.y-s.camera)-15,15);g.restore()}},{fields:['x','y','camera','vy']});
}
window.PepeJump=factory;
})();
