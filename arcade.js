(() => {
  'use strict';
  const $=id=>document.getElementById(id),P=window.PepeProgress;
  const titles=['Pond Courier','Orbit Bloom','Pepe Jump','Fly Catcher'],keys=['pond','orbit','jump','fly'];
  const words={
    ru:{hall:'Игровой зал',profile:'Профиль',tokens:'Жетоны',ticket:'БИЛЕТ В ЗАЛ',intro:'Четыре автомата. Один зал. Жаба за главного.',choose:'Выбрать автомат',counter:'КАССА',machines:'Автоматы',open:'ЗАЛ ОТКРЫТ',personal:'Рекорд игрока',dailyTitle:'Билет дня',scores:'Моё табло',onlyYou:'Три лучших результата в каждом автомате.',skins:'Витрина скинов',shop:'Открыть магазин',stickers:'Стена наклеек',back:'Назад в зал',empty:'Ещё нет результатов',close:'Закрыть',locked:'Закрыто',unlocked:'Открыто',claim:'Забрать 20 жетонов',claimed:'Билет выполнен',streak:'Дней подряд',bestStreak:'Лучший: ',goal:'Набери',points:'очков в',shopTitle:'Магазин жетонов',buy:'Купить',equip:'Надеть',equipped:'Надето',classic:'Классика',astronaut:'Космонавт',pirate:'Пират',chef:'Повар',level:'Уровень',balance:'Баланс',need:'Не хватает жетонов'},
    en:{hall:'Game hall',profile:'Profile',tokens:'Tokens',ticket:'HALL TICKET',intro:'Four cabinets. One hall. The frog runs the place.',choose:'Pick a cabinet',counter:'TICKETS',machines:'Cabinets',open:'HALL OPEN',personal:'Personal best',dailyTitle:'Daily ticket',scores:'My leaderboard',onlyYou:'Your three best results in each cabinet.',skins:'Skin shelf',shop:'Open shop',stickers:'Sticker wall',back:'Back to the hall',empty:'No results yet',close:'Close',locked:'Locked',unlocked:'Unlocked',claim:'Claim 20 tokens',claimed:'Ticket complete',streak:'Day streak',bestStreak:'Best: ',goal:'Score',points:'points in',shopTitle:'Token shop',buy:'Buy',equip:'Equip',equipped:'Equipped',classic:'Classic',astronaut:'Astronaut',pirate:'Pirate',chef:'Chef',level:'Level',balance:'Balance',need:'Not enough tokens'}
  };
  Object.assign(words.ru,{settings:'Настройки',volume:'Громкость',effects:'Эффекты движения'});
  Object.assign(words.en,{settings:'Settings',volume:'Volume',effects:'Motion effects'});
  let tab=0,bubble=0;
  const lang=()=>document.documentElement.lang==='en'?'en':'ru',w=()=>words[lang()];
  function scores(){
    $('scoreTabs').innerHTML=titles.map((t,i)=>`<button type="button" data-score="${i}" aria-pressed="${i===tab}">${t}</button>`).join('');
    const rows=window.PepeStore.top(keys[tab]);
    $('scoreRows').innerHTML=rows.length?rows.map((r,i)=>`<div class="scoreRow"><b>${i+1}</b><span>${r.score}</span><small>${Math.floor(r.seconds/60)}:${String(r.seconds%60).padStart(2,'0')}</small></div>`).join(''):`<p class="emptyScores">${w().empty}</p>`;
    $('flyRecord').textContent=window.PepeStore.top('fly').length?String(window.PepeStore.best('fly')):lang()==='ru'?'Ещё не играл':'Not played yet';
  }
  function shop(){
    const d=P.get(),l=w();
    $('shopTitle').textContent=l.shopTitle;$('shopBalance').textContent=l.balance+' · '+d.balance;
    $('shopClose').setAttribute('aria-label',l.close);
    $('shopItems').innerHTML=P.skins.map(s=>{
      const owned=d.owned.includes(s.id),on=d.equipped===s.id,can=owned||d.balance>=s.price;
      const art=s.id==='classic'?'pepe-suit.svg':'pepe-'+s.id+'.svg';
      return `<article class="shopItem"><img src="${art}" alt=""><b>${l[s.id]}</b><span>${owned?'':s.price+' ◉'}</span>
        <button type="button" class="miniAction" data-skin="${s.id}" ${on||!can?'disabled':''} title="${!can?l.need:''}">${on?l.equipped:owned?l.equip:l.buy}</button></article>`;
    }).join('');
  }
  function dayLabel(n){if(lang()==='en')return n+' '+(n===1?'day':'days');const a=n%100,b=n%10;return n+' '+(a>=11&&a<=14?'дней':b===1?'день':b>=2&&b<=4?'дня':'дней')}
  function economy(){
    const d=P.get(),l=w(),t=d.ticket,idx=keys.indexOf(t.game);
    $('tokenCount').textContent=String(d.balance);
    $('dailyContent').innerHTML=`<div class="dailyTicket"><span class="ticketCut">✦</span><div><b>${l.goal} ${t.goal} ${l.points} ${titles[idx]}</b>
      <p>${Math.min(t.score,t.goal)} / ${t.goal}</p></div></div>
      <progress max="${t.goal}" value="${Math.min(t.score,t.goal)}"></progress>
      <button class="miniAction" type="button" id="claimTicket" ${t.claimed||t.score<t.goal?'disabled':''}>${t.claimed?l.claimed:l.claim}</button>
      <p class="streak"><b>${dayLabel(d.streak)}</b> · ${l.bestStreak}${d.bestStreak}</p>`;
    $('profileLevel').textContent=l.level+' '+P.level()+' · '+l.balance+' '+d.balance+' · XP '+d.xp;
    shop();window.PepeOutfit.host();
  }
  function render(){
    const l=w();
    document.querySelectorAll('[data-t]').forEach(el=>{if(typeof l[el.dataset.t]==='string')el.textContent=l[el.dataset.t]});
    document.querySelectorAll('.tickerTrack').forEach(el=>el.innerHTML=('<span>✦ &nbsp; PEPE ARCADE &nbsp; / &nbsp; '+(lang()==='ru'?'Жетон в руку — и погнали!':'Grab a token — game on!')+'</span>').repeat(10));
    $('skinShelf').innerHTML=P.skins.slice(1).map(s=>`<figure class="skinTile"><img src="pepe-${s.id}.svg" alt=""><figcaption>${l[s.id]}</figcaption></figure>`).join('');
    $('stickerWall').innerHTML=window.PepePlayer.achievements().map((a,i)=>`<div class="wallSticker ${a.unlocked?'earned':'locked'}" title="${a.description}">
      ${window.PepeStickers.art(a.id)}
      <b>${a.title}</b><small>${a.unlocked?l.unlocked:l.locked}</small></div>`).join('');
    document.querySelectorAll('.cabinetButton b').forEach(el=>el.setAttribute('aria-hidden','true'));
    scores();economy();
  }
  document.addEventListener('click',e=>{
    const score=e.target.closest('[data-score]');
    if(score){tab=Number(score.dataset.score);scores();return}
    if(e.target.closest('#claimTicket')){P.claim();return}
    const skin=e.target.closest('[data-skin]');
    if(skin){P.select(skin.dataset.skin);return}
    if(e.target.closest('[data-info="shop"]')){$('shopDialog').showModal();return}
    if(e.target.closest('[data-open-profile]'))$('profileOpen').click();
  });
  $('shopClose').onclick=()=>$('shopDialog').close();
  $('host').onclick=()=>{bubble=(bubble+1)%3;$('hostBubble').textContent=(lang()==='ru'?['Выбирай автомат!','Жетон в руку — и погнали!','Удачи, лапки!']:['Pick a cabinet!','Token in hand, game on!','Good luck, little feet!'])[bubble]};
  window.addEventListener('pepe-language',render);
  window.addEventListener('pepe-records',render);
  window.addEventListener('pepe-achievements',render);
  let balance=P.get().balance;
  window.addEventListener('pepe-economy',()=>{const n=P.get().balance;if(n>balance)PepeEngine.Toast('+'+(n-balance)+' '+w().tokens,'token');balance=n;economy()});
  document.querySelectorAll('[data-scene]').forEach(el=>{el.innerHTML=window.PepeScenes[el.dataset.scene]});
  window.PepeEngine.Portal.mount();
  render();
})();
