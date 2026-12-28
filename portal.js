(() => {
'use strict';
const M=window.MossMeta,$=id=>document.getElementById(id);
const words={
ru:{shop:'Улучшения',balance:'Светлячки',close:'Закрыть',buy:'Купить',equip:'Выбрать',active:'Выбрано',max:'Максимум',power:'Постоянные улучшения',mut:'Мутаторы Moss Jump',frames:'Рамки карточек',damage:'+10% урона',hp:'+10 HP',magnet:'+20 к магниту',speed:'+10% скорости',reroll:'+1 реролл',magnetMut:'Магнит огоньков',curse:'Проклятие · быстрее, ×1.5 очков',frameDusk:'Сланцевая рамка',frameAmber:'Янтарная рамка',none:'Без мутатора',share:'Вызов по ссылке',noRecord:'Сначала завершите забег и установите рекорд.',challenge:'Вызов',play:'Играть',level:'Выбери улучшение',rerollBtn:'Реролл',chest:'Сундук открыт',claim:'Забрать',evolution:'Эволюция',insufficient:'Недостаточно светлячков',jump:'Moss Jump',survivors:'Moss Survivors',build:'Сборка'},
en:{shop:'PowerUps',balance:'Fireflies',close:'Close',buy:'Buy',equip:'Equip',active:'Equipped',max:'Maxed',power:'Permanent upgrades',mut:'Moss Jump mutators',frames:'Card frames',damage:'+10% damage',hp:'+10 HP',magnet:'+20 magnet radius',speed:'+10% speed',reroll:'+1 reroll',magnetMut:'Firefly magnet',curse:'Curse · faster, ×1.5 score',frameDusk:'Slate frame',frameAmber:'Amber frame',none:'No mutator',share:'Challenge link',noRecord:'Finish a run to set a record first.',challenge:'Challenge',play:'Play',level:'Choose an upgrade',rerollBtn:'Reroll',chest:'Chest opened',claim:'Claim',evolution:'Evolution',insufficient:'Not enough fireflies',jump:'Moss Jump',survivors:'Moss Survivors',build:'Build'}};
const t=k=>(words[document.documentElement.lang]||words.ru)[k]||k;
function el(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function refresh(){let d=M.get();$('balance').textContent='✦ '+d.balance;$('balance').title=t('balance');document.body.dataset.frame=d.frame;$('shopOpen').textContent=t('shop');$('shopTitle').textContent=t('shop');$('shopClose').textContent=t('close');if($('shopDialog').open)renderShop();document.querySelectorAll('[data-share]').forEach(b=>b.textContent=t('share'))}
function row(k,group){let d=M.get(),r=el('div','shopRow'),info=el('div'),title=el('strong','',t(k)),sub=el('small'),b=el('button','secondary');
 let up=group==='power',owned=up?d.up[k]>=M.max(k):d.owned.includes(k),selected=k==='none'?d.mutator==='none':k==='moss'?d.frame==='moss':d.mutator===k||d.frame===k;
 sub.textContent=up?'LV '+d.up[k]+'/'+M.max(k):selected?t('active'):owned?t('equip'):'';
 info.append(title,sub);r.append(info,b);
 if(k==='none'||k==='moss'||(!up&&owned)){b.textContent=selected?t('active'):t('equip');b.disabled=selected;b.onclick=()=>M.equip(k)}
 else{b.textContent=owned?t('max'):t('buy')+' · '+M.price(k)+' ✦';b.disabled=owned||d.balance<M.price(k);b.onclick=()=>M.buy(k)}
 return r;
}
function renderShop(){let box=$('shopContent');box.replaceChildren();for(let [group,items] of [['power',['damage','hp','magnet','speed','reroll']],['mut',['none','magnetMut','curse']],['frames',['moss','frameDusk','frameAmber']]]){
 let section=el('section','shopSection');section.append(el('h3','',t(group)));for(let k of items){let r=row(k,group);if(k==='moss')r.querySelector('strong').textContent='Mossbit';if(k==='frameDusk')r.querySelector('strong').textContent=t('frameDusk');if(k==='frameAmber')r.querySelector('strong').textContent=t('frameAmber');section.append(r)}box.append(section)}}
$('shopOpen').onclick=()=>{renderShop();$('shopDialog').showModal()};$('shopClose').onclick=()=>$('shopDialog').close();
document.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{let k=b.dataset.share,r=M.get().records[k];if(r&&(k!=='jump'||r.ghostMode==='vertical'))M.share(k,r);else alert(t('noRecord'))});
window.addEventListener('moss-meta',refresh);window.addEventListener('moss-language',refresh);
window.MossPortal={t,refresh,renderShop};refresh();
})();