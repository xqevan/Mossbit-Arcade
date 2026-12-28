(() => {
'use strict';
const W=800,H=480,T=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const reeds=[[170,110,39],[300,225,43],[505,100,37],[615,290,46],[420,380,36],[110,345,37],[700,100,34]];
function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,Math.max(.1,r),0,T);g.fillStyle=c;g.fill()}
function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function poly(g,p,c){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function ring(g,x,y,r,c,w=1){g.beginPath();g.arc(x,y,r,0,T);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function label(g,s,x,y,c='#c6d1bd',n=13){g.fillStyle=c;g.font='600 '+n+'px Segoe UI,Arial';g.fillText(s,x,y)}
window.MossPond=({beep,meta})=>{
 let s,keys=new Set(),aim=null,acc=0;
 function reset(){s={x:95,y:240,angle:0,score:0,deliveries:0,hits:0,hp:3,time:0,carry:false,fly:null,home:{x:720,y:240},rocks:[],pads:[],fx:[],dash:0,dashTime:0,inv:0,chain:0,chainTime:0,end:'',seed:1491};keys.clear();aim=null;acc=0;populate()};
 function rand(){s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296}
 function populate(){s.rocks=reeds.map(([x,y,r])=>({x,y,r}));s.pads=[];for(let i=0;i<2;i++)addPad();place()}
 function addPad(){let spots=[[235,65],[390,260],[520,365],[680,400],[75,220],[410,75]],p=spots[s.pads.length];if(!p||D({x:p[0],y:p[1]},s)<65)return;s.pads.push({x:p[0],y:p[1],phase:rand()*T,r:19+rand()*7})}
 function place(){for(let i=0;i<100;i++){let p={x:45+rand()*710,y:40+rand()*400,rare:rand()<.2};if(!blocked(p.x,p.y)&&s.rocks.every(r=>D(p,r)>r.r+24)&&D(p,s.home)>60&&D(p,s)>55){s.fly=p;return}}s.fly=null}
 function key(k,on){if(on){keys.add(k);aim=null}else keys.delete(k)}
 function clear(){keys.clear();aim=null}
 function tap(x,y){aim={x:cl(x,18,782),y:cl(y,18,462)}}
 function input(){if(s.end||s.dash>0)return;s.dash=2.5;s.dashTime=.22;s.inv=Math.max(s.inv,.25);beep(490);burst(s.x,s.y,'#b2c7a0',12)}
 function burst(x,y,col,n){for(let i=0;i<n&&s.fx.length<160;i++){let a=i*T/n;s.fx.push({x,y,vx:Math.cos(a)*65,vy:Math.sin(a)*65,life:.5,col})}}
 function padPos(p){let speed=1+Math.min(1.5,s.time/180);return {x:p.x+Math.sin(s.time*.75*speed+p.phase)*20,y:p.y+Math.cos(s.time*.6*speed+p.phase)*12,r:p.r}}
 function blocked(x,y){return s.rocks.some(r=>Math.hypot(x-r.x,y-r.y)<r.r+11)||s.pads.some(p=>{let q=padPos(p);return Math.hypot(x-q.x,y-q.y)<q.r+9})}
 function tick(dt){s.time+=dt;if(s.pads.length<Math.min(6,2+Math.floor(s.time/40)))addPad();if(!s.fly&&!s.carry)place();s.dash=Math.max(0,s.dash-dt);s.dashTime=Math.max(0,s.dashTime-dt);s.inv=Math.max(0,s.inv-dt);s.chainTime=Math.max(0,s.chainTime-dt);if(!s.chainTime)s.chain=0;
 let dx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0),dy=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
 if(!dx&&!dy&&aim){dx=aim.x-s.x;dy=aim.y-s.y;if(Math.hypot(dx,dy)<8){aim=null;dx=dy=0}}
 let n=Math.hypot(dx,dy);if(n){dx/=n;dy/=n;s.angle=Math.atan2(dy,dx)}
 if(s.dashTime){dx=Math.cos(s.angle);dy=Math.sin(s.angle)}
 let speed=(s.dashTime?430:145),flow=Math.sin(s.time*.7+s.y*.018)*(28+Math.min(55,s.time*.22));
 let X=cl(s.x+(dx*speed+flow)*dt,18,782),Y=cl(s.y+dy*speed*dt,18,462);
 let contact=blocked(X,s.y)||blocked(s.x,Y);if(!blocked(X,s.y))s.x=X;if(!blocked(s.x,Y))s.y=Y;
 if((contact||blocked(s.x,s.y))&&s.inv<=0){s.hp--;s.inv=1.2;s.chain=0;beep(190);burst(s.x,s.y,'#b89170',10)}
 if(s.dashTime||n&&Math.random()<.07)burst(s.x,s.y,'#789c8e',2);
 if(!s.carry&&s.fly&&D(s,s.fly)<22){s.carry=true;s.rare=s.fly.rare;s.fly=null;beep(620);burst(s.x,s.y,'#dcc489',10)}
 if(s.carry&&D(s,s.home)<34){s.chain++;s.chainTime=8;s.deliveries++;s.hits++;let gain=(100+(s.rare?100:0))*Math.min(4,s.chain);s.score+=gain;s.carry=false;beep(730);burst(s.home.x,s.home.y,'#d7bd87',20);s.notice='delivered';
 place()}
 if(s.hp<=0)s.end='lost';
 for(let i=s.fx.length-1;i>=0;i--){let p=s.fx[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.life<=0)s.fx.splice(i,1)}
 }
 function update(dt){if(s.end)return;acc=Math.min(.1,acc+dt);while(acc>=1/60&&!s.end){tick(1/60);acc-=1/60}}
 function lily(g,x,y,r,a){g.save();g.translate(x,y);g.rotate(a);circle(g,0,4,r,'#142b29');let pts=[[0,0],[r*.94,-r*.24]];for(let i=1;i<=28;i++){let q=i*T/29;pts.push([Math.cos(q)*r,Math.sin(q)*r])}poly(g,pts,'#657b57');for(let i=1;i<7;i++){let q=i*T/8;line(g,0,0,Math.cos(q)*r*.82,Math.sin(q)*r*.82,'#89957688')}g.restore()}
 function flower(g,x,y){lily(g,x,y,36,0);for(let i=0;i<8;i++){let a=i*T/8;g.save();g.translate(x+Math.cos(a)*12,y+Math.sin(a)*12);g.rotate(a);g.fillStyle='#be9290';g.beginPath();g.ellipse(0,0,13,6,0,0,T);g.fill();g.restore()}circle(g,x,y,7,'#dfbd80')}
 function frog(g,x,y,a,t,carry){g.save();g.translate(x,y);g.rotate(a);circle(g,0,4,19,'#162c26aa');poly(g,[[-17,-12],[-5,-19],[13,-15],[20,0],[13,15],[-6,17],[-18,9]],'#829b68');poly(g,[[-13,-9],[-3,-14],[10,-9],[14,0],[4,10],[-12,8]],'#a4b582');circle(g,13,-10,6,'#b5c494');circle(g,14,9,6,'#b5c494');circle(g,16,-10,2.5,'#20362b');circle(g,17,9,2.5,'#20362b');line(g,-14,-10,-21-Math.sin(t*8)*2,-15,'#77935f',4);line(g,-14,10,-21-Math.sin(t*8)*2,15,'#77935f',4);if(carry)circle(g,-4,0,5,'#e2c58a');g.restore()}
 function draw(g,t,dt,preview=false){let m=s,tt=preview?t:m.time;
 let bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#253e3b');bg.addColorStop(1,'#182f30');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<100;i++){let x=(i*137.51)%W,y=(i*73.37)%H,off=Math.sin(tt*.8+i)*4;line(g,x+off,y,x+off+9+i%4*3,y,'#54746655',1)}
 for(let k=0;k<3;k++){let y=100+k*145;g.beginPath();for(let x=0;x<=W;x+=16){let Y=y+Math.sin(x/95+tt*.5+k)*15;x?g.lineTo(x,Y):g.moveTo(x,Y)}g.strokeStyle='#7798883a';g.lineWidth=2;g.stroke()}
 for(let band=0;band<3;band++){let y=100+band*145,sign=Math.sin(tt*.7+y*.018)>0?1:-1;for(let k=0;k<5;k++){let x=((k*175+tt*18*sign)%900+900)%900-50;line(g,x,y,x+sign*21,y,'#a2b8a044',1.5);line(g,x+sign*21,y,x+sign*16,y-4,'#a2b8a044',1.5);line(g,x+sign*21,y,x+sign*16,y+4,'#a2b8a044',1.5)}}
 for(let r of m.rocks){circle(g,r.x,r.y+5,r.r,'#263a30');poly(g,[[r.x-r.r,r.y+8],[r.x-r.r*.7,r.y-r.r*.45],[r.x+r.r*.2,r.y-r.r*.7],[r.x+r.r,r.y],[r.x+r.r*.7,r.y+r.r*.7],[r.x-r.r*.7,r.y+r.r*.7]],'#546251');
 line(g,r.x-r.r*.65,r.y-r.r*.18,r.x+r.r*.15,r.y-r.r*.5,'#7d866d',2);line(g,r.x-r.r*.45,r.y+r.r*.32,r.x+r.r*.55,r.y+r.r*.1,'#3f5140',2);
 for(let j=-3;j<=3;j++){let x=r.x+j*r.r/4,y=r.y+7;line(g,x,y,x+Math.sin(tt*1.4+j)*4,y-r.r*.8-j%2*8,'#889474',3);circle(g,x+Math.sin(tt*1.4+j)*4,y-r.r*.8-j%2*8,3,'#ab9870')}}
 for(let p of m.pads){let q=preview?{x:p.x+Math.sin(tt*.75+p.phase)*20,y:p.y,r:p.r}:padPos(p);lily(g,q.x,q.y,q.r,tt*.05+p.phase)}
 flower(g,m.home.x,m.home.y);
 if(m.fly){let x=m.fly.x,y=m.fly.y+Math.sin(tt*3)*3,gl=g.createRadialGradient(x,y,1,x,y,24);gl.addColorStop(0,'#e7cd8aaa');gl.addColorStop(1,'#e7cd8a00');circle(g,x,y,24,gl);circle(g,x,y,m.fly.rare?7:5,'#e7cc89');line(g,x-11,y-5,x-6,y,'#bbc7a7',2);line(g,x+11,y-5,x+6,y,'#bbc7a7',2)}
 let x=preview?380+Math.sin(tt*1.5)*80:m.x,y=preview?235+Math.cos(tt*1.5)*40:m.y;
 ring(g,x,y,23+Math.sin(tt*4)*3,'#a6bf9b66',1.5);frog(g,x,y,preview?tt*.5:m.angle,tt,m.carry);
 if(!preview){for(let p of m.fx){g.globalAlpha=cl(p.life*2,0,1);circle(g,p.x,p.y,2.5,p.col)}g.globalAlpha=1;
 g.fillStyle='#182a26dd';g.fillRect(10,10,205,40);label(g,'DELIVERED '+m.deliveries+'  ·  ×'+Math.max(1,m.chain),20,27);label(g,'♥ '+m.hp+'   '+Math.floor(m.time)+'s',20,43,'#c4ad89',12);
 label(g,'DASH '+(m.dash?m.dash.toFixed(1):'READY'),W-117,25,'#b9c9ae',12);
 }}
 return {reset,update,draw,input,key,clear,tap,get:()=>s,steer:tap,release:()=>{aim=null}};
};
})();
