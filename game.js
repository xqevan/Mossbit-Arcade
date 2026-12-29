(() => {
'use strict';
const $=id=>document.getElementById(id),W=800,H=480;
const words={
ru:{catalog:'Каталог',title:'Аркада в глубине мха',intro:'Три авторские игры, тихие заводи и орбиты. Выбирай маршрут и возвращайся за новым рекордом.',explore:'Выбрать игру',collection:'Игровая коллекция',count:'03 игры',pondTag:'ТАКТИКА / БЕСКОНЕЧНО',orbitTag:'РЕАКЦИЯ / БЕСКОНЕЧНО',jumpTag:'ПЛАТФОРМЕР / БЕСКОНЕЧНО',pondDesc:'Доставь светлячка. Камыши против.',orbitDesc:'Поймай точку, пока она не сбежала.',jumpDesc:'Выше, жаба! Платформы ждут.',play:'Играть',record:'Рекорд',challenge:'Вызов по ссылке',start:'Начать',resume:'Продолжить',restart:'Заново',pause:'Пауза',ready:'Готов к игре?',paused:'Пауза',won:'Победа',lost:'Заход завершён',score:'Очки',time:'Время',best:'Рекорд',actionPond:'Рывок',actionOrbit:'Поймать',actionJump:'Рывок вверх',pondHelp:'WASD / стрелки — движение. На поле можно нажимать и вести пальцем. Пробел — рывок.',orbitHelp:'Пробел или нажатие на поле — поймать точку в светлом секторе.',jumpHelp:'A/D или ←→ — движение. Нажимай на поле или веди пальцем. Пробел — воздушный рывок.',mute:'Выключить звук',sound:'Включить звук',close:'Закрыть',share:'Поделиться вызовом',noRecord:'Сначала завершите заход в Pepe Jump.',challengeTitle:'Вызов',footer:'Независимая браузерная аркада',hall:'Игровой зал',moves:'Управление',result:'Итог'},
en:{catalog:'Games',title:'Arcade in the moss',intro:'Three original games, quiet waters and orbital instruments. Pick a route and return for a new record.',explore:'Explore games',collection:'Game collection',count:'03 games',pondTag:'TACTICS / ENDLESS',orbitTag:'REFLEX / ENDLESS',jumpTag:'PLATFORMER / ENDLESS',pondDesc:'Deliver a firefly. The reeds disagree.',orbitDesc:'Catch the point before it gets away.',jumpDesc:'Higher, frog! Platforms await.',play:'Play',record:'Best',challenge:'Challenge link',start:'Start',resume:'Resume',restart:'Restart',pause:'Pause',ready:'Ready to play?',paused:'Paused',won:'Victory',lost:'Run complete',score:'Score',time:'Time',best:'Best',actionPond:'Dash',actionOrbit:'Catch',actionJump:'Boost',pondHelp:'WASD / arrows to move. Tap or drag on the board. Space to dash.',orbitHelp:'Space or tap the field to catch the point in the marked sector.',jumpHelp:'A/D or ←→ to move. Tap or drag on the board. Space gives an airborne boost.',mute:'Mute sound',sound:'Enable sound',close:'Close',share:'Share challenge',noRecord:'Complete a Pepe Jump run first.',challengeTitle:'Challenge',footer:'Independent browser arcade',hall:'Game hall',moves:'Controls',result:'Result'}};
Object.assign(words.ru,{heroCollection:'Игры в коллекции',mascotLabel:'Маскот портала',title:'Аркада Pepe',intro:'Три бесконечные игры, личные рекорды и достижения. Выбирай игру и возвращайся за новым результатом.',newRecord:'Новый рекорд!',previous:'Было',recordLive:'Выше рекорда'});Object.assign(words.en,{heroCollection:'Games in collection',mascotLabel:'Portal mascot',title:'Pepe Arcade',intro:'Three endless games, personal bests and achievements. Pick a game and come back for a new score.',newRecord:'New record!',previous:'Previous',recordLive:'Record pace'});
Object.assign(words.ru,{actionFly:'Язык',flyHelp:'Нажимай на мух или целься стрелками и жми пробел. Берегись ос!',flyIntro:'Лови мух языком. Осы забирают жизни, золотые мухи включают бешенство. Каждую минуту прилетает босс!',never:'Ещё не играл',flyTag:'РЕАКЦИЯ / БЕСКОНЕЧНО',flyDesc:'Лови мух. Осам скажи «нет».'});
Object.assign(words.en,{actionFly:'Tongue',flyHelp:'Tap flies, or aim with arrows and press Space. Avoid wasps!',flyIntro:'Catch flies with your tongue. Wasps cost lives, gold flies trigger frenzy. A boss arrives every minute!',never:'Not played yet',flyTag:'REFLEX / ENDLESS',flyDesc:'Catch flies. Tell wasps no.'});
Object.assign(words.ru,{flyIntro:'Нажимай на мух. Осы забирают жизни, паутина замедляет язык. Каждые 8–30 секунд выбирай усиление. В приключении победи 10 боссов.',flyHelp:'Нажми на муху или целься стрелками и жми пробел. На геймпаде — стик и A, пауза — B.'});
Object.assign(words.en,{flyIntro:'Tap flies. Wasps cost lives and webs slow your tongue. Pick upgrades as events arrive. Beat 10 bosses in Adventure.',flyHelp:'Tap a fly, or aim with arrows and press Space. On a gamepad use the stick and A, B to pause.'});
Object.assign(words.ru,{settings:'Настройки'});Object.assign(words.en,{settings:'Settings'});
Object.assign(words.ru,{pondHelp:'WASD / стрелки или веди пальцем. Пробел — рывок. Забери лодку у нижнего левого края. Доставки прогоняют цаплю.',
 orbitHelp:'↑↓ или касание кольца — сменить орбиту. Пробел / кнопка — поймать точку в зелёном секторе.',
 jumpHelp:'A/D или веди пальцем. Пробел — джетпак. Заряд восстанавливается при посадке. Пройди кольца стража.'});
Object.assign(words.en,{pondHelp:'WASD / arrows or drag to move. Space dashes. Board the skiff at bottom left. Deliver to drive off the heron.',
 orbitHelp:'↑↓ or tap a ring to switch orbit. Space / Catch when the point enters the green sector.',
 jumpHelp:'A/D or drag to move. Space fires the jetpack. Land to refill. Pass through the guardian’s gates.'});
const mem=new Map();
function read(k,d){try{return localStorage.getItem(k)??mem.get(k)??d}catch{return mem.get(k)??d}}
function save(k,v){mem.set(k,String(v));try{localStorage.setItem(k,String(v))}catch{}}
function num(v){let n=Number(v);return Number.isSafeInteger(n)&&n>=0&&n<=1e9?n:0}
let lang=read('moss-lang','ru');if(!Object.hasOwn(words,lang))lang='ru';
let muted=read('moss-muted','1')!=='0';
const driver=new PepeEngine.FrameDriver(),engineAudio=new PepeEngine.Audio();
engineAudio.setMuted(muted);
const t=k=>words[lang][k]||k,meta=window.PepeMeta;
function beep(f=440,d=.08){engineAudio.tone(f,d)}
function stopSound(){engineAudio.stop()}
const games={pond:window.PepePond({beep,meta}),orbit:window.PepeOrbit({beep,meta}),jump:window.PepeJump({beep,meta}),fly:window.PepeFly({beep:(f,d)=>engineAudio.tone(f,d)})};
const titles={pond:'Pond Courier',orbit:'Orbit Bloom',jump:'Pepe Jump',fly:'Fly Catcher'},dialog=$('gameDialog'),board=$('board'),ctx=board.getContext('2d');
let game='pond',mode='closed',raf=0,last=0,clock=0,runTime=0,previewAt=-1,settled=true,focus=null,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function record(k){return window.PepeStore.best(k)}
function size(c){if(c===board){PepeEngine.Surface.resize(c,W,H,PepeEngine.Quality.level===2?1:PepeEngine.Quality.level===1?1.5:2.5);return}let d=Math.min(c===board?2.5:1.5,devicePixelRatio||1),w=Math.max(1,Math.round(c.clientWidth*d)),h=Math.max(1,Math.round(c.clientHeight*d));if(c.width!==w||c.height!==h){c.width=w;c.height=h}let g=c.getContext('2d');g.setTransform(w/W,0,0,h/H,0,0)}
function translate(){settingsLabel();document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.querySelectorAll('[data-lang]').forEach(e=>{e.classList.toggle('active',e.dataset.lang===lang);e.setAttribute('aria-pressed',String(e.dataset.lang===lang))});for(let k of Object.keys(games))$(k+'Record').textContent=window.PepeStore.top(k).length?String(record(k)):t('never');$('sound').innerHTML=muted?'&#9834; ×':'&#9834;';$('gameSound').textContent=$('sound').textContent;for(let id of ['sound','gameSound'])$(id).setAttribute('aria-label',t(muted?'sound':'mute'));window.dispatchEvent(new Event('pepe-language'));if(mode!=='closed')sync()}
function formatTime(t){let n=Math.max(0,Math.floor(t));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function settingsLabel(){ $('gameSettingsOpen').setAttribute('aria-label',t('settings')) }
let shownSecond=-1,lastAuto=0,runBaseline=0,recordResult=null,boardDirty=true,shownPoints=0,lastToast=0;const padInput=new PepeEngine.BufferInput();
function flyUI(){PepeFlyUI.sync(games.fly,game,mode,lang,v=>{games.fly.setMode(v);games.fly.reset();sync()},v=>{games.fly.choose(v);sync();board.focus()})}
function flyHud(){if(game==='fly')$('flyHud').textContent=PepeFlyUI.hud(games.fly.get(),lang)}
function sync(){boardDirty=true;debugUI();flyUI();let s=games[game].get();if(mode==='playing'&&s.score>shownPoints&&performance.now()-lastToast>230){const combo=s.streak||s.chain||s.rhythm||s.combo||0;PepeEngine.Toast('+'+(s.score-shownPoints)+(combo>1?' · ×'+combo:''));lastToast=performance.now()}shownPoints=s.score;$('recordLive').hidden=mode!=='playing'||currentScore()<=runBaseline;$('score').textContent=s.score;$('elapsed').textContent=formatTime(runTime);shownSecond=Math.floor(runTime);$('best').textContent=Math.max(record(game),s.bestScore||s.score);$('gameName').textContent=titles[game];$('help').textContent=t(game+'Help');$('action').textContent=t({pond:'actionPond',orbit:'actionOrbit',jump:'actionJump',fly:'actionFly'}[game]);$('action').hidden=mode!=='playing';$('moveControls').hidden=mode!=='playing'||game==='orbit'||game==='fly';$('moveControls').dataset.game=game;$('pause').hidden=mode!=='playing';$('shareRun').hidden=mode!=='end'||game!=='jump';$('shareRun').textContent=t('share');
 $('flyHud').hidden=game!=='fly';flyHud();let o=$('overlay');o.hidden=mode==='playing';let celebrate=mode==='end'&&!!recordResult;o.classList.toggle('recordMode',celebrate);$('recordCelebration').hidden=!celebrate;if(celebrate){$('recordValue').textContent=recordResult.score.toLocaleString(lang);$('recordDelta').textContent='+'+(recordResult.score-recordResult.previous).toLocaleString(lang)+' · '+t('previous')+' '+recordResult.previous.toLocaleString(lang)}if(mode!=='playing'){$('overTitle').textContent=t(mode==='ready'?'ready':mode==='paused'?'paused':celebrate?'newRecord':s.end==='won'?'won':'lost');$('overText').textContent=mode==='end'?t('result')+' · '+(s.bestScore||s.score)+' '+t('score')+' · '+formatTime(runTime)+' · '+(game==='pond'?s.deliveries:s.hits):t(mode==='ready'&&game==='fly'?'flyIntro':game+'Help');$('resume').textContent=t(mode==='ready'?'start':mode==='paused'?'resume':'restart');$('restart').hidden=mode!=='paused';$('restart').textContent=t('restart')}}
let pendingGame=null;
function open(k){if(!games[k]||dialog.open)return;if(!window.PepePlayer.hasName()){pendingGame=k;window.PepePlayer.show();return}focus=document.activeElement;game=k;dialog.classList.toggle('flyGame',k==='fly');mode='ready';recordResult=null;runTime=0;settled=true;games[k].reset();dialog.showModal();size(board);last=0;sync();$('resume').focus()}
window.addEventListener('pepe-profile-ready',()=>{if(pendingGame){let k=pendingGame;pendingGame=null;open(k)}});
$('profileDialog').addEventListener('close',()=>{if(!window.PepePlayer.hasName())pendingGame=null});
function snapshot(){let s=games[game].get(),score=s.bestScore||s.score;window.PepePlayer.progress(game,{...s,score},runTime);if(game==='jump')meta.record('jump',{score,time:runTime,ghostMode:'vertical'})}
function settle(){if(settled)return;settled=true;let s=games[game].get(),score=s.bestScore||s.score;PepeEngine.Progress.add(game,score,runTime);window.PepeProgress.complete(game,score,runTime);if(game==='fly')PepeEngine.Runs.save(s.mode,score);window.PepePlayer.finish(game,{...s,score},runTime);if(game==='jump')meta.record('jump',{score,time:runTime,build:[],ghostMode:'vertical'});}
function currentScore(){let s=games[game].get();return s.bestScore||s.score}
function improved(){return !settled&&currentScore()>runBaseline}
function finishView(){let score=currentScore();recordResult=score>runBaseline?{score,previous:runBaseline}:null;mode='end';clear();settle();stopSound();sync();if(recordResult)beep(740,.18);$('resume').focus()}
function requestClose(){if((mode==='playing'||mode==='paused')&&improved())finishView();else dialog.close()}
function clear(){pointer=null;padInput.clear();for(let g of Object.values(games))g.clear?.()}
function start(){settle();shownPoints=0;lastToast=0;clear();games[game].reset();runBaseline=record(game);recordResult=null;settled=false;mode='playing';runTime=0;lastAuto=0;last=0;sync();board.focus()}
function pause(){if(mode!=='playing')return;mode='paused';games[game].pause?.();clear();stopSound();last=0;sync();$('resume').focus()}
function close(){settle();clear();stopSound();mode='closed';last=0;translate();focus?.focus();focus=null}
dialog.addEventListener('close',close);dialog.addEventListener('cancel',e=>{if(mode==='playing'){e.preventDefault();pause()}else if(mode==='paused'&&improved()){e.preventDefault();finishView()}});
$('close').onclick=requestClose;$('pause').onclick=pause;$('resume').onclick=()=>{if(mode==='paused'){mode='playing';games[game].resume?.();last=0;sync();board.focus()}else start()};$('restart').onclick=()=>{start()};
$('action').onclick=()=>{if(mode==='playing'){games[game].input();sync();board.focus()}};
$('shareRun').onclick=()=>{let r=meta.get().records.jump;if(r)meta.share('jump',r)};
document.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{let r=meta.get().records.jump;if(r)meta.share('jump',r);else alert(t('noRecord'))});
document.querySelectorAll('button[data-game]').forEach(b=>b.onclick=()=>open(b.dataset.game));
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save('moss-lang',lang);translate()});
function toggleSound(){muted=!muted;engineAudio.setMuted(muted);save('moss-muted',muted?'1':'0');if(muted)stopSound();else beep();translate()}
$('sound').onclick=toggleSound;$('gameSound').onclick=toggleSound;
window.addEventListener('pepe-portal-click',()=>beep(380,.035));
$('gameSettingsOpen').onclick=()=>{if(mode==='playing')pause();$('settingsOpen').click()};
function debugUI(){
  const on=PepeEngine.Debug.enabled,active=mode!=='closed';
  $('engineDebugToggle').hidden=!active;
  $('engineDebugToggle').textContent=lang==='ru'?'Отладка':'Debug';
  $('engineDebugToggle').setAttribute('aria-pressed',String(on));
  $('engineDebug').hidden=!active||!on;
  if(active&&on)$('engineDebug').textContent=(lang==='ru'?'FPS · границы столкновений':'FPS · collision bounds')+' · '+driver.fps;
}
function toggleDebug(){PepeEngine.Debug.toggle();debugUI();boardDirty=true}
$('engineDebugToggle').onclick=toggleDebug;
document.addEventListener('keydown',e=>{if(e.code==='F3'&&dialog.open){e.preventDefault();toggleDebug()}});
const keyNames=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'];
document.addEventListener('keydown',e=>{if(!dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;if(mode==='playing'&&keyNames.includes(e.code)){e.preventDefault();if(!e.repeat||game==='fly'){games[game].key?.(e.code,true);if(game==='orbit')sync()}}
 else if(mode==='playing'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat){games[game].input();sync()}}
 else if(mode==='playing'&&e.code==='KeyP'&&!e.repeat)pause()});
document.addEventListener('keyup',e=>{for(let g of Object.values(games))g.key?.(e.code,false)});
let pointer=null;
function point(e){const p=PepeEngine.Surface.point(board,e,W,H);return [p.x,p.y]}
board.addEventListener('pointerdown',e=>{if(mode!=='playing')return;e.preventDefault();let [x,y]=point(e);games[game].tap(x,y);if(game!=='orbit'&&game!=='fly'){pointer=e.pointerId;board.setPointerCapture(pointer)}sync()});
board.addEventListener('pointermove',e=>{if(mode==='playing'&&(game==='fly'&&e.pointerType==='mouse'||pointer===e.pointerId)){let [x,y]=point(e);games[game].steer?.(x,y)}});
function release(e){if(pointer===e.pointerId)pointer=null}board.addEventListener('pointerup',release);board.addEventListener('pointercancel',e=>{if(pointer===e.pointerId)games[game].release?.();release(e)});board.addEventListener('lostpointercapture',release);
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{if(mode!=='playing')return;e.preventDefault();b.setPointerCapture(e.pointerId);games[game].key?.(k,true)});for(let n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>games[game].key?.(k,false));b.addEventListener('keydown',e=>{if(mode==='playing'&&['Space','Enter'].includes(e.code)){e.preventDefault();games[game].key?.(k,true)}});b.addEventListener('keyup',e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();games[game].key?.(k,false)}});});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)pause()});window.addEventListener('blur',()=>{clear();pause()});
window.addEventListener('storage',()=>translate());
function translateRecords(){for(let k of Object.keys(games))$(k+'Record').textContent=window.PepeStore.top(k).length?String(record(k)):t('never')}
const challenge=meta.challenge();if(challenge?.game==='jump'){$('challengeBanner').hidden=false;$('challengeText').textContent='Pepe Jump · '+challenge.score+' pts · '+challenge.time+'s';$('challengePlay').onclick=()=>open('jump')}
const previews=[];
const visiblePreviews=new Set();
let previewObserver=null;if('IntersectionObserver' in window){previewObserver=new IntersectionObserver(entries=>{for(let e of entries){if(e.isIntersecting)visiblePreviews.add(e.target);else visiblePreviews.delete(e.target)}previewAt=-1},{rootMargin:'80px'});for(let [c] of previews)previewObserver.observe(c)}else for(let [c] of previews)visiblePreviews.add(c);
function resize(){boardDirty=true;previewAt=-1;for(let [c] of previews)size(c);if(dialog.open)size(board)}
window.addEventListener('pepe-quality',()=>{resize();boardDirty=true});
let observer=new ResizeObserver(resize);for(let [c] of previews)observer.observe(c);observer.observe(board);
for(let g of Object.values(games))g.reset();resize();
let debugFps=-1;
function frame(ms){if(last)PepeEngine.sampleFrame(ms-last);let dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;clock+=dt;
 if(!document.hidden){
  if($('engineSettings').open)PepeEngine.Portal.navigate($('engineSettings'),dt);
  else if(!dialog.open)PepeEngine.Portal.navigate(document.querySelector('dialog[open]')||document,dt);
  else if(mode!=='playing')PepeEngine.Portal.navigate(dialog,dt);
  else if(game==='fly'&&games.fly.scene()==='choice')PepeEngine.Portal.navigate($('flyChoice'),dt);
 }
 if(!document.hidden){if(!dialog.open&&!$('profileDialog').open&&(previewAt<0||(!reduced&&clock-previewAt>.085))){for(let [c,g] of previews)if(visiblePreviews.has(c))g.draw(c.getContext('2d'),reduced?0:clock,0,true);previewAt=clock}
 if(dialog.open){let g=games[game],s=g.get();if(mode==='playing'){if(g.scene()==='playing'){engineAudio.setMix(game==='fly'?Math.min(1,Math.max(runTime/120,(3-s.life)/3,s.boss?1:0)):.15,game==='fly'&&!!s.boss);engineAudio.music(dt);if(game==='fly'){const pad=padInput.gamepad();padInput.poll(dt);if(pad&&(pad.x||pad.y))g.steer(400+pad.x*350,382+(pad.y<-.2?pad.y:-.7)*350);if(padInput.take('pause'))pause();else if(padInput.take('fire'))g.input()}}if(PepeEngine.Debug.enabled&&debugFps!==driver.fps){debugFps=driver.fps;debugUI()}if(g.scene()==='playing')runTime+=dt;let before=s.score;g.update(dt);if(game==='fly'){flyHud();flyUI()}if(!s.end&&runTime-lastAuto>=5){lastAuto=runTime;snapshot()}if(Math.floor(runTime)!==shownSecond){shownSecond=Math.floor(runTime);$('elapsed').textContent=formatTime(runTime)}if(s.end){finishView()}else if(before!==s.score)sync()}if(mode==='playing'||boardDirty){g.draw(ctx,runTime,mode==='playing'?dt:0);boardDirty=false}}}
 raf=driver.request(frame)}
const ver=document.querySelector('meta[name="pepe-version"]'),build=document.querySelector('meta[name="pepe-build"]');$('version').textContent='v'+ver.content+' · '+build.content;
translate();raf=driver.request(frame);
window.addEventListener('pagehide',()=>{if(mode==='playing')pause();settle();driver.cancel(raf);stopSound()});
window.addEventListener('pageshow',e=>{if(e.persisted){last=0;driver.cancel(raf);raf=driver.request(frame)}});
})();

