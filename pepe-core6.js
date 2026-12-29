/* PepeEngine 6: shared runtime for the portal and games. */
(() => {
 'use strict';
 const E=window.PepeEngine,clamp=E.clamp;
 const key='pepe-engine-settings-v6',system=matchMedia('(prefers-reduced-motion: reduce)');
 let settings={volume:.65,effects:!system.matches},stored;
 try{stored=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 if(stored){if(Number.isFinite(stored.volume))settings.volume=clamp(stored.volume,0,1);if(typeof stored.effects==='boolean')settings.effects=stored.effects}
 const Settings={get:()=>({...settings}),set(v){
  if(Number.isFinite(v.volume))settings.volume=clamp(v.volume,0,1);
  if(typeof v.effects==='boolean')settings.effects=v.effects;
  try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
  document.documentElement.classList.toggle('no-juice',!settings.effects);
  window.dispatchEvent(new Event('pepe-engine-settings'));
 }};
 Settings.set({});
 class Pool {
  constructor(create,reset,capacity=128){this.create=create;this.reset=reset;this.capacity=capacity;this.free=[];this.live=[]}
  take(values){const o=this.free.pop()||this.create();this.reset(o,values);this.live.push(o);return o}
  release(i){const o=this.live[i];this.live[i]=this.live[this.live.length-1];this.live.pop();if(this.free.length<this.capacity)this.free.push(o)}
  clear(){while(this.live.length)this.release(this.live.length-1)}
 }
 class Timeline {
  constructor(){this.events=[];this.time=0}
  at(time,fn){this.events.push({time,fn});this.events.sort((a,b)=>a.time-b.time);return this}
  step(dt){this.time+=dt;while(this.events.length&&this.events[0].time<=this.time+1e-8)this.events.shift().fn(this.time)}
  reset(){this.time=0;this.events.length=0}
 }
 class Director {
  constructor(seed=1){this.seed=seed>>>0;this.time=0;this.next=8;this.region=0;this.event=0;this.boss=0}
  random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
  step(dt,emit){
   this.time+=dt;
   if(this.time>=this.next){this.event++;emit('event',this.event);this.next+=20+this.random()*10}
   const region=Math.floor(this.time/120);
   if(region>this.region){this.region=region;this.boss++;emit('region',region);emit('boss',this.boss)}
  }
 }
 class Juice {
  constructor(){this.hit=0;this.slow=0;this.shake=0;this.zoom=0;this.t=0}
  impact(n=1){if(!settings.effects||system.matches)return;this.hit=Math.max(this.hit,.025*n);this.shake=Math.max(this.shake,2*n);this.zoom=Math.max(this.zoom,.012*n)}
  slowFor(t=.5){if(settings.effects&&!system.matches)this.slow=Math.max(this.slow,t)}
  step(dt){this.t+=dt;this.hit=Math.max(0,this.hit-dt);this.slow=Math.max(0,this.slow-dt);this.shake=Math.max(0,this.shake-dt*24);this.zoom=Math.max(0,this.zoom-dt*.08)}
  scale(){return !settings.effects||system.matches?1:this.hit>0?.12:this.slow>0?.55:1}
  camera(g,w,h){if(!settings.effects||system.matches)return;const z=1+this.zoom;g.translate(w/2+Math.sin(this.t*83)*this.shake,h/2+Math.cos(this.t*69)*this.shake*.6);g.rotate(Math.sin(this.t*37)*this.shake*.0015);g.scale(z,z);g.translate(-w/2,-h/2)}
 }
 class BufferInput {
  constructor(){this.queue=[];this.held=new Set;this.padButtons=[]}
  press(action){if(!this.held.has(action)){this.held.add(action);this.queue.push({action,age:0})}}
  up(action){this.held.delete(action)}
  poll(dt){for(const q of this.queue)q.age+=dt;this.queue=this.queue.filter(q=>q.age<.18)}
  take(action){const i=this.queue.findIndex(q=>q.action===action);if(i<0)return false;this.queue.splice(i,1);return true}
  gamepad(){
   let p=null;try{p=navigator.getGamepads?.()[0]}catch{}
   const buttons=p?[!!p.buttons[0]?.pressed,!!p.buttons[1]?.pressed]:[false,false];
   ['fire','pause'].forEach((a,i)=>{if(buttons[i]&&!this.padButtons[i])this.queue.push({action:a,age:0})});
   this.padButtons=buttons;return p?{x:Math.abs(p.axes[0])>.2?p.axes[0]:0,y:Math.abs(p.axes[1])>.2?p.axes[1]:0}:null;
  }
  clear(){this.queue.length=0;this.held.clear();this.padButtons=[]}
 }
 // One RAF for both the game shell and portal. Requests are one-shot.
 class SharedFrames {
  constructor(){this.jobs=new Map;this.next=1;this.raf=0;this.run=this.run.bind(this)}
  request(fn){const id=this.next++;this.jobs.set(id,fn);if(!this.raf)this.raf=requestAnimationFrame(this.run);return id}
  cancel(id){this.jobs.delete(id);if(!this.jobs.size&&this.raf){cancelAnimationFrame(this.raf);this.raf=0}}
  run(t){this.raf=0;const jobs=[...this.jobs];this.jobs.clear();for(const [,fn] of jobs)fn(t);if(this.jobs.size&&!this.raf)this.raf=requestAnimationFrame(this.run)}
 }
 const frames=new SharedFrames();
 E.FrameDriver.prototype.request=function(fn){return frames.request(ms=>{
  if(this.last){this.since+=ms-this.last;this.frames++;if(this.since>=500){this.fps=Math.round(this.frames*1000/this.since);this.since=0;this.frames=0}}
  this.last=ms;fn(ms)
 })};
 E.FrameDriver.prototype.cancel=function(id){frames.cancel(id);this.last=0;this.since=0;this.frames=0};
 class Portal {
  static navigate(root,dt){
   let p=null;try{p=navigator.getGamepads?.()[0]}catch{}
   if(!p){this.padState=null;return}
   const old=this.padState||{dir:0,wait:0,a:false,b:false};
   const y=p.axes[1]||0,x=p.axes[0]||0;
   const dir=p.buttons[12]?.pressed||p.buttons[14]?.pressed||y<-.6||x<-.6?-1:
    p.buttons[13]?.pressed||p.buttons[15]?.pressed||y>.6||x>.6?1:0;
   const a=!!p.buttons[0]?.pressed,b=!!p.buttons[1]?.pressed;
   old.wait-=dt;
   const items=[...root.querySelectorAll('button:not(:disabled),a[href]')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]'));
   if(dir&&(dir!==old.dir||old.wait<=0)&&items.length){
    const i=items.indexOf(document.activeElement);
    items[(i<0?(dir>0?0:items.length-1):(i+dir+items.length)%items.length)].focus();old.wait=.22
   }
   if(a&&!old.a&&items.includes(document.activeElement))document.activeElement.click();
   if(b&&!old.b){
    const close=root.querySelector('#close,#settingsClose,#shopClose,#profileClose');if(close)close.click()
   }
   Object.assign(old,{dir,a,b});this.padState=old
  }
  static mount(){
   const reduced=()=>!settings.effects||system.matches;
   let portalJob=0,last=0,previews=[],visible=new Set();
   const previewObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}
   }):null;
   function bindPreviews(){
    previews=[];
    for(const el of document.querySelectorAll('[data-scene]')){
     if(previewObserver)previewObserver.observe(el);else visible.add(el);
     const animations=reduced()?[]:(el.getAnimations?.({subtree:true})||[]);
     for(const a of animations){a.pause();a.currentTime=0}
     previews.push({el,animations})
    }
   }
   bindPreviews();
   function pulse(t){
    portalJob=0;if(document.hidden||reduced())return;
    if(t-last>45){last=t;document.documentElement.style.setProperty('--hall-beat',String((Math.sin(t*.003)+1)/2));
     if(!gameDialog.open)for(const p of previews)if(visible.has(p.el))for(const a of p.animations)a.currentTime=t%600000
    }
    portalJob=frames.request(pulse)
   }
   function wake(){if(!portalJob&&!document.hidden&&!reduced())portalJob=frames.request(pulse)}
   document.addEventListener('visibilitychange',wake);
   window.addEventListener('pepe-engine-settings',()=>{bindPreviews();wake()});
   system.addEventListener?.('change',()=>{bindPreviews();wake()});wake();
   const gameDialog=document.getElementById('gameDialog');
   new MutationObserver(()=>{
    if(gameDialog.open&&!reduced()){
     gameDialog.classList.remove('engineEntry');void gameDialog.offsetWidth;gameDialog.classList.add('engineEntry')
    }else gameDialog.classList.remove('engineEntry')
   }).observe(gameDialog,{attributes:true,attributeFilter:['open']});
   let pointer=null,job=0;
   function eyes(){job=0;const host=document.getElementById('host'),p=document.getElementById('pupils');if(!host||!p)return;
    const r=host.getBoundingClientRect(),dx=pointer&&!reduced()?clamp((pointer.x-r.left-r.width/2)/Math.max(1,r.width)*8,-8,8):0,dy=pointer&&!reduced()?clamp((pointer.y-r.top-r.height/2)/Math.max(1,r.height)*5,-5,5):0;
    p.setAttribute('transform','translate('+Math.round(dx)+' '+Math.round(dy)+')')
   }
   const move=e=>{pointer={x:e.clientX,y:e.clientY};if(!job)job=frames.request(eyes)};
   document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerdown',move,{passive:true});
   document.addEventListener('pointerleave',()=>{pointer=null;eyes()});
   document.addEventListener('pointerover',e=>{
    const card=e.target.closest('.cabinet');if(!card||e.pointerType!=='mouse'||reduced()||e.relatedTarget instanceof Node&&card.contains(e.relatedTarget))return;
    const coin=document.createElement('span');coin.className='coinBurst';coin.setAttribute('aria-hidden','true');card.append(coin);setTimeout(()=>coin.remove(),700)
   });
   document.addEventListener('click',e=>{
    const b=e.target.closest('button,a');if(!b)return;
    if(!gameDialog.open)window.dispatchEvent(new Event('pepe-portal-click'));
    if(reduced())return;
    b.classList.remove('enginePress');void b.offsetWidth;b.classList.add('enginePress');
   });
   document.addEventListener('animationend',e=>{if(e.animationName==='enginePress')e.target.classList.remove('enginePress')});
   const dialog=document.getElementById('engineSettings');
   document.getElementById('settingsOpen').onclick=()=>{const s=Settings.get();document.getElementById('volume').value=Math.round(s.volume*100);document.getElementById('effects').checked=s.effects;dialog.showModal()};
   document.getElementById('settingsClose').onclick=()=>dialog.close();
   document.getElementById('volume').oninput=e=>Settings.set({volume:Number(e.target.value)/100});
   document.getElementById('effects').onchange=e=>Settings.set({effects:e.target.checked});
   const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('engineVisible');observer.unobserve(e.target)}
   },{threshold:.08}):null;
   if(observer)document.querySelectorAll('.extraPanel').forEach(el=>{el.classList.add('engineReveal');observer.observe(el)});
  }
 }
 E.Audio.prototype.setMix=function(danger=0,boss=false){this.danger=clamp(danger,0,1);this.boss=!!boss};
 const tone=E.Audio.prototype.tone;
 E.Audio.prototype.tone=function(f,d,v=.025,type='triangle'){if(settings.volume>0)tone.call(this,f,d,v*settings.volume,type)};
 E.Audio.prototype.music=function(dt){
  if(this.muted)return;this.wait-=dt;if(this.wait>0)return;
  const seq=this.boss?[110,165,131,196,110,220,147,165]:[220,0,330,0,262,330,392,0,196,0,294,0,247,294,330,0];
  const n=seq[this.beat++%seq.length];if(n)this.tone(n,.15,.014,'triangle');
  if(this.danger>.45&&this.beat%2===0)this.tone(this.boss?73:110,.08,.012,'sine');
  this.wait=.24-this.danger*.07;
 };
 Object.assign(E,{Settings,Pool,Timeline,Director,Juice,BufferInput,frames,Portal,version:'6.0.0'});
})();
