(() => {
'use strict';
const KEY=window.PepeStore.playerKey, games=['pond','orbit','jump','fly'];
const $=id=>document.getElementById(id);
const empty=()=>({runs:0,best:0,seconds:0,height:0,hits:0});
const number=(n,max=100000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
function nickname(s){return typeof s==='string'?s.trim().replace(/\s+/g,' '):''}
function validName(s){return /^[\p{L}\p{N}_ -]{2,20}$/u.test(s)}
function clean(raw){
 let data={name:'',stats:Object.fromEntries(games.map(k=>[k,empty()]))};
 if(!raw||raw.version!==1)return data;
 let name=nickname(raw.name);if(validName(name))data.name=name;
 for(let k of games)for(let field of Object.keys(empty()))data.stats[k][field]=number(raw.stats?.[k]?.[field]);
 if(raw.stats?.jump?.wave>=1&&raw.stats.jump.wave<=5)data.stats.jump.height=Math.max(data.stats.jump.height,(raw.stats.jump.wave-1)*800);
 return data
}
let persistent=true;
function load(){
 let result=clean(null);
 try{
   let raw=localStorage.getItem(KEY);
   if(raw){try{result=clean(JSON.parse(raw))}catch{}}

 }catch{persistent=false}
 return result
}
let data=load(),toastTimer=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,...data}));persistent=true}catch{persistent=false}}
const labels={
 ru:{profile:'Профиль',title:'Профиль игрока',welcome:'Добро пожаловать',intro:'Выбери ник для этого браузера. Рекорды и достижения будут сохраняться на устройстве.',label:'Твой ник',save:'Сохранить',error:'От 2 до 20 букв, цифр, пробелов, дефисов или подчёркиваний.',stats:'Статистика',ach:'Достижения',local:'Локальный профиль · доступен в этом браузере.',temporary:'Хранилище недоступно. Данные сохранятся только до закрытия страницы.',runs:'заходов',wins:'побед',best:'рекорд',unlocked:'Открыто',locked:'Закрыто',toast:'Достижение открыто',close:'Закрыть',games:['Pond Courier','Orbit Bloom','Pepe Jump','Fly Catcher']},
 en:{profile:'Profile',title:'Player profile',welcome:'Welcome',intro:'Choose a nickname for this browser. Records and achievements are saved on this device.',label:'Your nickname',save:'Save',error:'Use 2–20 letters, numbers, spaces, hyphens or underscores.',stats:'Statistics',ach:'Achievements',local:'Local profile · available in this browser.',temporary:'Storage is unavailable. Data lasts until this page closes.',runs:'runs',wins:'wins',best:'best',unlocked:'Unlocked',locked:'Locked',toast:'Achievement unlocked',close:'Close',games:['Pond Courier','Orbit Bloom','Pepe Jump','Fly Catcher']}
};
const achievements=[
 {id:'first',ru:['Первый след','Заверши первый заход'],en:['First steps','Finish your first run'],test:d=>games.some(k=>d.stats[k].runs>0)},
 {id:'pond',ru:['Доставщик','Доставь светлячка в Pond Courier'],en:['Courier','Deliver a firefly in Pond Courier'],test:d=>d.stats.pond.hits>0},
 {id:'orbit',ru:['Точное касание','Поймай цель в Orbit Bloom'],en:['On target','Catch a target in Orbit Bloom'],test:d=>d.stats.orbit.hits>0},
 {id:'jump',ru:['Выше мха','Поднимись на 1600 м в Pepe Jump'],en:['Above the moss','Climb 1600 m in Pepe Jump'],test:d=>d.stats.jump.height>=1600},
 {id:'wave',ru:['Точная рука','Поймай 30 целей за заход в Orbit Bloom'],en:['Steady hand','Catch 30 targets in one Orbit Bloom run'],test:d=>d.stats.orbit.hits>=30},
 {id:'win',ru:['Стойкость','Продержись 5 минут в одной игре'],en:['Endurance','Survive for 5 minutes in one game'],test:d=>games.some(k=>d.stats[k].seconds>=300)},
 {id:'all',ru:['Исследователь','Сыграй в три первых автомата'],en:['Explorer','Play the first three cabinets'],test:d=>['pond','orbit','jump'].every(k=>d.stats[k].runs>0)},
 {id:'fly',ru:['Липкий язык','Поймай 10 мух в Fly Catcher'],en:['Sticky tongue','Catch 10 flies in Fly Catcher'],test:d=>d.stats.fly.hits>=10},
 {id:'gold',ru:['Золотой жук','Набери 500 очков в Fly Catcher'],en:['Golden bug','Score 500 in Fly Catcher'],test:d=>d.stats.fly.best>=500},
 {id:'ten',ru:['Завсегдатай','Заверши 10 заходов'],en:['Regular','Finish 10 runs'],test:d=>games.reduce((n,k)=>n+d.stats[k].runs,0)>=10}
];
function language(){return document.documentElement.lang==='en'?'en':'ru'}
function render(){
 let lang=language(),l=labels[lang],dialog=$('profileDialog'),editing=!data.name;
 $('profileOpen').textContent=data.name||l.profile;
 $('profileTitle').textContent=editing?l.welcome:l.title;
 $('profileIntro').textContent=l.intro;
 $('profileLabel').textContent=l.label;$('profileSave').textContent=l.save;
 $('profileClose').hidden=false;$('profileClose').setAttribute('aria-label',l.close);
 $('profileStats').hidden=editing;$('statsTitle').textContent=l.stats;$('achTitle').textContent=l.ach;
 $('profileLocal').textContent=persistent?l.local:l.temporary;
 let stats=$('statsList');stats.replaceChildren();
 games.forEach((k,i)=>{
   let row=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('span'),s=data.stats[k];
   name.textContent=l.games[i];detail.textContent=s.runs+' '+l.runs+' · '+l.best+' '+s.best+' · '+Math.floor(s.seconds/60)+':'+String(s.seconds%60).padStart(2,'0');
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
function update(k,s,elapsed,finished){
 if(!data.name||!games.includes(k)||!s||!(elapsed>=1||s.score>0))return;
 let before=new Set(achievements.filter(a=>a.test(data)).map(a=>a.id));
 let stat=data.stats[k];if(finished)stat.runs=Math.min(100000000,stat.runs+1);
 stat.best=Math.max(stat.best,number(s.score));stat.seconds=Math.max(stat.seconds,number(Math.floor(elapsed)));if(k==='jump')stat.height=Math.max(stat.height,number(Math.floor(s.peak)));
 stat.hits=Math.max(stat.hits,number(k==='pond'?s.deliveries:s.hits));
 save();render();let newly=achievements.filter(a=>!before.has(a.id)&&a.test(data));if(newly.length)notify(newly[0]);window.dispatchEvent(new Event('pepe-achievements'))
}
function finish(k,s,elapsed){update(k,s,elapsed,true)}
function progress(k,s,elapsed){update(k,s,elapsed,false)}
$('profileOpen').onclick=show;
$('profileClose').onclick=()=>$('profileDialog').close();
$('profileForm').addEventListener('submit',e=>{
 e.preventDefault();let name=nickname($('profileName').value);
 if(!validName(name)){$('profileError').textContent=labels[language()].error;$('profileError').hidden=false;return}
 data.name=name;save();render();$('profileDialog').close();window.dispatchEvent(new Event('pepe-profile-ready'))
});
window.PepePlayer={finish,progress,show,hasName:()=>!!data.name,achievements:()=>achievements.map(a=>({id:a.id,title:a[language()][0],description:a[language()][1],unlocked:a.test(data)}))};
window.addEventListener('pepe-language',render);
window.addEventListener('storage',e=>{if(e.key===KEY){data=load();render()}});
})();
