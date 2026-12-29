(() => {
'use strict';
const W=800,H=480,T=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const reeds=[[170,110,39],[300,225,43],[505,100,37],[615,290,46],[420,380,36],[110,345,37],[700,100,34]];
function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,Math.max(.1,r),0,T);g.fillStyle=c;g.fill()}
function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function poly(g,p,c){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function ring(g,x,y,r,c,w=1){g.beginPath();g.arc(x,y,r,0,T);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function label(g,s,x,y,c='#c6d1bd',n=13){g.fillStyle=c;g.font='600 '+n+'px Segoe UI,Arial';g.fillText(s,x,y)}
window.PepePond=({beep,meta})=>{
 const E=window.PepeEngine;
 let s,keys=new Set(),aim=null;
 let director;
 function reset(){s={x:95,y:240,angle:0,score:0,deliveries:0,hits:0,hp:3,time:0,carry:false,fly:null,home:{x:720,y:240},rocks:[],pads:[],fx:[],dash:0,dashTime:0,inv:0,chain:0,chainTime:0,end:'',seed:1491,boat:false,dock:{x:65,y:410},storm:0,pike:null,heron:null,notice:'board',noticeTime:5};director=E.ArcadeDirector.create();keys.clear();aim=null;populate()};
 function rand(){s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296}
 function populate(){s.rocks=reeds.map(([x,y,r])=>({x,y,r}));s.pads=[];for(let i=0;i<2;i++)addPad();place()}
 function addPad(){let spots=[[235,65],[390,260],[520,365],[680,400],[75,220],[410,75]],p=spots[s.pads.length];if(!p||D({x:p[0],y:p[1]},s)<65)return;s.pads.push({x:p[0],y:p[1],phase:rand()*T,r:19+rand()*7})}
 function place(){for(let i=0;i<100;i++){let p={x:45+rand()*710,y:40+rand()*400,rare:rand()<.2};if(!blocked(p.x,p.y)&&s.rocks.every(r=>D(p,r)>r.r+24)&&D(p,s.home)>60&&D(p,s)>55){s.fly=p;return}}s.fly=null}
 function key(k,on){if(on){keys.add(k);aim=null}else keys.delete(k)}
 function clear(){keys.clear();aim=null}
 function tap(x,y){aim={x:cl(x,18,782),y:cl(y,18,462)}}
 function input(){if(s.end||s.dash>0)return;s.dash=s.boat?1.5:2.5;s.dashTime=.22;s.inv=Math.max(s.inv,.25);beep(490);burst(s.x,s.y,'#b2c7a0',12)}
 function burst(x,y,col,n){E.Particles.radial(s.fx,x,y,col,n)}
 function padPos(p){let speed=1+Math.min(1.5,s.time/180);return {x:p.x+Math.sin(s.time*.75*speed+p.phase)*20,y:p.y+Math.cos(s.time*.6*speed+p.phase)*12,r:p.r}}
 function blocked(x,y){return s.rocks.some(r=>Math.hypot(x-r.x,y-r.y)<r.r+11)||s.pads.some(p=>{let q=padPos(p);return Math.hypot(x-q.x,y-q.y)<q.r+9})}
 function tick(dt){s.time+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);s.storm=Math.max(0,s.storm-dt);
 E.ArcadeDirector.step(director,s.time,(n)=>{
  s.storm=12;s.pike={x:780,y:80,age:0};s.notice='surge';s.noticeTime=5;
 },()=>{s.heron={x:400,y:50,age:0,hp:3,mark:0};s.notice='heron';s.noticeTime=6});
 if(!s.boat&&D(s,s.dock)<30){s.boat=true;s.notice='dock';s.noticeTime=5;beep(630)}
 if(s.pike){const p=s.pike;p.age+=dt;p.x=400+370*Math.cos(p.age*1.3);p.y=240+155*Math.sin(p.age*1.7);
  if(p.age>14)s.pike=null;else if(D(s,p)<25&&s.inv<=0){s.hp--;s.inv=1.5;s.chain=0;beep(180);burst(s.x,s.y,'#c69c69',14)}}
 if(s.heron){const h=s.heron;h.age+=dt;h.x=400+Math.sin(h.age*.8)*300;h.y=55+Math.sin(h.age*1.4)*18;h.mark=h.age%3;
  if(h.mark>2&&Math.abs(s.x-h.x)<18&&s.inv<=0){s.hp--;s.inv=1.5;s.chain=0;beep(180)}}
 if(s.pads.length<Math.min(6,2+Math.floor(s.time/40)))addPad();if(!s.fly&&!s.carry)place();s.dash=Math.max(0,s.dash-dt);s.dashTime=Math.max(0,s.dashTime-dt);s.inv=Math.max(0,s.inv-dt);s.chainTime=Math.max(0,s.chainTime-dt);if(!s.chainTime)s.chain=0;
 let dx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0),dy=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
 if(!dx&&!dy&&aim){dx=aim.x-s.x;dy=aim.y-s.y;if(Math.hypot(dx,dy)<8){aim=null;dx=dy=0}}
 let n=Math.hypot(dx,dy);if(n){dx/=n;dy/=n;s.angle=Math.atan2(dy,dx)}
 if(s.dashTime){dx=Math.cos(s.angle);dy=Math.sin(s.angle)}
 let speed=(s.dashTime?430:s.boat?205:145),flow=Math.sin(s.time*.7+s.y*.018)*(28+Math.min(55,s.time*.22)+(s.storm?65:0));
 let X=cl(s.x+(dx*speed+flow)*dt,18,782),Y=cl(s.y+dy*speed*dt,18,462);
 let contact=blocked(X,s.y)||blocked(s.x,Y);if(!blocked(X,s.y))s.x=X;if(!blocked(s.x,Y))s.y=Y;
 if((contact||blocked(s.x,s.y))&&s.inv<=0){s.hp--;s.inv=1.2;s.chain=0;beep(190);burst(s.x,s.y,'#b89170',10)}
 if(s.dashTime||n&&Math.random()<.07)burst(s.x,s.y,'#789c8e',2);
 if(!s.carry&&s.fly&&D(s,s.fly)<22){s.carry=true;s.rare=s.fly.rare;s.fly=null;beep(620);burst(s.x,s.y,'#dcc489',10)}
 if(s.carry&&D(s,s.home)<34){s.chain++;s.chainTime=8;s.deliveries++;s.hits++;let gain=(100+(s.rare?100:0))*Math.min(4,s.chain);s.score+=gain;s.carry=false;beep(730);burst(s.home.x,s.home.y,'#d7bd87',20);s.notice='delivered';s.noticeTime=2;
 if(s.heron&&--s.heron.hp<=0){s.heron=null;s.score+=300;s.notice='away';s.noticeTime=4;beep(760)}
 place()}
 if(s.hp<=0)s.end='lost';
 E.Particles.update(s.fx,dt,0);
 }
 
 function lily(g,x,y,r,a){g.save();g.translate(x,y);g.rotate(a);circle(g,0,4,r,'#142b29');let pts=[[0,0],[r*.94,-r*.24]];for(let i=1;i<=28;i++){let q=i*T/29;pts.push([Math.cos(q)*r,Math.sin(q)*r])}poly(g,pts,'#657b57');for(let i=1;i<7;i++){let q=i*T/8;line(g,0,0,Math.cos(q)*r*.82,Math.sin(q)*r*.82,'#89957688')}g.restore()}
 function flower(g,x,y){lily(g,x,y,36,0);for(let i=0;i<8;i++){let a=i*T/8;g.save();g.translate(x+Math.cos(a)*12,y+Math.sin(a)*12);g.rotate(a);g.fillStyle='#be9290';g.beginPath();g.ellipse(0,0,13,6,0,0,T);g.fill();g.restore()}circle(g,x,y,7,'#dfbd80')}
 function frog(g,x,y,a,t,carry){E.Sprite.draw(g,x,y,1,1,()=>{g.rotate(a);circle(g,0,4,19,'#162c26aa');poly(g,[[-17,-12],[-5,-19],[13,-15],[20,0],[13,15],[-6,17],[-18,9]],'#829b68');poly(g,[[-13,-9],[-3,-14],[10,-9],[14,0],[4,10],[-12,8]],'#a4b582');circle(g,13,-10,6,'#b5c494');circle(g,14,9,6,'#b5c494');circle(g,16,-10,2.5,'#20362b');circle(g,17,9,2.5,'#20362b');line(g,-14,-10,-21-Math.sin(t*8)*2,-15,'#77935f',4);line(g,-14,10,-21-Math.sin(t*8)*2,15,'#77935f',4);if(carry)circle(g,-4,0,5,'#e2c58a');window.PepeOutfit.paint(g,0,-17,.7);})}
 function draw(g,t,dt,preview=false){let m=s,tt=preview?t:m.time;
 E.Art.layer(g,'pond-water',g=>{const tt=0; let bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#253e3b');bg.addColorStop(1,'#182f30');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<100;i++){let x=(i*137.51)%W,y=(i*73.37)%H,off=Math.sin(i)*4;line(g,x+off,y,x+off+9+i%4*3,y,'#54746655',1)}
});
 for(let k=0;k<3;k++){let y=100+k*145;g.beginPath();for(let x=0;x<=W;x+=16){let Y=y+Math.sin(x/95+tt*.5+k)*15;x?g.lineTo(x,Y):g.moveTo(x,Y)}g.strokeStyle='#7798883a';g.lineWidth=2;g.stroke()}
 for(let band=0;band<3;band++){let y=100+band*145,sign=Math.sin(tt*.7+y*.018)>0?1:-1;for(let k=0;k<5;k++){let x=((k*175+tt*18*sign)%900+900)%900-50;line(g,x,y,x+sign*21,y,'#a2b8a044',1.5);line(g,x+sign*21,y,x+sign*16,y-4,'#a2b8a044',1.5);line(g,x+sign*21,y,x+sign*16,y+4,'#a2b8a044',1.5)}}
 E.Art.layer(g,'pond-reeds',g=>{const tt=0; for(let r of m.rocks){circle(g,r.x,r.y+5,r.r,'#263a30');poly(g,[[r.x-r.r,r.y+8],[r.x-r.r*.7,r.y-r.r*.45],[r.x+r.r*.2,r.y-r.r*.7],[r.x+r.r,r.y],[r.x+r.r*.7,r.y+r.r*.7],[r.x-r.r*.7,r.y+r.r*.7]],'#546251');
 line(g,r.x-r.r*.65,r.y-r.r*.18,r.x+r.r*.15,r.y-r.r*.5,'#7d866d',2);line(g,r.x-r.r*.45,r.y+r.r*.32,r.x+r.r*.55,r.y+r.r*.1,'#3f5140',2);
 for(let j=-3;j<=3;j++){let x=r.x+j*r.r/4,y=r.y+7;line(g,x,y,x+Math.sin(tt*1.4+j)*4,y-r.r*.8-j%2*8,'#889474',3);circle(g,x+Math.sin(tt*1.4+j)*4,y-r.r*.8-j%2*8,3,'#ab9870')}}
});
 for(let p of m.pads){let q=preview?{x:p.x+Math.sin(tt*.75+p.phase)*20,y:p.y,r:p.r}:padPos(p);lily(g,q.x,q.y,q.r,tt*.05+p.phase)}
 flower(g,m.home.x,m.home.y);
 if(m.fly){let x=m.fly.x,y=m.fly.y+Math.sin(tt*3)*3,gl=g.createRadialGradient(x,y,1,x,y,24);gl.addColorStop(0,'#e7cd8aaa');gl.addColorStop(1,'#e7cd8a00');circle(g,x,y,24,gl);circle(g,x,y,m.fly.rare?7:5,'#e7cc89');line(g,x-11,y-5,x-6,y,'#bbc7a7',2);line(g,x+11,y-5,x+6,y,'#bbc7a7',2)}
 if(!preview){
  if(!m.boat){g.save();g.translate(m.dock.x,m.dock.y);poly(g,[[-26,0],[24,0],[15,12],[-16,12]],'#a86b39');line(g,-18,0,17,0,'#e4b76d',3);label(g,'↗',-5,-6,'#e4b76d',16);g.restore()}
  if(m.pike){let p=m.pike;g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(155*1.7*Math.cos(p.age*1.7),-370*1.3*Math.sin(p.age*1.3)));
   poly(g,[[-25,-10],[-12,-4],[8,-10],[26,0],[8,10],[-12,4],[-25,10]],'#82924b');circle(g,17,-3,3,'#e6c98a');g.restore()}
  if(m.heron){let h=m.heron;if(h.mark>2){line(g,h.x,h.y+12,h.x,H,'#d96d4055',4)}
   g.save();g.translate(h.x,h.y);poly(g,[[-26,6],[-12,-8],[8,-5],[17,-24],[24,-25],[29,-17],[15,3],[3,13]],'#b5ad8d');
   poly(g,[[23,-24],[40,-20],[25,-16]],'#c79543');circle(g,22,-22,2,'#23251c');label(g,'◆ '+h.hp+'/3',-22,29,'#e4b76d');g.restore()}
  if(m.storm){for(let i=0;i<35;i++){let rx=(i*137+tt*210)%W,ry=(i*79+tt*260)%H;line(g,rx,ry,rx-5,ry+12,'#a6c5ce66',1.5)}}
 }
 let x=preview?380+Math.sin(tt*1.5)*80:m.x,y=preview?235+Math.cos(tt*1.5)*40:m.y;
 if(!preview&&m.boat){g.save();g.translate(x,y);g.rotate(m.angle);poly(g,[[-29,-18],[12,-19],[31,0],[12,19],[-29,18]],'#a86b39');line(g,-24,-13,13,-13,'#e4b76d',3);line(g,-24,13,13,13,'#e4b76d',3);g.restore()}
 ring(g,x,y,23+Math.sin(tt*4)*3,'#a6bf9b66',1.5);E.Art.frogTop(g,x,y,preview?tt*.5:m.angle,tt,m.carry);
 if(!preview){for(let p of m.fx){g.globalAlpha=cl(p.life*2,0,1);circle(g,p.x,p.y,2.5,p.color)}g.globalAlpha=1;
 g.fillStyle='#182a26dd';g.fillRect(10,10,205,40);label(g,'DELIVERED '+m.deliveries+'  ·  ×'+Math.max(1,m.chain),20,27);label(g,'♥ '+m.hp+'   '+Math.floor(m.time)+'s',20,43,'#c4ad89',12);
 label(g,'DASH '+(m.dash?m.dash.toFixed(1):'READY'),W-117,25,'#b9c9ae',12);if(m.noticeTime)E.Art.tag(g,m.notice);
 }}
 return E.Game({reset,tick,draw,input,key,clear,tap,get:()=>s,steer:tap,release:()=>{aim=null},debug:g=>{for(const r of s.rocks)E.Debug.circle(g,r.x,r.y,r.r+11);for(const p of s.pads){const q=padPos(p);E.Debug.circle(g,q.x,q.y,q.r+9)}if(s.fly)E.Debug.circle(g,s.fly.x,s.fly.y,22);E.Debug.circle(g,s.home.x,s.home.y,34)}},{fields:['x','y','angle'],angles:['angle']});
};
})();
