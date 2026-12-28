(() => {
'use strict';
const KEY='mossbit-portal-v1', fallback=new Map(), caps={damage:5,hp:5,magnet:5,speed:5,reroll:3};
const fresh=()=>({version:1,balance:0,up:{damage:0,hp:0,magnet:0,speed:0,reroll:0},owned:[],mutator:'none',frame:'moss',records:{}});
const integer=(v,max=1e8)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
function clean(raw){let d=fresh();if(!raw||raw.version!==1)return d;d.balance=integer(raw.balance);for(let k in caps)d.up[k]=integer(raw.up?.[k],caps[k]);d.owned=Array.isArray(raw.owned)?raw.owned.filter(x=>['magnetMut','curse','frameDusk','frameAmber'].includes(x)):[];d.mutator=d.owned.includes(raw.mutator)&&['magnetMut','curse'].includes(raw.mutator)?raw.mutator:'none';d.frame=d.owned.includes(raw.frame)&&raw.frame.startsWith('frame')?raw.frame:'moss';for(let k of ['jump','survivors']){let r=raw.records?.[k];if(r&&Number.isFinite(r.score)&&r.score>=0)d.records[k]={ghostMode:r.ghostMode==='vertical'?'vertical':'legacy',score:integer(r.score),time:Math.min(3600,Math.max(0,Number(r.time)||0)),build:Array.isArray(r.build)?r.build.filter(x=>typeof x==='string'&&/^[a-z]{1,16}:\d$/.test(x)).slice(0,12):[],ghost:Array.isArray(r.ghost)?r.ghost.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).slice(0,100).map(p=>[Math.max(0,Math.min(5000,p[0])),Math.max(0,Math.min(r.ghostMode==='vertical'?800:500,p[1]))]):[]}}return d}
function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return clean(fallback.get(KEY))}}
let data=load();
function persist(){fallback.set(KEY,JSON.parse(JSON.stringify(data)));try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}window.dispatchEvent(new Event('moss-meta'))}
function earn(n){data.balance=Math.min(1e8,data.balance+integer(n,10000));persist()}
function spend(n){n=integer(n,1e6);if(!n||data.balance<n)return false;data.balance-=n;persist();return true}
const prices={magnetMut:35,curse:60,frameDusk:45,frameAmber:45};
function buy(k){if(k in caps){let n=data.up[k],cost=25+n*20;if(n>=caps[k]||data.balance<cost)return false;data.balance-=cost;data.up[k]++;persist();return true}
if(!(k in prices)||data.owned.includes(k)||data.balance<prices[k])return false;data.balance-=prices[k];data.owned.push(k);persist();return true}
function equip(k){if(k==='none')data.mutator=k;else if(k==='moss')data.frame=k;else if(data.owned.includes(k)){if(k.startsWith('frame'))data.frame=k;else data.mutator=k}else return;persist()}
function record(k,r){let old=data.records[k];if(!old||r.score>old.score||(k==='jump'&&r.ghostMode==='vertical'&&old.ghostMode!=='vertical')){data.records[k]={ghostMode:r.ghostMode,score:Math.floor(r.score),time:r.time||0,build:r.build||[],ghost:r.ghost||[]};data=clean(data);persist()}}
function encode(k,r){let v={v:1,g:k,s:integer(r.score),t:Math.round(Math.min(3600,r.time||0)),b:(r.build||[]).slice(0,12),d:k==='jump'?Math.round(r.ghost?.at(-1)?.[0]||0):0};return btoa(JSON.stringify(v)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function challenge(){try{let q=new URL(location.href).searchParams.get('challenge');if(!q||q.length>1000)return null;let v=JSON.parse(atob(q.replace(/-/g,'+').replace(/_/g,'/')));if(v.v!==1||!['jump','survivors'].includes(v.g)||!Number.isSafeInteger(v.s)||v.s<0||v.s>1e8)return null;return {game:v.g,score:v.s,time:integer(v.t,3600),distance:integer(v.d,5000),build:Array.isArray(v.b)?v.b.filter(x=>typeof x==='string'&&/^[a-z]{1,16}:\d$/.test(x)).slice(0,12):[]}}catch{return null}}
async function share(k,r){let u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('challenge',encode(k,r));try{await navigator.clipboard.writeText(u.href);return true}catch{window.prompt('Copy challenge link',u.href);return false}}
window.MossMeta={get:()=>data,earn,spend,buy,equip,record,share,challenge,price:k=>k in caps?25+data.up[k]*20:prices[k],max:k=>caps[k]||1};
window.addEventListener('storage',e=>{if(e.key===KEY){data=load();window.dispatchEvent(new Event('moss-meta'))}});
})();