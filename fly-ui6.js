(() => {
 'use strict';
 const $=id=>document.getElementById(id),modes=['endless','adventure','daily'];
 const text={
  ru:{m:['Бесконечный','Приключение','Вызов дня'],best:'Рекорд',title:'Выбери усиление',help:'Пауза безопасна. Выбери один вариант.',risk:'Риск: −1 жизнь, +100 и бешенство',
   notice:{event:'Новая мутация',region:'Новая местность',boss:'Босс на горизонте! Сбей золотые узлы.',phase:'Босс ускорился!',level:'Следующий уровень',web:'Паутина замедляет язык',rival:'Соперник мешает ловить мух',shield:'Щит спас жизнь',secret:'Секретное комбо! +100',goldRush:'Золотой дождь — ищи золотых мух',swarm:'Рой мух — они летят чаще',webStorm:'Паутина — следи за языком',wind:'Ветер сносит мух вправо'},
   regions:['Луг','Сутінки','Болото','Очерет','Ночной сад']},
  en:{m:['Endless','Adventure','Daily challenge'],best:'Best',title:'Choose a mutation',help:'The game is paused. Pick one upgrade.',risk:'Risk: −1 life, +100 and frenzy',
   notice:{event:'New mutation',region:'New region',boss:'Boss incoming! Hit the gold nodes.',phase:'Boss speeds up!',level:'Next level',web:'Web slows your tongue',rival:'A rival blocks your tongue',shield:'Shield saved a life',secret:'Secret combo! +100',goldRush:'Gold rush — look for gold flies',swarm:'Swarm — flies arrive faster',webStorm:'Web storm — avoid the webs',wind:'Wind pushes flies right'},
   regions:['Meadow','Dusk','Marsh','Reeds','Night garden']}
 };
 text.ru.regions=['Луг','Сумерки','Болото','Камыши','Ночной сад'];
 let signature='',modeSignature='';
 function sync(fly,game,mode,lang,onMode,onChoose){
  const l=lang==='en'?'en':'ru',w=text[l],s=fly.get();
  const modesEl=$('flyModes'),choice=$('flyChoice');
  modesEl.hidden=game!=='fly'||mode!=='ready';
  if(!modesEl.hidden){
   const k=l+s.mode+modes.map(m=>PepeEngine.Runs.best(m)).join(',');
   if(k!==modeSignature){modeSignature=k;modesEl.replaceChildren();
    for(let i=0;i<modes.length;i++){const b=document.createElement('button');b.type='button';b.className='miniAction';
     b.textContent=w.m[i]+' · '+w.best+' '+PepeEngine.Runs.best(modes[i]);b.setAttribute('aria-pressed',String(s.mode===modes[i]));
     b.onclick=()=>{onMode(modes[i]);modeSignature=''};modesEl.append(b)}
   }
  }
  const opts=game==='fly'&&mode==='playing'?fly.options():null;
  choice.hidden=!opts;
  if(opts){
   const key=l+opts.cards.map(c=>c[0]).join(',')+opts.risk;
   if(key!==signature){signature=key;$('choiceTitle').textContent=w.title;$('choiceHelp').textContent=w.help;$('choiceCards').replaceChildren();
    for(const c of opts.cards){const b=document.createElement('button');b.type='button';b.className='miniAction';
     b.textContent=c[l==='ru'?1:2]+' · '+c[l==='ru'?3:4];b.onclick=()=>onChoose(c[0]);$('choiceCards').append(b)}
    if(opts.risk){const b=document.createElement('button');b.type='button';b.className='miniAction risk';b.textContent=w.risk;b.onclick=()=>onChoose('risk');$('choiceCards').append(b)}
    $('choiceCards').querySelector('button')?.focus()
   }
  }else signature='';
 }
 function hud(s,lang){
  const w=text[lang==='en'?'en':'ru'],life=lang==='en'?'Lives':'Жизни',f=lang==='en'?'Frenzy':'Бешенство',
   boss=lang==='en'?'Boss':'Босс',level=lang==='en'?'Level':'Уровень';
  return life+' '+s.life+' · '+w.regions[s.region%5]+(s.mode==='adventure'?' · '+level+' '+s.level+'/10':'')+
   (s.frenzy>0?' · '+f+' '+Math.ceil(s.frenzy)+'s':'')+(s.boss?' · '+boss+' '+Math.max(0,s.boss.hp)+'/'+s.boss.max:'')+
   (s.notice&&s.noticeTime>0?' · '+(w.notice[s.notice]||s.notice):'');
 }
 window.PepeFlyUI={sync,hud};
})();
