(() => {
'use strict';
const T=Math.PI*2,DT=1/60,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),len=(x,y)=>Math.hypot(x,y);
const weapons=['spores','spark','roots','aura'],passives=['magnet','speed','haste','leech'];
const pair={spores:'magnet',spark:'haste',roots:'speed',aura:'leech'},evolved={spores:'storm',spark:'web',roots:'bloom',aura:'grove'};
const names={
ru:{spores:'Орбитальные споры',spark:'Цепная искра',roots:'Конус корней',aura:'Моховая аура',magnet:'Магнит',speed:'Скорость',haste:'Ускорение атак',leech:'Регенерация',storm:'Буря спор',web:'Электрическая сеть',bloom:'Лесной разлом',grove:'Древний мох'},
en:{spores:'Orbit spores',spark:'Chain spark',roots:'Root cone',aura:'Moss aura',magnet:'Magnet',speed:'Speed',haste:'Attack haste',leech:'Regeneration',storm:'Spore storm',web:'Electric web',bloom:'Forest rift',grove:'Ancient moss'}};
const desc={
ru:{spores:'Споры вращаются вокруг героя и задевают врагов.',spark:'Искра перескакивает между ближайшими целями.',roots:'Удар конусом по направлению движения.',aura:'Наносит урон рядом и замедляет врагов.',magnet:'Увеличивает радиус сбора опыта.',speed:'Увеличивает скорость движения.',haste:'Ускоряет атаки и расширяет их область.',leech:'Восстанавливает здоровье при убийстве.'},
en:{spores:'Orbiting spores strike nearby enemies.',spark:'Chains between nearby targets.',roots:'Strikes in a cone toward movement.',aura:'Damages and slows nearby enemies.',magnet:'Increases XP pickup radius.',speed:'Increases movement speed.',haste:'Improves attack rate and area.',leech:'Restores health on kills.'}};
function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,Math.max(.01,r),0,T);g.fillStyle=c;g.fill()}
function stroke(g,x,y,r,a,b,c,w=2){g.beginPath();g.arc(x,y,Math.max(.01,r),a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function poly(g,pts,c){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function line(g,x,y,X,Y,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function gem(g,x,y,r,c){poly(g,[[x,y-r],[x+r*.65,y],[x,y+r],[x-r*.65,y]],c);line(g,x,y-r,x-r*.35,y,'#ffffff66',1)}
function hash(x,y){let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function factory({beep,meta}){
 let s,keys=new Set(),stick=[0,0],acc=0;
 const random=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
 const power=k=>s.build[k]||0;
 function reset(){keys.clear();stick=[0,0];acc=0;let u=meta.get().up;
 s={x:0,y:0,cx:0,cy:0,fxDir:1,fyDir:0,hp:100+u.hp*10,maxHp:100+u.hp*10,time:0,wave:1,score:0,hits:0,kills:0,level:1,xp:0,need:12,dash:0,dashTime:0,inv:0,dx:1,dy:0,spawn:.5,eliteAt:60,bossSpawn:false,enemies:[],gems:[],chests:[],hazards:[],fx:[],build:{spores:1},evo:{},cool:{spark:0,roots:0,aura:0},lastHit:new Map(),choice:null,pending:0,rerolls:u.reroll,damage:0,end:'',shake:0,serial:0,id:0};
 }
 function key(c,on){if(on)keys.add(c);else keys.delete(c)}
 function clear(){keys.clear();stick=[0,0]}
 function joystick(x,y){let n=Math.max(1,len(x,y));stick=[x/n,y/n]}
 function direction(){let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick[0],y=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+stick[1],n=Math.max(1,len(x,y));return [x/n,y/n]}
 function fx(kind,x,y,col,life=.35,extra={}){if(s.fx.length<400)s.fx.push({kind,x,y,col,life,max:life,...extra})}
 function dust(x,y,col,n=8){for(let i=0;i<n;i++){let a=random(0,T),v=random(30,105);fx('dust',x,y,col,random(.2,.55),{vx:Math.cos(a)*v,vy:Math.sin(a)*v})}}
 function input(){if(s.end||s.choice||s.dash>0)return;let [x,y]=direction();if(len(x,y)<.1){x=s.fxDir;y=s.fyDir}let n=len(x,y)||1;s.dx=x/n;s.dy=y/n;s.dash=2.1;s.dashTime=.19;s.inv=Math.max(s.inv,.28);dust(s.x,s.y,'#b3c79b',15);beep(480)}
 function spawn(kind){if(s.enemies.length>=190&&!['elite','boss'].includes(kind))return;
 let a=random(0,T),r=Math.min(450/Math.max(.01,Math.abs(Math.cos(a))),290/Math.max(.01,Math.abs(Math.sin(a))))+random(0,75),base={swarm:[27,39,13],runner:[19,72,11],tank:[125,25,22],elite:[720,35,29],boss:[3600,27,39]}[kind],scale=1+s.time/210;
 s.enemies.push({id:++s.id,kind,x:s.x+Math.cos(a)*r,y:s.y+Math.sin(a)*r,hp:base[0]*scale,max:base[0]*scale,speed:base[1],r:base[2],flash:0,slow:0,wind:0,attack:random(1.5,3.5),dx:0,dy:0,phase:0});
 }
 function hurt(e,n){if(e.hp<=0)return;let crit=Math.random()<.08,v=n*(1+meta.get().up.damage*.1)*(crit?1.7:1);e.hp-=v;e.flash=.11;s.damage+=v;
 fx('number',e.x+random(-8,8),e.y-14,crit?'#e4c27c':'#d6e1d6',.6,{n:Math.round(v),crit});
 if(Math.random()<.35)dust(e.x,e.y,'#b7cba8',3);
 }
 function targets(r){return s.enemies.filter(e=>e.hp>0&&len(e.x-s.x,e.y-s.y)<r+e.r).sort((a,b)=>(a.x-s.x)**2+(a.y-s.y)**2-(b.x-s.x)**2-(b.y-s.y)**2)}
 function attacks(dt){
 let p=power('spores');if(p){let count=1+p+(s.evo.spores?3:0),r=47+p*5;for(let e of s.enemies){if(e.hp<=0)continue;for(let i=0;i<count;i++){let a=s.time*(2+p*.22)+i*T/count,x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r;
 if(len(e.x-x,e.y-y)<e.r+8&&s.time-(s.lastHit.get(e.id)??-10)>.38){hurt(e,8+p*4+(s.evo.spores?15:0));s.lastHit.set(e.id,s.time);break}}}}
 for(let k of ['spark','roots','aura']){let p=power(k);if(!p)continue;s.cool[k]-=dt;if(s.cool[k]>0)continue;
 let area=1+power('haste')*.045,range=(55+p*15+(s.evo[k]?40:0))*area;
 if(k==='spark'){let list=targets(230+p*12+(s.evo[k]?55:0)),used=new Set(),x=s.x,y=s.y;
 for(let i=0;i<2+p+(s.evo[k]?3:0);i++){let e=list.filter(z=>!used.has(z.id)&&len(z.x-x,z.y-y)<(i?115*area:260)).sort((a,b)=>len(a.x-x,a.y-y)-len(b.x-x,b.y-y))[0];if(!e)break;used.add(e.id);hurt(e,12+p*5+(s.evo[k]?12:0));fx('beam',x,y,'#bad2dd',.2,{tx:e.x,ty:e.y});x=e.x;y=e.y}}
 if(k==='roots'){for(let e of targets(range+40)){let dx=e.x-s.x,dy=e.y-s.y,d=len(dx,dy)||1;if((dx*s.fxDir+dy*s.fyDir)/d>.38){hurt(e,12+p*5+(s.evo[k]?15:0));e.x+=dx/d*8;e.y+=dy/d*8}}
 fx('cone',s.x,s.y,'#b5a47a',.23,{ang:Math.atan2(s.fyDir,s.fxDir),range:range+40})}
 if(k==='aura'){for(let e of targets(range)){hurt(e,5+p*3+(s.evo[k]?9:0));e.slow=.85}fx('ring',s.x,s.y,'#92b38a',.3,{r:range})}
 beep(k==='spark'?420:k==='roots'?300:260,.035);s.cool[k]=(k==='spark'?1.15:k==='roots'?1:.75)/(1+power('haste')*.12);
 }
 }
 function offers(){let pool=[...weapons,...passives].filter(k=>power(k)<5),out=[];while(pool.length&&out.length<3){let k=pick(pool);out.push(k);pool=pool.filter(x=>x!==k)}return out}
 function apply(k){if([...weapons,...passives].includes(k))s.build[k]=Math.min(5,power(k)+1)}
 function level(){if(s.pending&&!s.choice){let a=offers();if(!a.length){s.pending=0;return}s.pending--;s.choice={type:'level',items:a,id:++s.serial}}}
 function choose(k){if(!s.choice||s.choice.type!=='level'||!s.choice.items.includes(k))return;apply(k);s.choice=null;beep(640);level()}
 function reroll(){if(!s.choice||s.choice.type!=='level')return false;if(s.rerolls>0)s.rerolls--;else if(!meta.spend(5))return false;s.choice.items=offers();s.choice.id=++s.serial;return true}
 function chest(){let items=[],k=weapons.find(w=>power(w)>=5&&power(pair[w])&&!s.evo[w]);if(k){s.evo[k]=true;items.push('evo:'+k)}
 let count=pick([1,3,5]);while(items.length<count){let a=offers();if(!a.length)break;let p=pick(a);apply(p);items.push(p)}s.choice={type:'chest',items:items.length?items:['reward'],id:++s.serial};beep(770)}
 function claimChest(){if(s.choice?.type!=='chest')return;s.choice=null;level()}
 function enemyMove(dt){
 let cells=new Map(),cell=60;
 for(let e of s.enemies){let k=Math.floor(e.x/cell)+','+Math.floor(e.y/cell);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(e)}
 for(let i=s.enemies.length-1;i>=0;i--){let e=s.enemies[i];e.flash=Math.max(0,e.flash-dt);e.slow=Math.max(0,e.slow-dt);
 if(e.hp<=0){s.kills++;s.score+=e.kind==='boss'?2000:e.kind==='elite'?250:10;
 if(s.gems.length<400)s.gems.push({x:e.x,y:e.y,v:e.kind==='tank'?5:2,t:e.kind==='tank'?2:1});else s.gems[0].v+=2;
 if(e.kind==='elite'||e.kind==='boss'){s.shake=.24;dust(e.x,e.y,'#cbb181',24)}
 if(e.kind==='elite')s.chests.push({x:e.x,y:e.y});if(e.kind==='boss')s.end='won';
 if(power('leech'))s.hp=Math.min(s.maxHp,s.hp+power('leech')*.45);
 s.lastHit.delete(e.id);s.enemies.splice(i,1);continue}
 let dx=s.x-e.x,dy=s.y-e.y,d=len(dx,dy)||1,nx=dx/d,ny=dy/d,v=e.speed*(1+s.time/420)*(e.slow>0?.55:1);
 if(e.kind==='runner'){e.attack-=dt;if(e.attack<=0&&d<190){e.wind=.48;e.attack=3.1;e.dx=nx;e.dy=ny}if(e.wind>0){e.wind-=dt;v=0;if(e.wind<.17){nx=e.dx;ny=e.dy;v=210}}}
 if(e.kind==='tank'||e.kind==='elite'||e.kind==='boss'){
 e.attack-=dt;e.wind=e.attack<1.05?Math.max(0,e.attack):0;
 if(e.attack<=0){let radius=e.kind==='boss'?150:e.kind==='elite'?94:57;
 s.hazards.push({x:e.x,y:e.y,r:radius,life:.55,max:.55,kind:'burst',hit:false});
 if(e.kind==='boss'&&e.hp<e.max*.65){for(let j=0;j<8;j++){let a=j*T/8+s.time;s.hazards.push({x:e.x,y:e.y,vx:Math.cos(a)*95,vy:Math.sin(a)*95,r:8,life:3,max:3,kind:'mote',hit:false})}}
 e.attack=e.kind==='boss'?(e.hp<e.max*.3?2.4:4):e.kind==='elite'?3.5:4.5;e.wind=0}
 }
 let sx=0,sy=0,gx=Math.floor(e.x/cell),gy=Math.floor(e.y/cell);
 for(let yy=gy-1;yy<=gy+1;yy++)for(let xx=gx-1;xx<=gx+1;xx++)for(let o of cells.get(xx+','+yy)||[]){if(o===e)continue;let ax=e.x-o.x,ay=e.y-o.y,ad=len(ax,ay)||.01,min=(e.r+o.r)*.8;if(ad<min){sx+=ax/ad*(min-ad)*2;sy+=ay/ad*(min-ad)*2}}
 e.x+=(nx*v+sx)*dt;e.y+=(ny*v+sy)*dt;
 if(d<e.r+13&&s.inv<=0){s.hp-=e.kind==='tank'||e.kind==='boss'?14:8;s.inv=.8;s.shake=.18;beep(190)}
 }
 }
 function tick(dt){
 s.time+=dt;s.wave=Math.min(4,1+Math.floor(s.time/60));s.dash=Math.max(0,s.dash-dt);s.inv=Math.max(0,s.inv-dt);s.dashTime=Math.max(0,s.dashTime-dt);s.shake=Math.max(0,s.shake-dt);
 let [dx,dy]=direction(),n=len(dx,dy);if(n>.1){s.fxDir=dx/n;s.fyDir=dy/n}
 let v=135*(1+meta.get().up.speed*.1+power('speed')*.07);if(s.dashTime>0){dx=s.dx;dy=s.dy;v=480;if(Math.random()<.35)dust(s.x,s.y,'#91ae94',2)}
 s.x+=dx*v*dt;s.y+=dy*v*dt;s.cx+=(s.x-s.cx)*Math.min(1,dt*9);s.cy+=(s.y-s.cy)*Math.min(1,dt*9);
 s.spawn-=dt;if(s.spawn<=0){let count=1+Math.floor(s.time/38);for(let i=0;i<count;i++)spawn(pick(s.time>90?['swarm','swarm','runner','tank']:s.time>30?['swarm','swarm','runner']:['swarm']));s.spawn=Math.max(.38,1.08-s.time/250)}
 if(s.time>=s.eliteAt&&s.eliteAt<180){spawn('elite');s.eliteAt+=60}
 if(s.time>=180&&!s.bossSpawn){spawn('boss');s.bossSpawn=true}
 attacks(dt);enemyMove(dt);
 for(let i=s.hazards.length-1;i>=0;i--){let h=s.hazards[i];h.life-=dt;if(h.kind==='mote'){h.x+=h.vx*dt;h.y+=h.vy*dt}if(!h.hit&&(h.kind==='mote'||h.life<.17)&&len(s.x-h.x,s.y-h.y)<h.r+12){h.hit=true;if(s.inv<=0){s.hp-=12;s.inv=.8;s.shake=.2;beep(190)}}if(h.life<=0)s.hazards.splice(i,1)}
 let magnet=35+power('magnet')*22+meta.get().up.magnet*20;
 for(let i=s.gems.length-1;i>=0;i--){let p=s.gems[i],x=s.x-p.x,y=s.y-p.y,d=len(x,y)||1;if(d<magnet){let step=Math.min(d,260*dt);p.x+=x/d*step;p.y+=y/d*step}if(d<18){s.xp+=p.v;s.hits++;s.gems.splice(i,1);beep(430+s.hits%12*22,.035)}}
 for(let i=s.chests.length-1;i>=0;i--)if(len(s.chests[i].x-s.x,s.chests[i].y-s.y)<27&&!s.choice){s.chests.splice(i,1);chest();break}
 while(s.xp>=s.need){s.xp-=s.need;s.level++;s.pending++;s.need=12+s.level*5}level();
 for(let i=s.fx.length-1;i>=0;i--){let f=s.fx[i];f.life-=dt;if(f.life<=0){s.fx.splice(i,1);continue}if(f.kind==='dust'||f.kind==='number'){f.x+=(f.vx||0)*dt;f.y+=(f.vy||-30)*dt}}
 if(s.hp<=0){s.hp=0;s.end='lost'}
 }
 function update(dt){if(s.end||s.choice){acc=0;return}acc=Math.min(.1,acc+dt);while(acc>=DT&&!s.end&&!s.choice){tick(DT);acc-=DT}}
 function build(){return Object.entries(s.build).map(([k,v])=>(s.evo[k]?evolved[k]:k)+':'+v)}
 function terrain(g,cx,cy){
 let x0=Math.floor((cx-430)/64),y0=Math.floor((cy-270)/64);
 g.fillStyle='#263b30';g.fillRect(0,0,800,480);
 for(let y=y0;y<y0+10;y++)for(let x=x0;x<x0+15;x++){let h=hash(x,y),X=x*64,Y=y*64;g.fillStyle=h>.6?'#304538':h>.3?'#2c4035':'#293c32';g.fillRect(X,Y,64,64);
 if(h>.78){poly(g,[[X+16,Y+39],[X+22,Y+26],[X+37,Y+25],[X+45,Y+38],[X+32,Y+43]],'#4c5947');line(g,X+23,Y+28,X+35,Y+27,'#6a7357',2)}
 else{line(g,X+10+h*22,Y+18,X+16+h*22,Y+15,'#52664c',2);line(g,X+14+h*22,Y+19,X+20+h*22,Y+14,'#52664c',2);if(h<.22){circle(g,X+44,Y+43,3,'#a69c6c');circle(g,X+49,Y+40,2,'#8e9b6e')}}
 }
 }
 function creature(g,e,t){let r=e.r,flash=e.flash>0,base=flash?'#e7eadc':e.kind==='boss'?'#8b7868':e.kind==='elite'?'#9b896e':e.kind==='tank'?'#68715f':e.kind==='runner'?'#82986e':'#68816c';
 g.save();g.translate(e.x,e.y);let a=t*2+e.id;circle(g,0,5,r,'#1d2c24');
 if(e.kind==='tank'||e.kind==='boss'||e.kind==='elite'){let pts=[];for(let i=0;i<10;i++){let q=i*T/10,rr=r*(i%2?1:1.18);pts.push([Math.cos(q)*rr,Math.sin(q)*rr])}poly(g,pts,base);circle(g,0,0,r*.72,'#54614f');poly(g,[[-r*.5,-r*.3],[0,-r*.68],[r*.5,-r*.3],[r*.35,r*.15],[0,r*.4],[-r*.4,r*.1]],flash?'#e7eadc':'#899176')}
 else{g.rotate(Math.sin(a)*.08);poly(g,[[-r,0],[-r*.55,-r*.8],[r*.35,-r],[r,-r*.15],[r*.8,r*.65],[-r*.45,r*.8]],base);line(g,-r*.4,-r*.65,r*.3,-r*.76,'#9aaa89',2)}
 circle(g,-r*.32,-r*.15,Math.max(2,r*.15),'#d9c28b');circle(g,r*.32,-r*.15,Math.max(2,r*.15),'#d9c28b');g.restore();
 if(e.wind>0){stroke(g,e.x,e.y,r+7,0,T,'#c49d73',2);stroke(g,e.x,e.y,r+10,-Math.PI/2,-Math.PI/2+T*clamp(1-e.wind/1.05,0,1),'#d4b47c',3)}
 if(['elite','boss','tank'].includes(e.kind)){g.fillStyle='#25322b';g.fillRect(e.x-r,e.y-r-12,2*r,5);g.fillStyle='#b59a76';g.fillRect(e.x-r,e.y-r-12,2*r*Math.max(0,e.hp/e.max),5)}
 }
 function player(g,t){let x=s.x,y=s.y;circle(g,x,y+5,19,'#1a2b21');if(s.inv>0&&Math.floor(t*18)%2)return;
 poly(g,[[x-17,y+8],[x-14,y-10],[x-5,y-17],[x+9,y-15],[x+18,y-4],[x+15,y+12],[x-7,y+16]],'#a1b67d');
 circle(g,x-7,y-12,6,'#b9c99a');circle(g,x+7,y-12,6,'#b9c99a');circle(g,x-7,y-13,2.5,'#293c2d');circle(g,x+7,y-13,2.5,'#293c2d');
 line(g,x+s.fxDir*16,y+s.fyDir*16,x+s.fxDir*23,y+s.fyDir*23,'#d5c995',2)}
 function draw(g,t,dt,preview=false){
 if(preview){terrain(g,t*18,0);for(let i=0;i<12;i++){let a=i*T/12+t*.15;creature(g,{x:400+Math.cos(a)*220,y:240+Math.sin(a)*145,r:13,kind:i%4?'swarm':'runner',id:i,flash:0,wind:0},t)}circle(g,400,240,17,'#a1b67d');for(let i=0;i<4;i++){let a=t*2+i*T/4;gem(g,400+Math.cos(a)*62,240+Math.sin(a)*62,9,'#b6cba0')}return}
 g.save();let shake=s.shake*13;g.translate(400-s.cx+Math.sin(t*80)*shake,240-s.cy+Math.cos(t*73)*shake);terrain(g,s.cx,s.cy);
 for(let h of s.hazards){if(h.kind==='burst'){let f=1-h.life/h.max;circle(g,h.x,h.y,h.r*(.85+.15*f),'#b98c7233');stroke(g,h.x,h.y,h.r,0,T,'#c7a27e',3)}else{circle(g,h.x,h.y,12,'#bd906e55');gem(g,h.x,h.y,8,'#d8ae83')}}
 for(let p of s.gems){gem(g,p.x,p.y,5+p.v,p.t===2?'#d2af72':'#87b4bf')}
 for(let p of s.chests){g.fillStyle='#897455';g.fillRect(p.x-12,p.y-9,24,18);g.fillStyle='#c6b08a';g.fillRect(p.x-3,p.y-4,6,9)}
 for(let e of s.enemies)creature(g,e,t);
 if(power('aura')){stroke(g,s.x,s.y,55+power('aura')*15,0,T,'#91ad8755',3)}
 player(g,t);
 if(power('spores')){let n=1+power('spores')+(s.evo.spores?3:0),r=47+power('spores')*5;for(let i=0;i<n;i++){let a=s.time*(2+power('spores')*.22)+i*T/n,x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r;circle(g,x,y,12,'#a4be8a33');gem(g,x,y,8,'#a4be8a')}}
 for(let f of s.fx){g.globalAlpha=Math.min(1,f.life/f.max*1.8);
 if(f.kind==='beam'){line(g,f.x,f.y,(f.x+f.tx)/2+5,(f.y+f.ty)/2-5,f.col,3);line(g,(f.x+f.tx)/2+5,(f.y+f.ty)/2-5,f.tx,f.ty,f.col,3)}
 else if(f.kind==='cone'){g.beginPath();g.moveTo(f.x,f.y);g.arc(f.x,f.y,f.range,f.ang-.95,f.ang+.95);g.closePath();g.fillStyle='#a89e7355';g.fill()}
 else if(f.kind==='ring')stroke(g,f.x,f.y,f.r*(1-f.life/f.max*.2),0,T,f.col,3);
 else if(f.kind==='number'){g.font=(f.crit?'bold 19':'600 13')+'px Arial';g.fillStyle=f.col;g.fillText(String(f.n),f.x,f.y)}
 else circle(g,f.x,f.y,3,f.col)}
 g.globalAlpha=1;g.restore();
 g.fillStyle='#17241edc';g.fillRect(12,12,214,48);g.fillStyle='#8fae86';g.fillRect(20,21,198*clamp(s.hp/s.maxHp,0,1),7);g.fillStyle='#7799ae';g.fillRect(20,38,198*s.xp/s.need,6);
 g.fillStyle='#dce5d6';g.font='600 13px Arial';g.fillText('HP '+Math.ceil(s.hp)+' · LV '+s.level,20,55);g.fillText(Math.floor(s.time/60)+':'+String(Math.floor(s.time%60)).padStart(2,'0')+' · DASH '+(s.dash?s.dash.toFixed(1):'OK'),640,28);
 if(s.bossSpawn){let boss=s.enemies.find(e=>e.kind==='boss');if(boss){g.fillStyle='#17241e';g.fillRect(265,12,270,9);g.fillStyle='#b28c75';g.fillRect(265,12,270*clamp(boss.hp/boss.max,0,1),9)}}
 }
 function resetDummy(){}
 return {reset,update,draw,input,tap:()=>{},get:()=>s,key,clear,joystick,choose,reroll,claimChest,build,label:(k,l)=>names[l]?.[k]||k,describe:(k,l)=>desc[l]?.[k]||'',evolutionLabel:(k,l)=>names[l]?.[evolved[k]]||k};
}
window.MossSurvivors=factory;
})();