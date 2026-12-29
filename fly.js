(() => {
 'use strict';
 const W=800,H=480,MX=400,MY=382,T=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const upgrades=[
  ['reach','Длинный язык','Long tongue','Дальность +65','Range +65'],
  ['speed','Быстрый язык','Quick tongue','Вылет быстрее на 20%','Extend 20% faster'],
  ['reload','Ритм','Rhythm','Перезарядка −18%','Cooldown −18%'],
  ['wide','Широкий захват','Wide catch','Ширина +5','Width +5'],
  ['gold','Золотая сеть','Gold net','Больше золотых мух','More gold flies'],
  ['chain','Цепь','Chain','Радиус цепи +25','Chain radius +25'],
  ['frenzy','Бешенство','Frenzy','Золотая муха даёт +3 с','Gold grants +3s'],
  ['score','Бонус','Bonus','Очки за муху +15%','Fly score +15%'],
  ['shield','Щит','Shield','Защита от одной осы','Block one wasp hit'],
  ['heart','Запас жизни','Extra life','Восстановить 1 жизнь','Restore 1 life'],
  ['web','Ловкость','Agility','Паутина замедляет меньше','Less web slowdown'],
  ['boss','Точность','Precision','Удар по боссу сильнее','Stronger boss hits'],
  ['magnet','Приманка','Lure','Мухи летят ближе','Flies move closer'],
  ['rival','Дуэль','Duel','Соперник даёт очки','Rival grants points'],
  ['crit','Влучність','Bullseye','Каждое пятое попадание ×2','Every fifth catch ×2']
 ];
 const names=['Луг','Сутінки','Болото','Очерет','Нічний сад'];
 const namesEn=['Meadow','Dusk','Marsh','Reeds','Night garden'];
 function dailySeed(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
 window.PepeFly=({beep})=>{
  const E=window.PepeEngine,clock=new E.FixedClock(),scenes=new E.Scenes(),juice=new E.Juice(),
   sparks=new E.Sparks(),inputBuffer=new E.BufferInput(),timeline=new E.Timeline(),world=new E.World();
  let s,dir,seed=1,mode='endless',noticeId=0;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function message(text){s.notice=text;s.noticeTime=4;const id=++noticeId;timeline.at(timeline.time+4,()=>{if(id===noticeId)s.notice=''})}
  function setMode(v){if(['endless','adventure','daily'].includes(v))mode=v}
  function spawn(type){
   const side=rand()<.5?1:-1;
   const b={type,x:side===1?22:778,y:45+rand()*255,vx:side*(38+rand()*35),phase:rand()*T,age:0};
   world.create({bug:b});s.bugs.push(b);return b
  }
  function remove(b){const i=s.bugs.indexOf(b);if(i>=0)s.bugs.splice(i,1);for(const [id,c] of world.entities)if(c.bug===b){world.remove(id);break}}
  function reset(){
   seed=mode==='daily'?dailySeed():74193;bossCount=0;clock.reset();scenes.reset();juice.hit=juice.slow=juice.shake=juice.zoom=0;
   sparks.clear();inputBuffer.clear();timeline.reset();world.clear();noticeId=0;dir=new E.Director(seed);
   s={mode,time:0,level:1,levelTime:0,region:0,score:0,bestScore:0,hits:0,life:3,shield:0,frenzy:0,
    bugs:[],boss:null,nextBoss:60,spawn:0,aim:-Math.PI/2,shot:null,cool:0,webSlow:0,labels:[],end:'',
    combo:0,choice:null,up:{},notice:'',noticeTime:0,webs:[],rival:null,event:'',eventTime:0};
   for(let i=0;i<5;i++){let b=spawn(i===3?'wasp':'fly');b.x=110+i*140;b.y=70+(i%3)*66}
   s.webs=[{x:650,y:140,r:26}];
  }
  const u=k=>s.up[k]||0;
  function steer(x,y){if(!s.shot)s.aim=clamp(Math.atan2(Math.min(y-MY,-12),x-MX),-Math.PI+.08,-.08)}
  function input(){if(!s.end&&!s.choice&&scenes.state==='playing'){inputBuffer.press('fire');inputBuffer.up('fire')}}
  function tap(x,y){steer(x,y);input()}
  function key(k,down){
   if(!down)return;
   if(k==='ArrowLeft'||k==='KeyA')s.aim=clamp(s.aim-.24,-Math.PI+.08,-.08);
   if(k==='ArrowRight'||k==='KeyD')s.aim=clamp(s.aim+.24,-Math.PI+.08,-.08);
   if(k==='ArrowUp'||k==='KeyW')s.aim=-Math.PI/2;
  }
  function fire(){
   if(s.shot||s.cool>0)return;
   s.shot={angle:s.aim,age:0,hit:false};s.cool=.36*Math.pow(.82,u('reload'))+s.webSlow;inputBuffer.up('fire');beep(300,.04)
  }
  function hurt(){
   if(s.shield>0){s.shield--;message('shield');return}
   s.life--;s.combo=0;juice.impact(1.6);sparks.burst(MX,MY,'#d64c35',18);beep(170,.15);
   if(s.life<=0)s.end='lost'
  }
  function label(x,y,n,color){if(s.labels.length<24)s.labels.push({x,y,text:'+'+n,life:.75,color})}
  function catchBug(b){
   if(b.type==='wasp'){hurt();return}
   if(b.type==='web'){s.webSlow=Math.max(.1,.65-u('web')*.16);message('web');return}
   if(b.type==='rival'){if(u('rival'))s.score+=40*u('rival');else s.combo=0;message('rival');return}
   s.hits++;s.combo++;
   const pts=Math.round((b.type==='gold'?50:10)*Math.min(5,1+Math.floor(s.combo/4))*(s.frenzy>0?2:1)*(1+.15*u('score'))*(u('crit')&&s.hits%5===0?2:1));
   s.score+=pts;label(b.x,b.y,pts,b.type==='gold'?'#e4b63c':'#fff0c3');
   sparks.burst(b.x,b.y,b.type==='gold'?'#e4b63c':'#a5be55',12);
   if(s.combo===10){s.score+=100;if(s.bugs.length<24)spawn('gold');message('secret');juice.slowFor(.35)}
   if(b.type==='gold'){s.frenzy=10+3*u('frenzy');juice.impact(1);beep(720,.18)}
   else beep(450+Math.min(s.combo,12)*20,.08);
   juice.impact(.35)
  }
  let bossCount=0;
  function boss(){
   if(s.boss)return;const dragon=++bossCount%2===1;
   s.boss={x:400,y:75,hp:6,max:6,phase:0,stage:1,dragon,nodes:dragon?2:0,orbs:[]};
   message('boss');juice.impact(1.6);juice.slowFor(.45);beep(200,.2)
  }
  function bossHit(){
   const b=s.boss;b.hp-=1+u('boss');juice.impact(1);sparks.burst(b.x,b.y,'#e4b63c',20);beep(390,.12);
   b.stage=b.hp<=3?2:1;
   if(b.hp<=0){
    s.score+=250;s.hits++;s.boss=null;s.frenzy=10+3*u('frenzy');juice.slowFor(.6);
    if(mode==='adventure'){if(s.level>=10)s.end='won';else{s.level++;s.levelTime=0;s.region=(s.level-1)%5;message('level')}}
    if(mode==='daily'&&s.time>=120)s.end='won'
   }else if(b.stage===2)message('phase')
  }
  function offer(){
   const list=upgrades.filter(a=>u(a[0])<3||['score','heart','shield'].includes(a[0]));
   for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
   s.choice={cards:list.slice(0,3).map(a=>a[0]),risk:rand()<.4};
   inputBuffer.clear();
  }
  function choose(id){
   if(!s.choice)return false;
   if(id==='risk'&&s.choice.risk){s.life=Math.max(1,s.life-1);s.score+=100;s.frenzy=12;juice.impact(1)}
   else if(s.choice.cards.includes(id)){
    s.up[id]=u(id)+1;if(id==='shield')s.shield++;if(id==='heart'){if(s.life>=5)s.shield++;else s.life++}
   }else return false;
   s.choice=null;beep(660,.12);return true
  }
  function tick(dt){
   if(s.end||s.choice)return;
   s.time+=dt;s.levelTime+=dt;timeline.step(dt);s.noticeTime=Math.max(0,s.noticeTime-dt);
   juice.step(dt);sparks.step(dt);inputBuffer.poll(dt);
   s.cool=Math.max(0,s.cool-dt);s.webSlow=Math.max(0,s.webSlow-dt);s.frenzy=Math.max(0,s.frenzy-dt);
   const hadEvent=s.eventTime>0;s.eventTime=Math.max(0,s.eventTime-dt);
   if(hadEvent&&!s.eventTime&&s.event==='webStorm')s.webs=[];
   if(!s.shot&&s.cool<=0&&inputBuffer.take('fire'))fire();
   dir.step(dt,(kind,n)=>{
    if(kind==='event'){
     offer();s.event=['goldRush','swarm','webStorm','rival','wind'][n%5];s.eventTime=12;
     if(s.event==='webStorm')s.webs=[{x:120+rand()*560,y:65+rand()*200,r:26},{x:120+rand()*560,y:65+rand()*200,r:22}];
     if(s.event==='rival')s.rival={x:400,y:110,age:0};
     if(s.event==='goldRush')for(let i=0;i<3&&s.bugs.length<24;i++)spawn('gold');
     message(s.event)
    }
    if(kind==='region'&&mode!=='adventure'){s.region=n%5;message('region')}
    if(kind==='boss'&&mode==='endless')boss();
   });
   if(mode==='endless'&&s.time>=s.nextBoss){s.nextBoss+=60;boss()}
   if(mode==='adventure'&&s.levelTime>=24&&!s.boss)boss();
   if(mode==='daily'&&s.time>=120&&!s.boss)boss();
   if(s.choice)return;
   s.spawn-=dt;
   if(s.spawn<=0){
    s.spawn=Math.max(.3,1.1-s.time/240)*(s.event==='swarm'&&s.eventTime>0?.5:1);
    if(s.bugs.length<24){const r=rand();spawn(r<.08+.025*u('gold')?'gold':r<.3?'wasp':r<.43?'dart':'fly')}
    if(s.time>16&&!s.rival&&rand()<.12)s.rival={x:rand()<.5?50:750,y:110,age:0};
   }
   for(const b of s.bugs){
    b.px=b.x;b.py=b.y;b.age+=dt;
    const speed=b.type==='dart'?1.9:1;
    b.x+=(b.vx*speed+(s.event==='wind'&&s.eventTime>0?55:0))*dt;
    if(u('magnet'))b.x+=(MX-b.x)*dt*.025*u('magnet');
    b.y=clamp(b.y+Math.sin(b.age*(b.type==='dart'?6:2.7)+b.phase)*32*dt,32,325);
    if(b.x<18||b.x>782){b.x=clamp(b.x,18,782);b.vx*=-1}
   }
   if(s.rival){s.rival.age+=dt;s.rival.x=400+350*Math.sin(s.rival.age*1.8);if(s.rival.age>8){s.rival=null}}
   if(s.boss){const b=s.boss;b.px=b.x;b.py=b.y;b.phase+=dt*(b.stage===2?1.6:.85);b.x=400+250*Math.sin(b.phase);b.y=75+24*Math.sin(b.phase*1.7);
    b.orbs=Array.from({length:b.nodes},(_,i)=>({x:b.x+Math.cos(b.phase*3+i*Math.PI)*47,y:b.y+Math.sin(b.phase*3+i*Math.PI)*35}))}
   if(s.shot){
    const sh=s.shot;sh.age+=dt;
    const duration=.16*Math.pow(.8,u('speed')),retract=.18*Math.pow(.82,u('reload'));
    const ext=sh.age<duration?sh.age/duration:Math.max(0,1-(sh.age-duration)/retract);
    const len=(510+65*u('reach'))*ext,dx=Math.cos(sh.angle),dy=Math.sin(sh.angle);
    sh.len=len;
    if(!sh.hit&&sh.age<=duration+.02){
     const targets=s.bugs.map(b=>({b,along:(b.x-MX)*dx+(b.y-MY)*dy})).filter(v=>v.along>=0&&v.along<=len+12&&E.Collision.segmentHit(MX,MY,MX+dx*(len+12),MY+dy*(len+12),v.b,17+5*u('wide'))).sort((a,b)=>a.along-b.along);
     const b=s.boss,ba=b?(b.x-MX)*dx+(b.y-MY)*dy:Infinity;
     const orb=b?.orbs.find(o=>E.Collision.segmentHit(MX,MY,MX+dx*(len+12),MY+dy*(len+12),o,13+5*u('wide')));
     if(orb){sh.hit=true;b.nodes--;sparks.burst(orb.x,orb.y,'#e4b63c',14);beep(580,.08)}
     else if(b&&!b.nodes&&ba>=0&&ba<=len+30&&E.Collision.segmentHit(MX,MY,MX+dx*(len+30),MY+dy*(len+30),b,34+5*u('wide'))&&(!targets.length||ba<targets[0].along)){sh.hit=true;bossHit()}
     else if(targets.length){
      sh.hit=true;const hit=targets[0].b;catchBug(hit);remove(hit);
      if((u('chain')||s.frenzy>0)&&!['wasp'].includes(hit.type)){
       const near=s.bugs.filter(b=>b.type!=='wasp'&&Math.hypot(b.x-hit.x,b.y-hit.y)<(s.frenzy>0?105:0)+25*u('chain'));
       for(const b of near){catchBug(b);remove(b)}
      }
     }else{
      const web=s.webs.find(b=>E.Collision.segmentHit(MX,MY,MX+dx*len,MY+dy*len,b,b.r));
      if(web){sh.hit=true;const near=s.bugs.filter(b=>!['wasp'].includes(b.type)&&Math.hypot(b.x-web.x,b.y-web.y)<150).sort((a,b)=>Math.hypot(a.x-web.x,a.y-web.y)-Math.hypot(b.x-web.x,b.y-web.y))[0];
       if(near){catchBug(near);remove(near);sparks.burst(web.x,web.y,'#e4b63c',10)}else catchBug({type:'web',...web})}
      else if(s.rival&&E.Collision.segmentHit(MX,MY,MX+dx*len,MY+dy*len,s.rival,22)){sh.hit=true;catchBug({type:'rival',...s.rival});s.rival=null}
     }
    }
    if(sh.age>=duration+retract)s.shot=null;
   }
   for(let i=s.labels.length-1;i>=0;i--){const p=s.labels[i];p.life-=dt;p.y-=28*dt;if(p.life<=0)s.labels.splice(i,1)}
   s.bestScore=Math.max(s.bestScore,s.score);
  }
  function update(dt){
   if(scenes.state==='ready')scenes.start();
   clock.advance(dt,step=>{
    if(scenes.step(step)){
     const scale=juice.scale();juice.step(step);tick(step*scale)
    }
    s.countdown=scenes.remaining;
    if(s.end)scenes.finish()
   })
  }
    const ink='#191b16',cream='#fff0c3',red='#d64c35',gold='#e4b63c';
    function poly(g,pts,fill,stroke=ink,w=3){
      g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
      g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    }
    function oval(g,x,y,rx,ry,fill,stroke=ink,w=3){
      g.beginPath();g.ellipse(x,y,rx,ry,0,0,T);g.fillStyle=fill;g.fill();
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    }
    function drawBug(g,b,t,boss=false){
   const goldBug=b.type==='gold',wasp=b.type==='wasp'||boss,scale=boss?2.2:1;
      const ratio=(g.canvas.height/H)/(g.canvas.width/W)||1,boost=ratio>1.35?1.65:1.15;
      const x=E.lerp(b.px??b.x,b.x,clock.alpha),y=E.lerp(b.py??b.y,b.y,clock.alpha);
      E.Sprite.draw(g,x,y,scale*boost,scale*boost/ratio,()=>{
      const wing=E.Animation.wave(t,24,b.phase)*4;
      poly(g,[[-3,-3],[-15,-17-wing],[-7,-20-wing],[2,-5]],cream);
      poly(g,[[2,-4],[9,-20+wing],[17,-16+wing],[8,-2]],cream);
      oval(g,0,2,10,8,goldBug?gold:wasp?'#e4a12e':'#739545');
      poly(g,[[8,0],[15,3],[8,6]],wasp?ink:goldBug?gold:'#547936');
      g.fillStyle=ink;g.fillRect(-2,-5,3,14);g.fillRect(4,-4,3,12);
      oval(g,-8,0,5,5,wasp?red:cream);oval(g,-9,0,2,2,ink,null);
      if(b.type==='dart')poly(g,[[10,-4],[22,0],[10,4]],'#d64c35');
      if(boss){if(b.dragon){poly(g,[[-8,2],[-29,-2],[-23,5],[-7,7]],cream);poly(g,[[7,2],[29,-2],[23,5],[7,7]],cream)}
       poly(g,[[-11,-10],[-13,-20],[-5,-15],[0,-23],[5,-15],[13,-20],[11,-10]],gold);g.fillStyle=ink;g.fillRect(-12,15,24,4);g.fillStyle=red;g.fillRect(-12,15,24*Math.max(0,b.hp)/b.max,4)}
      });
      E.Debug.circle(g,x,y,boss?34:17);
    }
    function frog(g,t){
      const ratio=(g.canvas.height/H)/(g.canvas.width/W)||1;
      const scale=ratio>1.35?1.9:1.15;
      const squash=s.shot?Math.sin(Math.min(1,s.shot.age/.25)*Math.PI)*.09:0;
      E.Sprite.draw(g,MX,MY+14+E.Animation.wave(t,3)*2,scale*(1+squash),scale*(1-squash)/ratio,()=>{
      poly(g,[[-54,37],[-47,9],[-23,-1],[25,-1],[48,11],[55,37]],red);
      poly(g,[[-18,1],[0,13],[19,0],[15,36],[-14,36]],cream);
      oval(g,0,-18,47,27,'#669441');
      oval(g,-22,-36,19,15,'#78a34b');oval(g,18,-36,19,15,'#78a34b');
      oval(g,-19,-32,15,9,cream);oval(g,19,-32,15,9,cream);
      oval(g,-16,-32,4,6,ink,null);oval(g,21,-32,4,6,ink,null);
      oval(g,0,-10,37,10,'#d97a36');g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(-27,-11);g.quadraticCurveTo(0,-2,28,-12);g.stroke();window.PepeOutfit.paint(g,0,-51,.8);
      });
    }
    function draw(g,t){
      g.save();g.clearRect(0,0,W,H);
      const palettes=[['#769449','#6c8940'],['#54684f','#495d49'],['#496956','#405c50'],['#62714a','#536441'],['#35494e','#304144']];
      const pal=palettes[s.region%5];g.fillStyle=pal[0];g.fillRect(0,0,W,H);
      juice.camera(g,W,H);
      const ratio=(g.canvas.height/H)/(g.canvas.width/W)||1,tile=32/ratio;
      for(let row=0;row*tile<H;row++)for(let col=0;col*32<W;col++)if((row+col)%2===0){g.fillStyle=pal[1];g.fillRect(col*32,row*tile,32,tile)}
      g.strokeStyle='#587237';g.lineWidth=2;
      for(let i=0;i<30;i++){let x=(i*137)%780+8,y=(i*73)%335+12;g.beginPath();g.moveTo(x-5,y+3);g.lineTo(x,y-3);g.lineTo(x+5,y+3);g.stroke()}
      // Distant scenery drifts slowly behind the playable layer.
      const drift=(t*5)%100;
      for(let i=-1;i<9;i++){
       const x=i*100+drift,y=22+(i*i%3)*7;
       if(s.region%5===4||s.region%5===1){oval(g,x,y,4,4,'#e4b63c',null)}
       else {poly(g,[[x-14,y+8],[x-5,y-8],[x+3,y+1],[x+12,y-5],[x+20,y+8]],pal[1],null)}
      }
      if(s.eventTime>0&&s.event==='goldRush'){
       g.fillStyle='#e4b63c22';g.fillRect(0,0,W,H);
      }
      for(const [x,y] of [[28,355],[770,350],[62,395],[738,398]]){
        g.save();g.translate(x,y);g.scale(1,1/ratio);
        poly(g,[[-9,0],[9,0],[6,13],[-5,13]],cream,ink,2);
        poly(g,[[-16,0],[-9,-11],[0,-15],[10,-10],[16,0]],red,ink,2);
        oval(g,-4,-7,3,2,cream,null);oval(g,6,-4,2,2,cream,null);g.restore();
      }
      g.fillStyle='#4a6031';g.fillRect(0,435,W,45);g.fillStyle=ink;g.fillRect(0,433,W,4);
      for(let x=0;x<W;x+=28){poly(g,[[x,438],[x+14,438],[x+2,460],[x-12,460]],'#a5ad68',null)}
      if(s.frenzy>0){g.strokeStyle=gold;g.lineWidth=7;g.strokeRect(4,4,W-8,H-8)}
      for(const web of s.webs){
       g.save();g.translate(web.x,web.y);g.strokeStyle='#d7dfbf';g.lineWidth=1.7;
       for(let i=0;i<8;i++){const a=i*T/8;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*web.r,Math.sin(a)*web.r);g.stroke()}
       for(let r=8;r<=web.r;r+=8){g.beginPath();g.arc(0,0,r,0,T);g.stroke()}g.restore()
      }
      if(s.rival){g.save();g.translate(s.rival.x,s.rival.y);oval(g,0,0,18,13,'#d64c35');oval(g,-8,-10,7,6,cream);oval(g,8,-10,7,6,cream);g.restore()}
      for(const b of s.bugs)drawBug(g,b,t);
      if(s.boss){drawBug(g,{...s.boss,type:'wasp'},t,true);for(const o of s.boss.orbs)oval(g,o.x,o.y,10,10,gold)}
      frog(g,t);
      if(s.shot){
        const sh=s.shot,len=sh.len||0;
        const x=MX+Math.cos(sh.angle)*len,y=MY+Math.sin(sh.angle)*len;
        g.lineCap='round';g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.moveTo(MX,MY);g.lineTo(x,y);g.stroke();
        g.strokeStyle=red;g.lineWidth=7;g.stroke();oval(g,x,y,7,7,'#ef7959');
      }else{
        const x=MX+Math.cos(s.aim)*65,y=MY+Math.sin(s.aim)*65;
        g.strokeStyle=cream;g.lineWidth=2;g.beginPath();g.arc(x,y,7,0,T);g.stroke();
      }
      sparks.draw(g);
      for(const p of s.labels){g.font='bold 19px Rubik,Arial';g.textAlign='center';g.lineWidth=4;g.strokeStyle=ink;g.strokeText(p.text,p.x,p.y);g.fillStyle=p.color;g.fillText(p.text,p.x,p.y)}g.textAlign='left';
      g.fillStyle=ink;g.fillRect(10,10,135,25);g.fillStyle=cream;g.font='bold 14px Rubik,Arial';g.fillText('×'+Math.min(5,1+Math.floor(s.combo/4)),20,28);
      if(s.countdown>0){g.fillStyle=ink;g.fillRect(355,175,90,90);g.fillStyle=gold;g.font='bold 55px Rubik,Arial';g.textAlign='center';g.fillText(String(Math.ceil(s.countdown)),400,240)}
      g.restore();
    }

  return {reset,update,draw,get:()=>s,input,tap,steer,key,setMode,choose,
   options:()=>s.choice?{...s.choice,cards:s.choice.cards.map(id=>upgrades.find(a=>a[0]===id))}:null,
   pause:()=>{inputBuffer.clear();scenes.pause()},resume:()=>scenes.resume(),clear:()=>inputBuffer.clear(),
   scene:()=>s.choice?'choice':scenes.state};
 };
})();
