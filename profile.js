(() => {
'use strict';
const KEY='mossbit-player-v1', games=['pond','orbit','jump'];
const $=id=>document.getElementById(id);
const empty=()=>({runs:0,wins:0,best:0,wave:0,hits:0});
const number=(n,max=100000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
function nickname(s){return typeof s==='string'?s.trim().replace(/\s+/g,' '):''}
function validName(s){return /^[\p{L}\p{N}_ -]{2,20}$/u.test(s)}
function clean(raw){
 let data={name:'',stats:Object.fromEntries(games.map(k=>[k,empty()]))};
 if(!raw||raw.version!==1)return data;
 let name=nickname(raw.name);if(validName(name))data.name=name;
 for(let k of games)for(let field of Object.keys(empty()))data.stats[k][field]=number(raw.stats?.[k]?.[field]);
 return data
}
let persistent=true;
function load(){
 let result=clean(null);
 try{
   let raw=localStorage.getItem(KEY);
   if(raw){try{result=clean(JSON.parse(raw))}catch{}}
   for(let k of games){
     let old=Number(localStorage.getItem('moss-v3-best-'+k));
     result.stats[k].best=Math.max(result.stats[k].best,number(old))
   }
 }catch{persistent=false}
 return result
}
let data=load(), prompted=false, toastTimer=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,...data}));persistent=true}catch{persistent=false}}
const labels={
 ru:{profile:'Профиль',title:'Профиль игрока',welcome:'Добро пожаловать',intro:'Выбери ник для этого браузера. Рекорды и достижения будут сохраняться на устройстве.',label:'Твой ник',save:'Сохранить',error:'От 2 до 20 букв, цифр, пробелов, дефисов или подчёркиваний.',stats:'Статистика',ach:'Достижения',local:'Локальный профиль · доступен в этом браузере.',temporary:'Хранилище недоступно. Данные сохранятся только до закрытия страницы.',runs:'заходов',wins:'побед',best:'рекорд',unlocked:'Открыто',locked:'Закрыто',toast:'Достижение открыто',close:'Закрыть',games:['Pond Courier','Orbit Bloom','Moss Jump']},
 en:{profile:'Profile',title:'Player profile',welcome:'Welcome',intro:'Choose a nickname for this browser. Records and achievements are saved on this device.',label:'Your nickname',save:'Save',error:'Use 2–20 letters, numbers, spaces, hyphens or underscores.',stats:'Statistics',ach:'Achievements',local:'Local profile · available in this browser.',temporary:'Storage is unavailable. Data lasts until this page closes.',runs:'runs',wins:'wins',best:'best',unlocked:'Unlocked',locked:'Locked',toast:'Achievement unlocked',close:'Close',games:['Pond Courier','Orbit Bloom','Moss Jump']}
};
const achievements=[
 {id:'first',ru:['Первый след','Заверши первый заход'],en:['First steps','Finish your first run'],test:d=>games.some(k=>d.stats[k].runs>0)},
 {id:'pond',ru:['Доставщик','Доставь светлячка в Pond Courier'],en:['Courier','Deliver a firefly in Pond Courier'],test:d=>d.stats.pond.hits>0},
 {id:'orbit',ru:['Точное касание','Поймай цель в Orbit Bloom'],en:['On target','Catch a target in Orbit Bloom'],test:d=>d.stats.orbit.hits>0},
 {id:'jump',ru:['Выше мха','Достигни третьей зоны в Moss Jump'],en:['Above the moss','Reach zone three in Moss Jump'],test:d=>d.stats.jump.wave>=3},
 {id:'wave',ru:['На полпути','Достигни пятой волны или сектора в пруду или на орбите'],en:['The long route','Reach wave or sector five in Pond Courier or Orbit Bloom'],test:d=>d.stats.pond.wave>=5||d.stats.orbit.wave>=5},
 {id:'win',ru:['Победитель','Выиграй в любой игре'],en:['Victor','Win any game'],test:d=>games.some(k=>d.stats[k].wins>0)},
 {id:'all',ru:['Исследователь','Сыграй во все три игры'],en:['Explorer','Play all three games'],test:d=>games.every(k=>d.stats[k].runs>0)},
 {id:'ten',ru:['Завсегдатай','Заверши 10 заходов'],en:['Regular','Finish 10 runs'],test:d=>games.reduce((n,k)=>n+d.stats[k].runs,0)>=10}
];
function language(){return document.documentElement.lang==='en'?'en':'ru'}
function render(){
 let lang=language(),l=labels[lang],dialog=$('profileDialog'),editing=!data.name;
 $('profileOpen').textContent=data.name||l.profile;
 $('profileTitle').textContent=editing?l.welcome:l.title;
 $('profileIntro').textContent=l.intro;
 $('profileLabel').textContent=l.label;$('profileSave').textContent=l.save;
 $('profileClose').hidden=editing;$('profileClose').setAttribute('aria-label',l.close);
 $('profileStats').hidden=editing;$('statsTitle').textContent=l.stats;$('achTitle').textContent=l.ach;
 $('profileLocal').textContent=persistent?l.local:l.temporary;
 let stats=$('statsList');stats.replaceChildren();
 games.forEach((k,i)=>{
   let row=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('span'),s=data.stats[k];
   name.textContent=l.games[i];detail.textContent=s.runs+' '+l.runs+' · '+s.wins+' '+l.wins+' · '+l.best+' '+s.best;
   row.append(name,detail);stats.append(row)
 });
 let list=$('achList');list.replaceChildren();
 for(let a of achievements){
   let unlocked=a.test(data),row=document.createElement('div'),mark=document.createElement('span'),body=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('small');
   row.className='achievement '+(unlocked?'unlocked':'locked');mark.className='achievementMark';mark.textContent=unlocked?'✦':'◇';
   title.textContent=a[lang][0];desc.textContent=a[lang][1];body.append(title,desc);row.append(mark,body);list.append(row)
 }
}
function show(){render();$('profileError').hidden=true;$('profileName').value=data.name;if(!$('profileDialog').open)$('profileDialog').showModal();$('profileName').focus()}
function notify(a){let el=$('profileToast'),lang=language(),host=$('gameDialog').open?$('gameDialog'):document.body;host.append(el);el.textContent=labels[lang].toast+' · '+a[lang][0];el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true;document.body.append(el)},4000)}
function finish(k,s,elapsed){
 if(!data.name||!games.includes(k)||!s||!(elapsed>=1||s.score>0))return;
 let before=new Set(achievements.filter(a=>a.test(data)).map(a=>a.id));
 let stat=data.stats[k];stat.runs=Math.min(100000000,stat.runs+1);
 if(s.end==='won')stat.wins=Math.min(100000000,stat.wins+1);
 stat.best=Math.max(stat.best,number(s.score));stat.wave=Math.max(stat.wave,number(s.wave,5));
 stat.hits=Math.max(stat.hits,number(k==='pond'?s.deliveries:s.hits));
 save();render();let newly=achievements.filter(a=>!before.has(a.id)&&a.test(data));if(newly.length)notify(newly[0])
}
$('profileOpen').onclick=show;
$('profileClose').onclick=()=>$('profileDialog').close();
$('profileDialog').addEventListener('cancel',e=>{if(!data.name)e.preventDefault()});
$('profileForm').addEventListener('submit',e=>{
 e.preventDefault();let name=nickname($('profileName').value);
 if(!validName(name)){$('profileError').textContent=labels[language()].error;$('profileError').hidden=false;return}
 data.name=name;save();render();$('profileDialog').close()
});
window.MossPlayer={finish,hasName:()=>!!data.name};
window.addEventListener('moss-language',()=>{render();if(!prompted){prompted=true;if(!data.name)show()}});
window.addEventListener('storage',e=>{if(e.key===KEY){data=load();render();if(!data.name)show()}});
})();
