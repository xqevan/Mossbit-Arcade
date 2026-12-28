(() => {
'use strict';
const $=id=>document.getElementById(id), W=800,H=480,TAU=Math.PI*2;
const text={
ru:{catalog:'Каталог',title:'Аркада Mossbit',intro:'Два игровых мира, живые рекорды и ежедневное испытание. Выбирай игру и запускай раунд.',explore:'К каталогу',daily:'Задание дня',dailyText:'Доставь 3 светлячка за один заход',open:'Открыть',count:'2 игры',tactics:'ТАКТИКА',reaction:'РЕАКЦИЯ',pondDesc:'Проведи жабку через течения и заросли. Доставляй светлячков и проходи пять волн.',orbitDesc:'Лови движущиеся цели на трёх кольцах. Береги серию и обходи ложные цели.',footer:'Бесплатная браузерная аркада',arcade:'Mossbit / Игровой зал',pause:'Пауза',score:'Очки',wave:'Волна',best:'Рекорд',play:'Играть',ready:'Готов к игре?',start:'Начать',resume:'Продолжить',restart:'Заново',paused:'Пауза',won:'Победа!',lost:'Заход завершён',moves:'Ходы',deliveries:'Доставки',streak:'Серия',pondHelp:'Стрелки, WASD или кнопки — прыжок. Забери светлячка и доставь к цветку. Стрелки на воде показывают течение.',orbitHelp:'Пробел, кнопка или нажатие на поле — поймать точку в светлой цели. Красная цель опасна.',catch:'Поймать',collected:'Светлячок пойман',delivered:'Доставка',next:'Новая волна',miss:'Промах',danger:'Опасная цель',sound:'Звук включён',mute:'Звук выключен',on:'Включить звук',off:'Выключить звук',done:'Выполнено',progress:'Прогресс',stats:'Очки / волны / доставки',orbitStats:'Очки / волны / точные попадания',record:'Рекорд'},
en:{catalog:'Catalog',title:'Mossbit Arcade',intro:'Two playable worlds, local records and a daily challenge. Pick a game and start a run.',explore:'Explore games',daily:'Daily challenge',dailyText:'Deliver 3 fireflies in one run',open:'Open',count:'2 games',tactics:'TACTICS',reaction:'REFLEX',pondDesc:'Guide the frog through currents and reeds. Deliver fireflies across five waves.',orbitDesc:'Catch moving targets on three rings. Build a streak and avoid decoys.',footer:'Free browser arcade',arcade:'Mossbit / Game hall',pause:'Pause',score:'Score',wave:'Wave',best:'Best',play:'Play',ready:'Ready to play?',start:'Start',resume:'Resume',restart:'Restart',paused:'Paused',won:'Victory!',lost:'Run complete',moves:'Moves',deliveries:'Deliveries',streak:'Streak',pondHelp:'Arrow keys, WASD or buttons to hop. Carry fireflies to the flower. Water arrows show currents.',orbitHelp:'Space, button or tap to catch the dot inside the pale target. Red targets are dangerous.',catch:'Catch',collected:'Firefly collected',delivered:'Delivery',next:'Next wave',miss:'Miss',danger:'Danger target',sound:'Sound on',mute:'Sound off',on:'Enable sound',off:'Mute sound',done:'Complete',progress:'Progress',stats:'Score / waves / deliveries',orbitStats:'Score / waves / catches',record:'Best'}
};
Object.assign(text.ru,{"count":"3 игры","jumpDesc":"Беги с жабкой по движущимся, хрупким и пружинным платформам. Собирай светлячков.","jumpHelp":"Пробел, кнопка или касание поля — прыжок. Пружины подбрасывают автоматически.","jump":"Прыжок","platform":"ПЛАТФОРМЕР"});Object.assign(text.en,{"count":"3 games","jumpDesc":"Run and jump across moving, fragile and spring platforms. Collect fireflies.","jumpHelp":"Space, the button or a tap on the board jumps. Springs bounce automatically.","jump":"Jump","platform":"PLATFORMER"});
Object.assign(text.ru,{jumpStats:'Очки / волны / светлячки'});Object.assign(text.en,{jumpStats:'Score / waves / fireflies'});
Object.assign(text.ru,{count:'4 игры',survivorsDesc:'Выживи среди волн моховых существ. Собирай опыт, развивай способности и победи босса.'});Object.assign(text.en,{count:'4 games',survivorsDesc:'Survive waves of moss creatures. Collect XP, evolve abilities and defeat the boss.'});
Object.assign(text.ru,{jumpDesc:'Поднимайся вверх: автоматические отскоки, движущиеся платформы и рывок.',jumpHelp:'A/D или стрелки — в стороны. Касайся поля или веди пальцем. Пробел — дополнительный рывок вверх.',jump:'Рывок вверх'});Object.assign(text.en,{jumpDesc:'Climb a vertical route with automatic bounces, moving platforms and a midair boost.',jumpHelp:'A/D or arrows to steer. Tap or drag on the board. Space gives an upward boost.',jump:'Upward boost'});
const memory=new Map();
function read(k,d){try{return localStorage.getItem(k)??memory.get(k)??d}catch{return memory.get(k)??d}}
function save(k,v){memory.set(k,String(v));try{localStorage.setItem(k,String(v))}catch{}}
function num(v,max=1e9){let n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=max?n:0}
let lang=read('moss-lang','ru');if(!Object.hasOwn(text,lang))lang='ru';
let muted=read('moss-muted','1')!=='0';
const dayKey=()=>new Date().toISOString().slice(0,10);
let day=dayKey(),daily=num(read('moss-daily-'+day,'0'),3);
const bestFor=k=>num(read('moss-best-'+(k==='jump'?'jump-vertical':k),'0'));
function dailyRefresh(){let d=dayKey();if(d!==day){day=d;daily=num(read('moss-daily-'+day,'0'),3)}}
function dailySave(n){dailyRefresh();daily=Math.max(daily,Math.min(3,n));save('moss-daily-'+day,daily)}
let audio=null,drone=null,droneMood='',lastBeep=-10;
function beep(freq=440,duration=.08){if(muted)return;try{let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio??=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});let t=audio.currentTime;if(duration<.07&&t-lastBeep<.045)return;lastBeep=t;let o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=freq;v.gain.setValueAtTime(.026,t);v.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(v);v.connect(audio.destination);o.onended=()=>{o.disconnect();v.disconnect()};o.start(t);o.stop(t+duration+.01)}catch{}}
function stopAudio(){lastBeep=-10;if(drone){try{drone.stop();drone.disconnect()}catch{}drone=null}droneMood='';if(audio){audio.close().catch(()=>{});audio=null}}
function atmosphereSound(m){if(muted||!['magnet','fog','invert'].includes(m)){if(drone)stopAudio();return}if(droneMood===m)return;try{stopAudio();let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});let o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value={magnet:110,fog:82,invert:98}[m];v.gain.value=.008;o.connect(v);v.connect(audio.destination);o.start();drone=o;droneMood=m}catch{}}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const circle=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function poly(g,pts,c){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function arc(g,x,y,r,a,b,c,w){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function label(g,s,x,y,c='#d7e1d6',size=15){g.fillStyle=c;g.font='600 '+size+'px Segoe UI, Arial, sans-serif';g.fillText(s,x,y)}
function burst(list,x,y,col,n=12){for(let i=0;i<n;i++){let a=i*TAU/n;list.push({x,y,vx:Math.cos(a)*(35+i%4*14),vy:Math.sin(a)*(35+i%4*14),life:.5,col})}}
function particles(g,list,dt){for(let i=list.length-1;i>=0;i--){let p=list[i];p.life-=dt;if(p.life<=0){list.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,p.life*3);circle(g,p.x,p.y,2.8,p.col)}g.globalAlpha=1}
function frog(g,x,y,a,jump=0){g.save();g.translate(x,y-jump);g.rotate(a);g.fillStyle='#172b23';g.beginPath();g.ellipse(0,5,25,20,0,0,TAU);g.fill();poly(g,[[-23,-2],[-14,-14],[0,-18],[16,-12],[23,0],[17,15],[-16,15]],'#779653');poly(g,[[-17,-8],[-9,-19],[10,-19],[18,-7],[13,4],[-12,4]],'#a4bb78');circle(g,-11,-14,6,'#c7d69b');circle(g,11,-14,6,'#c7d69b');circle(g,-11,-15,2.7,'#26352b');circle(g,11,-15,2.7,'#26352b');line(g,-8,-1,8,-1,'#465d38',2);g.restore()}
function background(g){let grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#1e3431');grad.addColorStop(1,'#263a32');g.fillStyle=grad;g.fillRect(0,0,W,H)}
const Pond=(()=>{
 const cols=8,rows=5,cell=80,ox=80,oy=40,home=39,rocks=new Set([10,13,19,27,30]);
 const currents=new Map([[6,'left'],[17,'right'],[22,'left'],[33,'right']]);
 const dirs={up:[0,-1,0],right:[1,0,Math.PI/2],down:[0,1,Math.PI],left:[-1,0,-Math.PI/2]};
 let s;
 function pos(i){return [ox+(i%cols+.5)*cell,oy+(Math.floor(i/cols)+.5)*cell]}
 function next(i,d){let [dx,dy]=dirs[d],x=i%cols+dx,y=Math.floor(i/cols)+dy,n=y*cols+x;return x<0||x>=cols||y<0||y>=rows||rocks.has(n)?i:n}
 function rng(){s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296}
 function place(){let a=[];for(let i=0;i<40;i++)if(i!==home&&i!==s.at&&!rocks.has(i)&&!currents.has(i))a.push(i);s.fly=a[Math.floor(rng()*a.length)]}
 function reset(){s={at:0,from:0,to:0,anim:0,face:0,oldFace:0,wave:1,moves:0,score:0,deliveries:0,carrying:false,seed:Number(day.replaceAll('-',''))>>>0,fx:[],queued:null,notice:'',end:''};place()}
 function input(d){if(!dirs[d]||s.end)return;if(s.anim>0){s.queued=d;return}let n=next(s.at,d);if(n===s.at)return;s.from=s.at;s.to=n;s.oldFace=s.face;s.face=dirs[d][2];s.anim=.18;s.moves++;s.notice='';beep(310)}
 function arrive(){let n=s.to;s.at=n;let [x,y]=pos(n);burst(s.fx,x,y,'#91aa9c',6);
 if(currents.has(n)){let m=next(n,currents.get(n));if(m!==n){s.from=n;s.to=m;s.oldFace=s.face;s.face=dirs[currents.get(n)][2];s.anim=.16;return}}
 if(!s.carrying&&s.at===s.fly){s.carrying=true;s.notice='collected';burst(s.fx,x,y,'#d8bd82');beep(620)}
 if(s.carrying&&s.at===home){s.carrying=false;s.deliveries++;s.score+=100*s.wave;s.notice='delivered';dailySave(s.deliveries);beep(720);burst(s.fx,x,y,'#c69ba3');if(s.deliveries%3===0){if(s.wave===5)s.end='won';else{s.wave++;s.moves=0;s.notice='next'}}if(!s.end)place()}
 if(s.moves>=45&&!s.end)s.end='lost';
 if(s.queued&&!s.end){let d=s.queued;s.queued=null;input(d)}}
 function update(dt){if(s.anim>0){s.anim-=dt;if(s.anim<=0){s.anim=0;arrive()}}}
 function draw(g,t,dt,preview=false){let live=s;if(preview)s={...s,at:0,from:0,to:0,anim:0,face:0,fly:4,carrying:false,fx:[]};background(g);
 for(let i=0;i<40;i++){let x=ox+(i%cols)*cell,y=oy+Math.floor(i/cols)*cell;
 g.fillStyle=(i%2?'#29443b':'#2b493e');g.fillRect(x+1,y+1,78,78);
 let drift=Math.sin(t*.8+i)*4;line(g,x+9+drift,y+18,x+24+drift,y+18,'#426556',2);line(g,x+48-drift,y+64,x+63-drift,y+64,'#385c4c',2);
 if(rocks.has(i)){poly(g,[[x+12,y+53],[x+18,y+32],[x+37,y+23],[x+61,y+34],[x+69,y+53]],'#58665c');for(let k=0;k<4;k++){let xx=x+19+k*12;line(g,xx,y+52,xx-3+k*2,y+18+(k%2)*7,'#84916a',3);circle(g,xx-3+k*2,y+18+(k%2)*7,3,'#a3956f')}}
 else if(currents.has(i)){let d=currents.get(i),sign=d==='right'?1:-1;for(let k=-1;k<=1;k++){let xx=x+40+k*17+Math.sin(t*2)*3;line(g,xx-sign*5,y+40,xx+sign*5,y+40,'#799b94',2);line(g,xx+sign*5,y+40,xx,y+35,'#799b94',2);line(g,xx+sign*5,y+40,xx,y+45,'#799b94',2)}}
 else{circle(g,x+40,y+43,25,'#233d2c');circle(g,x+40,y+39,24,'#5d7950');poly(g,[[x+40,y+39],[x+67,y+32],[x+66,y+45]],'#2b493e');line(g,x+27,y+30,x+39,y+39,'#768b5f',1)}
 }
 let [hx,hy]=pos(home);for(let k=0;k<7;k++){let a=k*TAU/7;circle(g,hx+Math.cos(a)*14,hy+Math.sin(a)*14,9,'#bd8994')}circle(g,hx,hy,8,'#d4b781');
 if(!s.carrying){let [x,y]=pos(s.fly);let glow=g.createRadialGradient(x,y,1,x,y,22);glow.addColorStop(0,'#e4ca8c88');glow.addColorStop(1,'#e4ca8c00');circle(g,x,y,22,glow);circle(g,x,y,6+Math.sin(t*4), '#e5cc8e');line(g,x-11,y-4,x-7,y,'#b9c3a4',3);line(g,x+11,y-4,x+7,y,'#b9c3a4',3)}
 let f=s.anim>0?clamp(1-s.anim/.18,0,1):1,[ax,ay]=pos(s.from),[bx,by]=pos(s.to),x=ax+(bx-ax)*f,y=ay+(by-ay)*f;
 if(s.anim<=0)[x,y]=pos(s.at);
 if(preview){x+=Math.sin(t*1.8)*22;y+=Math.cos(t*1.8)*5}let turn=Math.atan2(Math.sin(s.face-s.oldFace),Math.cos(s.face-s.oldFace));let face=s.oldFace+turn*f;arc(g,x,y+8,26,0,TAU,'#82a49466',1.5);frog(g,x,y,face,Math.sin(f*Math.PI)*13);
 if(s.carrying)circle(g,x+13,y+12,5,'#e5cc8e');
 label(g,'POND  /  '+s.wave+' · '+(s.deliveries%3)+'/3',18,25,'#b8c9b7',14);label(g,text[lang].moves+' '+s.moves+'/45',W-150,25,'#b8c9b7',14);
 if(!preview)particles(g,s.fx,dt);else s=live;
 }
 function tap(x,y){let [px,py]=pos(s.at),dx=x-px,dy=y-py;if(Math.abs(dx)>Math.abs(dy))input(dx>0?'right':'left');else input(dy>0?'down':'up')}
 return {reset,input,update,draw,tap,get:()=>s};
})();
const Orbit=(()=>{
 const radii=[174,126,78];let s;
 function reset(){s={phase:0,target:1.5,ring:0,wave:1,score:0,streak:0,hits:0,life:3,time:0,fx:[],notice:'',end:''}}
 const radius=()=>radii[s.ring];
 const target=()=>s.target+(s.wave>1?Math.sin(s.time*1.7)*.13:0);
 const width=()=>Math.max(.16,.43-s.wave*.035);
 function update(dt){s.time+=dt;s.phase=(s.phase+dt*(1.55+s.wave*.27))%TAU}
 function input(){if(s.end)return;let a=target(),d=delta(s.phase,a),bad=delta(s.phase,a+Math.PI)<width()*.8;
 if(d<=width()){s.streak++;s.hits++;s.score+=10*s.wave*Math.min(8,s.streak);let r=radius();burst(s.fx,400+Math.cos(s.phase)*r,240+Math.sin(s.phase)*r,'#b4c9a2');s.notice='';beep(520+Math.min(s.streak,8)*35);if(s.hits%8===0){if(s.wave===5)s.end='won';else{s.wave++;s.notice='next'}}s.ring=(s.ring+1+(s.hits%2))%3}
 else{s.life--;s.streak=0;s.notice=bad?'danger':'miss';beep(210);if(s.life<=0)s.end='lost'}
 s.target=(s.target+1.7+(s.hits%4)*.51)%TAU;
 }
 function diamond(g,x,y,r,c){poly(g,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c)}
 function draw(g,t,dt,preview=false){let live=s;if(preview)s={...s,phase:t*1.15,target:1.5+Math.sin(t*.6)*.45,ring:0,time:0,fx:[]};g.fillStyle='#232832';g.fillRect(0,0,W,H);
 for(let i=0;i<90;i++)circle(g,(i*137+23)%W,(i*71+19)%H,1+(i%3)*.35,'#56606c');
 let cx=400,cy=240;for(let r of radii){arc(g,cx,cy,r,0,TAU,'#454e5b',2);for(let i=0;i<40;i++){let a=i*TAU/40;line(g,cx+Math.cos(a)*(r+5),cy+Math.sin(a)*(r+5),cx+Math.cos(a)*(r+(i%5===0?12:8)),cy+Math.sin(a)*(r+(i%5===0?12:8)),'#64707a',1)}}
 let r=radius(),a=target(),w=width();arc(g,cx,cy,r,a-w,a+w,'#a7bc9d',9);arc(g,cx,cy,r,a+Math.PI-w*.8,a+Math.PI+w*.8,'#ad7976',8);
 diamond(g,cx+Math.cos(a)*r,cy+Math.sin(a)*r,9,'#c2d2ae');let b=a+Math.PI;diamond(g,cx+Math.cos(b)*r,cy+Math.sin(b)*r,8,'#bd8581');
 circle(g,cx,cy,28,'#444451');circle(g,cx,cy,19,'#8e839f');circle(g,cx,cy,9,'#b2a5c1');
 let x=cx+Math.cos(s.phase)*r,y=cy+Math.sin(s.phase)*r;for(let i=8;i>0;i--){let v=s.phase-i*.025;circle(g,cx+Math.cos(v)*r,cy+Math.sin(v)*r,3,'#88869e')}circle(g,x,y,10,'#e2d9e3');label(g,'×'+s.streak,cx+36,cy+5,'#c5bfd0',17);label(g,'ORBIT  /  '+s.wave+' · '+(s.hits%8)+'/8',18,25,'#b7becb',14);label(g,'♥ '+s.life,W-65,25,'#c49b96',15);if(!preview)particles(g,s.fx,dt);else s=live;
 }
 return {reset,update,input,draw,tap:input,get:()=>s};
})();

const Jump=window.MossJump({beep,meta:window.MossMeta});
const Survivors=window.MossSurvivors({beep,meta:window.MossMeta});
const games={pond:Pond,orbit:Orbit,jump:Jump,survivors:Survivors};
const dialog=$('gameDialog'),board=$('board'),ctx=board.getContext('2d');
let settled=true,choiceId=-1,game='pond',mode='closed',frameId=0,last=0,clock=0,playClock=0,previewStamp=-1,resizeObs=null,priorFocus=null,previewModels={},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

function finishRun(){
 if(settled)return;settled=true;let s=games[game].get();save('moss-best-'+(game==='jump'?'jump-vertical':game),Math.max(bestFor(game),s.score));
 if(game==='jump'||game==='survivors'){let m=window.MossMeta,build=game==='survivors'?Survivors.build():[];
 if(game==='survivors')m.earn(Math.floor(s.kills/5)+Math.floor(s.time/20));
 m.record(game,{score:s.score,time:game==='survivors'?s.time:playClock,build,ghost:game==='jump'?s.ghost:[],ghostMode:game==='jump'?'vertical':undefined})}
}
function hideChoices(){$('survPanel').hidden=true;choiceId=-1}
function renderChoices(){
 let s=Survivors.get(),panel=$('survPanel');
 if(game!=='survivors'||mode!=='playing'||!s.choice){if(!panel.hidden)hideChoices();return}
 panel.hidden=false;if(choiceId===s.choice.id)return;choiceId=s.choice.id;Survivors.clear();
 let c=s.choice,box=$('survItems'),t=window.MossPortal?.t||((k)=>k);box.replaceChildren();
 $('survTitle').textContent=t(c.type==='chest'?'chest':'level');$('survRoll').hidden=c.type==='chest';
 function name(k){return k.startsWith('evo:')?t('evolution')+' · '+Survivors.evolutionLabel(k.slice(4),lang):Survivors.label(k,lang)}
 if(c.type==='chest'){let p=document.createElement('div');p.className='rewardReel';for(let k of c.items){let item=document.createElement('span');item.textContent=name(k);p.append(item)}box.append(p);let b=document.createElement('button');b.className='primary';b.textContent=t('claim');b.onclick=()=>{Survivors.claimChest();hideChoices();sync()};box.append(b)}
 else for(let k of c.items){let b=document.createElement('button');b.className='secondary choiceBtn';let strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=name(k);small.textContent=((s.build[k]||0)+1)+'/5';b.append(strong,small);let detail=document.createElement('em');detail.textContent=Survivors.describe(k,lang);b.append(detail);b.onclick=()=>{Survivors.choose(k);hideChoices();sync()};box.append(b)}
 $('survRoll').textContent=t('rerollBtn')+' · '+(s.rerolls>0?s.rerolls+' free':'5 ✦');$('survRoll').onclick=()=>{if(Survivors.reroll()){choiceId=-1;renderChoices()}};
}
function atmosphere(){let mood='calm';if(game==='jump'&&mode==='playing'){let s=Jump.get();mood=s.anomaly||((s.hits>=3||s.score>bestFor('jump')*.8&&s.score>0)?'focus':'calm')}if(document.body.dataset.mood!==mood)document.body.dataset.mood=mood;atmosphereSound(mood)}
const challenge=window.MossMeta.challenge();
function challengeUI(){let banner=$('challengeBanner');banner.hidden=!challenge;if(challenge){$('challengeText').textContent=(lang==='ru'?'Вызов':'Challenge')+' · '+(challenge.game==='jump'?'Moss Jump':'Moss Survivors')+' · '+challenge.score+' pts · '+challenge.time+'s'+(challenge.distance?' · '+challenge.distance+'m':'');$('challengePlay').onclick=()=>openGame(challenge.game)}}
$('shareRun').onclick=()=>{let r=window.MossMeta.get().records[game];if(r)window.MossMeta.share(game,r)};
document.addEventListener('keyup',e=>{Survivors.key(e.code,false);Jump.key(e.code,false)});
window.addEventListener('blur',()=>Survivors.clear());
let stickPointer=null;
function stickMove(e){let r=$('stick').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),y=(e.clientY-r.top-r.height/2)/(r.height*.38),n=Math.max(1,Math.hypot(x,y));x/=n;y/=n;Survivors.joystick(x,y);$('stick').firstElementChild.style.transform='translate('+x*23+'px,'+y*23+'px)'}
$('stick').addEventListener('pointerdown',e=>{if(mode!=='playing'||game!=='survivors')return;e.preventDefault();stickPointer=e.pointerId;$('stick').setPointerCapture(e.pointerId);stickMove(e)});
$('stick').addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)stickMove(e)});
function stickEnd(e){if(e.pointerId!==stickPointer)return;stickPointer=null;Survivors.joystick(0,0);$('stick').firstElementChild.style.transform=''}
$('stick').addEventListener('pointerup',stickEnd);$('stick').addEventListener('pointercancel',stickEnd);$('stick').addEventListener('lostpointercapture',stickEnd);

function tr(k){return text[lang][k]||k}
function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=tr(e.dataset.i));document.querySelectorAll('[data-lang]').forEach(e=>{e.classList.toggle('active',e.dataset.lang===lang);e.setAttribute('aria-pressed',String(e.dataset.lang===lang))});$('dailyStatus').textContent=(daily>=3?tr('done'):tr('progress'))+' · '+daily+'/3';for(let k of Object.keys(games))$(k+'Record').textContent=tr('record')+' · '+bestFor(k);soundUI();challengeUI();window.dispatchEvent(new Event('moss-language'));if(mode!=='closed')sync()}
function soundUI(){for(let id of ['sound','gameSound']){let e=$(id);e.textContent=muted?'♪ ×':'♪';e.setAttribute('aria-label',tr(muted?'on':'off'));e.setAttribute('aria-pressed',String(!muted))}}
function toggleSound(){muted=!muted;save('moss-muted',muted?'1':'0');if(muted)stopAudio();else beep(440);soundUI()}
function size(c){let d=Math.min(3,devicePixelRatio||1),w=Math.max(1,Math.round(c.clientWidth*d)),h=Math.round(w*H/W);if(c.width!==w||c.height!==h){c.width=w;c.height=h}let g=c.getContext('2d');g.setTransform(w/W,0,0,h/H,0,0);return g}
function sync(){let s=games[game].get();$('score').textContent=s.score;$('wave').textContent=game==='survivors'?Math.floor(s.time/60)+':'+String(Math.floor(s.time%60)).padStart(2,'0'):s.wave+'/5';$('best').textContent=Math.max(bestFor(game),s.score);$('help').textContent=game==='survivors'?(lang==='ru'?'WASD / стрелки — движение, пробел — рывок. Атаки автоматические.':'WASD / arrows to move, Space to dash. Attacks are automatic.'):tr(game+'Help');$('directions').hidden=game!=='pond'||mode!=='playing';$('catch').hidden=game==='pond'||mode!=='playing';$('catch').textContent=game==='survivors'?'Dash':game==='jump'?(lang==='ru'?'Рывок вверх':'Upward boost'):tr('catch');$('pause').hidden=mode!=='playing';
 $('stick').hidden=game!=='survivors'||mode!=='playing';$('shareRun').hidden=mode!=='end'||!['jump','survivors'].includes(game);$('shareRun').textContent=lang==='ru'?'Вызов по ссылке':'Challenge link';
 let overlay=$('overlay');overlay.hidden=mode==='playing';if(mode!=='playing'){let ended=mode==='end';$('overLabel').textContent=tr('arcade');$('overTitle').textContent=mode==='ready'?tr('ready'):mode==='paused'?tr('paused'):tr(s.end==='won'?'won':'lost');$('overText').textContent=ended?(game==='survivors'?(lang==='ru'?'Время / киллы / DPS':'Time / kills / DPS'):tr(game==='pond'?'stats':game==='jump'?'jumpStats':'orbitStats'))+' · '+s.score+' / '+s.wave+' / '+(game==='pond'?s.deliveries:game==='survivors'?s.kills+' / '+(s.damage/Math.max(1,s.time)).toFixed(1):s.hits):tr(game+'Help');$('resume').textContent=mode==='ready'?tr('start'):mode==='paused'?tr('resume'):tr('restart');$('restart').hidden=mode!=='paused';if(ended&&game==='survivors')$('overText').textContent=Math.floor(s.time)+'s · '+s.kills+' kills · '+(s.damage/Math.max(1,s.time)).toFixed(1)+' DPS · '+Survivors.build().join(', ');}
}
function openGame(k){if(!games[k]||dialog.open)return;dailyRefresh();priorFocus=document.activeElement;game=k;mode='ready';settled=true;choiceId=-1;games[k].reset();$('gameName').textContent={pond:'Pond Courier',orbit:'Orbit Bloom',jump:'Moss Jump',survivors:'Moss Survivors'}[k];dialog.showModal();size(board);last=0;sync();$('resume').focus()}
function start(){if(!settled)finishRun();games[game].reset();settled=false;choiceId=-1;mode='playing';playClock=0;last=0;sync();board.focus()}
function pause(){if(mode==='playing'){Survivors.clear();Jump.clear();mode='paused';last=0;stopAudio();sync();$('resume').focus()}}
function cleanup(){finishRun();Survivors.clear();Jump.clear();hideChoices();document.body.dataset.mood='calm';mode='closed';last=0;stopAudio();dailyRefresh();translate();priorFocus?.focus();priorFocus=null}
dialog.addEventListener('close',cleanup);
function interact(d){if(mode!=='playing')return;if(game==='pond')games.pond.input(d);else games[game].input();sync()}
$('resume').onclick=()=>{if(mode==='paused'){mode='playing';last=0;sync();board.focus()}else start()};
$('restart').onclick=start;$('pause').onclick=pause;$('close').onclick=()=>dialog.close();
dialog.addEventListener('cancel',e=>{if(mode==='playing'){e.preventDefault();pause()}});
$('catch').onclick=()=>interact();$('sound').onclick=toggleSound;$('gameSound').onclick=toggleSound;
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>openGame(b.dataset.game));
$('dailyPlay').onclick=()=>openGame('pond');
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save('moss-lang',lang);translate()});
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>interact(b.dataset.dir));
document.addEventListener('keydown',e=>{if(!dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;let dirs={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
 if(mode==='playing'&&game==='jump'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();Jump.key(e.code,true)}
 else if(mode==='playing'&&game==='survivors'&&Survivors.get().choice==null&&dirs[e.code]){e.preventDefault();Survivors.key(e.code,true)}
 else if(mode==='playing'&&game==='pond'&&dirs[e.code]){e.preventDefault();interact(dirs[e.code])}
 else if(mode==='playing'&&(game==='orbit'||game==='jump'||game==='survivors')&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)interact()}
 else if(e.code==='KeyP'&&mode==='playing'&&!e.repeat)pause();
});
board.addEventListener('pointerdown',e=>{if(mode!=='playing')return;e.preventDefault();let r=board.getBoundingClientRect();games[game].tap((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);if(game==='jump')board.setPointerCapture(e.pointerId);sync()});
board.addEventListener('pointermove',e=>{if(mode==='playing'&&game==='jump'&&board.hasPointerCapture(e.pointerId)){let r=board.getBoundingClientRect();Jump.steer((e.clientX-r.left)*W/r.width)}});
board.addEventListener('pointercancel',()=>Jump.release());
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)pause()});
window.addEventListener('storage',e=>{if(e.key?.startsWith('moss-')){dailyRefresh();daily=Math.max(daily,num(read('moss-daily-'+day,'0'),3));translate()}});
function initPreview(){Pond.reset();Orbit.reset();Jump.reset();Survivors.reset();size($('pondPreview'));size($('orbitPreview'));size($('jumpPreview'));size($('survivorsPreview'))}
initPreview();
function resize(){previewStamp=-1;size($('pondPreview'));size($('orbitPreview'));size($('jumpPreview'));size($('survivorsPreview'));if(dialog.open)size(board)}
resizeObs=new ResizeObserver(resize);for(let c of [$('pondPreview'),$('orbitPreview'),$('jumpPreview'),$('survivorsPreview'),board])resizeObs.observe(c);
function frame(ms){let dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;clock+=dt;
 if(!document.hidden){if(!dialog.open&&(previewStamp<0||(!reduced&&clock-previewStamp>=.04))){let previewTime=reduced?0:clock;Pond.draw($('pondPreview').getContext('2d'),previewTime,0,true);Orbit.draw($('orbitPreview').getContext('2d'),previewTime,0,true);Jump.draw($('jumpPreview').getContext('2d'),previewTime,0,true);Survivors.draw($('survivorsPreview').getContext('2d'),previewTime,0,true);previewStamp=clock;}
 if(dialog.open){let s=games[game].get();if(mode==='playing'){playClock+=dt;let before=s.score+'/'+s.wave+'/'+(s.streak??0);games[game].update(dt);if(s.end){mode='end';finishRun();stopAudio();sync()}else if(before!==s.score+'/'+s.wave+'/'+(s.streak??0))sync()}games[game].draw(ctx,playClock,mode==='playing'?dt:0);renderChoices();atmosphere()}}
 frameId=requestAnimationFrame(frame)}
const versionMeta=document.querySelector('meta[name="mossbit-version"]'),buildMeta=document.querySelector('meta[name="mossbit-build"]');$('version').textContent='v'+versionMeta.content+' · '+buildMeta.content;
translate();frameId=requestAnimationFrame(frame);
window.addEventListener('pagehide',()=>{if(mode==='playing')pause();if(mode==='paused')finishRun();cancelAnimationFrame(frameId);stopAudio()});
window.addEventListener('pageshow',e=>{if(e.persisted){last=0;cancelAnimationFrame(frameId);frameId=requestAnimationFrame(frame)}});
})();