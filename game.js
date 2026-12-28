(() => {
'use strict';
const $=id=>document.getElementById(id),W=800,H=480;
const words={
ru:{catalog:'Каталог',title:'Аркада в глубине мха',intro:'Три авторские игры, тихие заводи и орбиты. Выбирай маршрут и возвращайся за новым рекордом.',explore:'Выбрать игру',collection:'Игровая коллекция',count:'03 игры',pondTag:'ТАКТИКА / БЕСКОНЕЧНО',orbitTag:'РЕАКЦИЯ / БЕСКОНЕЧНО',jumpTag:'ПЛАТФОРМЕР / БЕСКОНЕЧНО',pondDesc:'Веди жабку через течения, забирай светлячков и доставляй их к цветку.',orbitDesc:'Лови движущуюся точку в светлом секторе. Точные попадания собирают серию.',jumpDesc:'Поднимайся по живым платформам, собирай огни и используй воздушный рывок.',play:'Играть',record:'Рекорд',challenge:'Вызов по ссылке',start:'Начать',resume:'Продолжить',restart:'Заново',pause:'Пауза',ready:'Готов к игре?',paused:'Пауза',won:'Победа',lost:'Заход завершён',score:'Очки',time:'Время',best:'Рекорд',actionPond:'Рывок',actionOrbit:'Поймать',actionJump:'Рывок вверх',pondHelp:'WASD / стрелки — движение. На поле можно нажимать и вести пальцем. Пробел — рывок.',orbitHelp:'Пробел или нажатие на поле — поймать точку в светлом секторе.',jumpHelp:'A/D или ←→ — движение. Нажимай на поле или веди пальцем. Пробел — воздушный рывок.',mute:'Выключить звук',sound:'Включить звук',close:'Закрыть',share:'Поделиться вызовом',noRecord:'Сначала завершите заход в Moss Jump.',challengeTitle:'Вызов',footer:'Независимая браузерная аркада',hall:'Игровой зал',moves:'Управление',result:'Итог'},
en:{catalog:'Games',title:'Arcade in the moss',intro:'Three original games, quiet waters and orbital instruments. Pick a route and return for a new record.',explore:'Explore games',collection:'Game collection',count:'03 games',pondTag:'TACTICS / ENDLESS',orbitTag:'REFLEX / ENDLESS',jumpTag:'PLATFORMER / ENDLESS',pondDesc:'Guide the frog through currents, collect fireflies and deliver them to the flower.',orbitDesc:'Catch the moving point in the marked sector. Accurate hits build a streak.',jumpDesc:'Climb living platforms, collect lights and use an airborne boost.',play:'Play',record:'Best',challenge:'Challenge link',start:'Start',resume:'Resume',restart:'Restart',pause:'Pause',ready:'Ready to play?',paused:'Paused',won:'Victory',lost:'Run complete',score:'Score',time:'Time',best:'Best',actionPond:'Dash',actionOrbit:'Catch',actionJump:'Boost',pondHelp:'WASD / arrows to move. Tap or drag on the board. Space to dash.',orbitHelp:'Space or tap the field to catch the point in the marked sector.',jumpHelp:'A/D or ←→ to move. Tap or drag on the board. Space gives an airborne boost.',mute:'Mute sound',sound:'Enable sound',close:'Close',share:'Share challenge',noRecord:'Complete a Moss Jump run first.',challengeTitle:'Challenge',footer:'Independent browser arcade',hall:'Game hall',moves:'Controls',result:'Result'}};
const mem=new Map();
function read(k,d){try{return localStorage.getItem(k)??mem.get(k)??d}catch{return mem.get(k)??d}}
function save(k,v){mem.set(k,String(v));try{localStorage.setItem(k,String(v))}catch{}}
function num(v){let n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=1e9?n:0}
let lang=read('moss-lang','ru');if(!Object.hasOwn(words,lang))lang='ru';
let muted=read('moss-muted','1')!=='0',audio=null,lastTone=-10;
const t=k=>words[lang][k]||k,meta=window.MossMeta;
function beep(f=440,d=.08){if(muted)return;try{let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio??=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});let now=audio.currentTime;if(d<.06&&now-lastTone<.045)return;lastTone=now;let o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(.025,now);v.gain.exponentialRampToValueAtTime(.001,now+d);o.connect(v);v.connect(audio.destination);o.onended=()=>{o.disconnect();v.disconnect()};o.start();o.stop(now+d+.01)}catch{}}
function stopSound(){if(audio){audio.close().catch(()=>{});audio=null}lastTone=-10}
const games={pond:window.MossPond({beep,meta}),orbit:window.MossOrbit({beep,meta}),jump:window.MossJump({beep,meta})};
const titles={pond:'Pond Courier',orbit:'Orbit Bloom',jump:'Moss Jump'},dialog=$('gameDialog'),board=$('board'),ctx=board.getContext('2d');
let game='pond',mode='closed',raf=0,last=0,clock=0,runTime=0,previewAt=-1,settled=true,focus=null,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function record(k){return Math.max(num(read('moss-v3-best-'+k,'0')),k==='jump'&&meta.get().records.jump?.ghostMode==='vertical'?meta.get().records.jump.score:0)}
function size(c){let d=Math.min(3,devicePixelRatio||1),w=Math.max(1,Math.round(c.clientWidth*d)),h=Math.round(w*H/W);if(c.width!==w||c.height!==h){c.width=w;c.height=h}let g=c.getContext('2d');g.setTransform(w/W,0,0,h/H,0,0)}
function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.querySelectorAll('[data-lang]').forEach(e=>{e.classList.toggle('active',e.dataset.lang===lang);e.setAttribute('aria-pressed',String(e.dataset.lang===lang))});for(let k of Object.keys(games))$(k+'Record').textContent=t('record')+' · '+record(k);$('sound').textContent=muted?'♪ ×':'♪';$('gameSound').textContent=$('sound').textContent;for(let id of ['sound','gameSound'])$(id).setAttribute('aria-label',t(muted?'sound':'mute'));window.dispatchEvent(new Event('moss-language'));if(mode!=='closed')sync()}
function formatTime(t){let n=Math.max(0,Math.floor(t));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
let shownSecond=-1,lastAuto=0;
function sync(){let s=games[game].get();$('score').textContent=s.score;$('elapsed').textContent=formatTime(runTime);shownSecond=Math.floor(runTime);$('best').textContent=Math.max(record(game),s.bestScore||s.score);$('gameName').textContent=titles[game];$('help').textContent=t(game+'Help');$('action').textContent=t({pond:'actionPond',orbit:'actionOrbit',jump:'actionJump'}[game]);$('action').hidden=mode!=='playing';$('moveControls').hidden=mode!=='playing'||game==='orbit';$('moveControls').dataset.game=game;$('pause').hidden=mode!=='playing';$('shareRun').hidden=mode!=='end'||game!=='jump';$('shareRun').textContent=t('share');
 let o=$('overlay');o.hidden=mode==='playing';if(mode!=='playing'){$('overTitle').textContent=t(mode==='ready'?'ready':mode==='paused'?'paused':s.end==='won'?'won':'lost');$('overText').textContent=mode==='end'?t('result')+' · '+(s.bestScore||s.score)+' '+t('score')+' · '+formatTime(runTime)+' · '+(game==='pond'?s.deliveries:s.hits):t(game+'Help');$('resume').textContent=t(mode==='ready'?'start':mode==='paused'?'resume':'restart');$('restart').hidden=mode!=='paused';$('restart').textContent=t('restart')}}
function open(k){if(!games[k]||dialog.open||!window.MossPlayer.hasName())return;focus=document.activeElement;game=k;mode='ready';runTime=0;settled=true;games[k].reset();dialog.showModal();size(board);last=0;sync();$('resume').focus()}
function snapshot(){let s=games[game].get(),score=s.bestScore||s.score;save('moss-v3-best-'+game,Math.max(record(game),score));window.MossPlayer.progress(game,{...s,score},runTime);if(game==='jump')meta.record('jump',{score,time:runTime,ghostMode:'vertical'})}
function settle(){if(settled)return;settled=true;let s=games[game].get(),score=s.bestScore||s.score;save('moss-v3-best-'+game,Math.max(record(game),score));window.MossPlayer.finish(game,{...s,score},runTime);if(game==='jump')meta.record('jump',{score,time:runTime,build:[],ghostMode:'vertical'});}
function clear(){pointer=null;for(let g of Object.values(games))g.clear?.()}
function start(){settle();clear();games[game].reset();settled=false;mode='playing';runTime=0;lastAuto=0;last=0;sync();board.focus()}
function pause(){if(mode!=='playing')return;mode='paused';clear();stopSound();last=0;sync();$('resume').focus()}
function close(){settle();clear();stopSound();mode='closed';last=0;translate();focus?.focus();focus=null}
dialog.addEventListener('close',close);dialog.addEventListener('cancel',e=>{if(mode==='playing'){e.preventDefault();pause()}});
$('close').onclick=()=>dialog.close();$('pause').onclick=pause;$('resume').onclick=()=>{if(mode==='paused'){mode='playing';last=0;sync();board.focus()}else start()};$('restart').onclick=start;
$('action').onclick=()=>{if(mode==='playing'){games[game].input();sync();board.focus()}};
$('shareRun').onclick=()=>{let r=meta.get().records.jump;if(r)meta.share('jump',r)};
document.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{let r=meta.get().records.jump;if(r)meta.share('jump',r);else alert(t('noRecord'))});
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>open(b.dataset.game));
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save('moss-lang',lang);translate()});
function toggleSound(){muted=!muted;save('moss-muted',muted?'1':'0');if(muted)stopSound();else beep();translate()}
$('sound').onclick=toggleSound;$('gameSound').onclick=toggleSound;
const keyNames=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'];
document.addEventListener('keydown',e=>{if(!dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;if(mode==='playing'&&keyNames.includes(e.code)){e.preventDefault();if(!e.repeat){games[game].key?.(e.code,true);if(game==='orbit')sync()}}
 else if(mode==='playing'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat){games[game].input();sync()}}
 else if(mode==='playing'&&e.code==='KeyP'&&!e.repeat)pause()});
document.addEventListener('keyup',e=>{for(let g of Object.values(games))g.key?.(e.code,false)});
let pointer=null;
function point(e){let r=board.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
board.addEventListener('pointerdown',e=>{if(mode!=='playing')return;e.preventDefault();let [x,y]=point(e);games[game].tap(x,y);if(game!=='orbit'){pointer=e.pointerId;board.setPointerCapture(pointer)}sync()});
board.addEventListener('pointermove',e=>{if(mode==='playing'&&pointer===e.pointerId){let [x,y]=point(e);games[game].steer?.(x,y)}});
function release(e){if(pointer===e.pointerId)pointer=null}board.addEventListener('pointerup',release);board.addEventListener('pointercancel',e=>{if(pointer===e.pointerId)games[game].release?.();release(e)});board.addEventListener('lostpointercapture',release);
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{if(mode!=='playing')return;e.preventDefault();b.setPointerCapture(e.pointerId);games[game].key?.(k,true)});for(let n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>games[game].key?.(k,false));b.addEventListener('keydown',e=>{if(mode==='playing'&&['Space','Enter'].includes(e.code)){e.preventDefault();games[game].key?.(k,true)}});b.addEventListener('keyup',e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();games[game].key?.(k,false)}});});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)pause()});window.addEventListener('blur',()=>{clear();pause()});
window.addEventListener('storage',()=>translate());
function translateRecords(){for(let k of Object.keys(games))$(k+'Record').textContent=t('record')+' · '+record(k)}
const challenge=meta.challenge();if(challenge?.game==='jump'){$('challengeBanner').hidden=false;$('challengeText').textContent='Moss Jump · '+challenge.score+' pts · '+challenge.time+'s';$('challengePlay').onclick=()=>open('jump')}
const previews=Object.keys(games).map(k=>[$(k+'Preview'),games[k]]);
function resize(){previewAt=-1;for(let [c] of previews)size(c);if(dialog.open)size(board)}
let observer=new ResizeObserver(resize);for(let [c] of previews)observer.observe(c);observer.observe(board);
for(let g of Object.values(games))g.reset();resize();
function frame(ms){let dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;clock+=dt;
 if(!document.hidden){if(!dialog.open&&(previewAt<0||(!reduced&&clock-previewAt>.045))){for(let [c,g] of previews)g.draw(c.getContext('2d'),reduced?0:clock,0,true);previewAt=clock}
 if(dialog.open){let g=games[game],s=g.get();if(mode==='playing'){runTime+=dt;let before=s.score;g.update(dt);if(!s.end&&runTime-lastAuto>=5){lastAuto=runTime;snapshot()}if(Math.floor(runTime)!==shownSecond){shownSecond=Math.floor(runTime);$('elapsed').textContent=formatTime(runTime)}if(s.end){mode='end';settle();stopSound();sync()}else if(before!==s.score)sync()}g.draw(ctx,runTime,mode==='playing'?dt:0)}}
 raf=requestAnimationFrame(frame)}
const ver=document.querySelector('meta[name="mossbit-version"]'),build=document.querySelector('meta[name="mossbit-build"]');$('version').textContent='v'+ver.content+' · '+build.content;
translate();raf=requestAnimationFrame(frame);
window.addEventListener('pagehide',()=>{if(mode==='playing')pause();settle();cancelAnimationFrame(raf);stopSound()});
window.addEventListener('pageshow',e=>{if(e.persisted){last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}});
})();
