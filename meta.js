(() => {
'use strict';
const KEY='mossbit-records-v1', memory=new Map();
const valid=(v,max=100000000)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
function clean(r){return r&&valid(r.score)&&Number.isFinite(r.time)&&r.time>=0&&r.time<=100000000?{score:r.score,time:Math.round(r.time),ghostMode:'vertical'}:null}
function load(){let r=null;try{let raw=localStorage.getItem(KEY);if(raw)r=clean(JSON.parse(raw)?.records?.jump);if(!r){let old=JSON.parse(localStorage.getItem('mossbit-portal-v1'));if(old?.records?.jump?.ghostMode==='vertical')r=clean(old.records.jump)}}catch{}return {records:r?{jump:r}:{}}}
let data=load();
function record(k,r){if(k!=='jump')return;let n=clean(r);if(!n||n.score<=(data.records.jump?.score??-1))return;data.records.jump=n;let json=JSON.stringify(data);memory.set(KEY,json);try{localStorage.setItem(KEY,json)}catch{}}
function challenge(){try{let q=new URL(location.href).searchParams.get('challenge');if(!q||q.length>1000)return null;let v=JSON.parse(atob(q.replace(/-/g,'+').replace(/_/g,'/')));if(v.v!==1||v.g!=='jump'||!valid(v.s)||!valid(v.t))return null;return {game:'jump',score:v.s,time:v.t}}catch{return null}}
async function share(k,r){if(k!=='jump'||!clean(r))return false;let u=new URL(location.href);u.search='';u.hash='';let v={v:1,g:k,s:r.score,t:Math.round(r.time),b:[],d:0};u.searchParams.set('challenge',btoa(JSON.stringify(v)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''));try{await navigator.clipboard.writeText(u.href);return true}catch{window.prompt('Copy challenge link',u.href);return false}}
window.MossMeta={get:()=>data,record,share,challenge};
window.addEventListener('storage',e=>{if(e.key===KEY)data=load()});
})();
