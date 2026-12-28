// Run with: node check.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const html=read('index.html'), ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
for(const [,file] of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert.ok(fs.existsSync(path.join(__dirname,file)),file);
for(const f of ['meta.js','profile.js','pond.js','orbit.js','jump.js','game.js'])new vm.Script(read(f),{filename:f});
const storage=new Map(),events={},elements={};
const gradient={addColorStop(){}};
const canvas=new Proxy({}, {get(o,k){return o[k]??(String(k).includes('Gradient')?()=>gradient:()=>{})},set(o,k,v){o[k]=v;return true}});
function element(id){
 assert.ok(ids.has(id),'Missing element '+id);
 return elements[id]??={id,open:false,hidden:false,value:'',clientWidth:800,dataset:{},style:{},classList:{toggle(){}},
  setAttribute(){},addEventListener(n,f){this['on_'+n]=f},showModal(){this.open=true},close(){this.open=false;this.on_close?.()},
  focus(){},replaceChildren(){},append(){},getContext(){return canvas},getBoundingClientRect(){return {left:0,top:0,width:800,height:480}},setPointerCapture(){}};
}
const body={append(){}};
const doc={documentElement:{lang:'ru'},body,hidden:false,activeElement:{focus(){}},getElementById:element,
 createElement:()=>({append(){}}),querySelector:s=>({content:s.includes('version')?'3.3.0':'2026-12-28'}),
 querySelectorAll:()=>[],addEventListener(n,f){this['on_'+n]=f}};
const box={document:doc,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},
 location:{href:'https://example.test/'},URL,atob,btoa,console,Math,Date,Map,Set,Number,JSON,
 Event:class{constructor(type){this.type=type}},devicePixelRatio:2,matchMedia:()=>({matches:false}),
 ResizeObserver:class{observe(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){},
 addEventListener(n,f){(events[n]??=[]).push(f)},dispatchEvent(e){for(let f of events[e.type]??[])f(e)},
 setTimeout:()=>1,clearTimeout(){},navigator:{clipboard:{writeText:async()=>{}}},prompt(){},alert(){}};
box.window=box;vm.createContext(box);
for(const f of ['meta.js','profile.js','pond.js','orbit.js','jump.js','game.js']){
 let src=read(f);
 if(f==='game.js')src=src.replace('translate();raf=requestAnimationFrame(frame);','globalThis.test={open,start,pause,frame,games,mode:()=>mode};translate();raf=requestAnimationFrame(frame);');
 vm.runInContext(src,box,{filename:f});
}
assert.ok(element('profileDialog').open,'First visit must request a nickname');
element('profileName').value='Мох_17';element('profileForm').on_submit({preventDefault(){}});
assert.ok(box.MossPlayer.hasName());assert.equal(JSON.parse(storage.get('mossbit-player-v1')).name,'Мох_17');
for(const k of ['pond','orbit','jump']){
 box.test.open(k);box.test.start();
 for(let i=1;i<=360;i++)box.test.frame(i*1000/60);
 box.test.pause();element('gameDialog').close();
 assert.equal(box.test.mode(),'closed');
}
for(const k of ['pond','orbit','jump'])assert.ok(JSON.parse(storage.get('mossbit-player-v1')).stats[k].seconds>=5,'Autosave '+k);
const orbit=box.test.games.orbit;orbit.reset();
for(let i=0;i<120;i++){const s=orbit.get();s.phase=s.target;orbit.input();for(let j=0;j<4;j++)orbit.update(.1)}
assert.equal(orbit.get().hits,120);assert.equal(orbit.get().end,'');
const pond=box.test.games.pond;pond.reset();
for(let i=0;i<80;i++){const s=pond.get();s.carry=true;s.x=s.home.x;s.y=s.home.y;pond.update(1/60)}
assert.equal(pond.get().deliveries,80);assert.equal(pond.get().end,'');
const jump=box.test.games.jump;jump.reset();
let js=jump.get();js.y=5000;js.vy=0;jump.update(1/60);assert.ok(js.peak>4000);assert.equal(js.end,'');
assert.ok(js.platforms.some(p=>p.h>5000),'Platforms continue beyond old ending');
js.checkpoint={x:400,h:4800};js.y=js.camera-100;js.vy=-100;jump.update(1/60);
assert.ok(js.y>=4800,'Checkpoint respawn');assert.ok(js.peak>4000,'Height record survives respawn');
jump.reset();js=jump.get();
for(let h=100;h<=20000;h+=100){js.y=h;js.vy=0;jump.update(1/60)}
assert.ok(js.checkpoint.h>=19000,'Checkpoint activates when crossing its height');
assert.ok(js.platforms.length<60,'Old platforms are pruned during long runs');
assert.ok(JSON.parse(storage.get('mossbit-player-v1')).stats.pond.runs>=1);
console.log('OK: assets, syntax, profile, 3 game lifecycles, 120 orbit hits, 80 deliveries, endless jump and respawn');
