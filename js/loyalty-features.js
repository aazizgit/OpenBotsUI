/* v13: demo operation list and locally persisted, brand-configurable gift dates. */
(() => {
  'use strict';
  const {bonusHistory, giftSettings}=window.MagnitContent;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const svg=(path,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;
  const clock=svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>','date-clock');
  const bonus='<svg class="amount-symbol" viewBox="3 3 17.5 18" aria-hidden="true" focusable="false"><path d="M17 4H8v16h6.5a5 5 0 0 0 0-10H8M4 14h8"/></svg>';
  const types={
    both:['Бонусы начислены, бонусы списаны','Начисление и списание за покупку','<path d="M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4"/>'],
    credit:['Бонусы начислены','Начисление за покупку','<path d="M12 5v14M5 12h14"/>'],
    debit:['Бонусы списаны','Оплата покупки бонусами','<path d="M5 12h14"/>'],
    expire:['Бонусы сгорели','Истёк срок действия бонусов','<path d="M12 2c1 5 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-6 0 3 1 4 2 4 2-3 2-6 1-9Z"/><path d="M12 15c2 2 2 4 0 5-2-1-2-3 0-5Z"/>']
  };
  const amt=(value,kind)=>`<div class="history-amount ${kind}" aria-label="${kind==='credit'?'Плюс':'Минус'} ${esc(value)} бонусов">${kind==='credit'?'+':'−'}${esc(value)}${bonus}</div>`;
  document.getElementById('historyList').innerHTML=bonusHistory.filter(t=>types[t.type]).map(t=>{
    const [title,desc,icon]=types[t.type];
    return `<article class="history-card glass"><div class="history-icon ${t.type}">${svg(icon)}</div><div class="history-main"><div class="history-copy"><h3>${title}</h3><p>${desc}</p></div><div class="history-amounts">${t.type==='both'||t.type==='credit'?amt(t.credited,'credit'):''}${t.type==='both'||t.type==='debit'?amt(t.spent,'debit'):''}${t.type==='expire'?amt(t.expired,'expire'):''}</div><div class="history-date">${clock}<span>${t.type==='expire'?'':'Покупка: '}${esc(t.date)}</span></div></div></article>`;
  }).join('');
  const limit=Math.max(0,Math.floor(Number(giftSettings.limit)||0));
  const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const monthGen=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const days=[31,29,31,30,31,30,31,31,30,31,30,31];
  const empty=()=>({day:0,month:0});
  const valid=d=>Number.isInteger(d?.month)&&d.month>=1&&d.month<=12&&Number.isInteger(d.day)&&d.day>=1&&d.day<=days[d.month-1];
  let raw=[];try{raw=JSON.parse(localStorage.getItem(giftSettings.storageKey)||'[]');if(!Array.isArray(raw))raw=[];}catch{}
  let saved=Array.from({length:limit},(_,i)=>valid(raw[i])?{...raw[i]}:empty());
  let draft=saved.map(d=>({...d})); const expanded=new Set();
  const slots=document.getElementById('giftSlots'), feedback=document.getElementById('giftFeedback');
  document.getElementById('giftRules').textContent=giftSettings.rules;
  const gift=svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8H8.5a2.5 2.5 0 1 1 2.3-3.5L12 8Zm0 0h3.5a2.5 2.5 0 1 0-2.3-3.5L12 8Z"/>');
  const plus=svg('<path d="M12 5v14M5 12h14"/>'), pencil=svg('<path d="m14 5 5 5M4 20l5-1 12-12-5-5L4 14z"/>');
  const lock=svg('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>');
  const confirmDialog=document.getElementById('giftConfirm');
  let pending=null;
  const option=(value,label,selected)=>`<option value="${value}"${selected?' selected':''}>${label}</option>`;
  function updateCounts(){
    const n=draft.filter(valid).length, s=saved.filter(valid).length;
    document.querySelector('.gift-save').disabled=!draft.some((d,i)=>!valid(saved[i])&&valid(d));
    document.getElementById('giftProgress').textContent=`${n}/${limit}`;
    document.getElementById('giftProgressBar').innerHTML=draft.map(d=>`<span${valid(d)?' class="filled"':''}></span>`).join('');
    const count=document.getElementById('homeGiftCount');count.textContent=`${s}/${limit}`;count.setAttribute('aria-label',`${s} из ${limit}`);
  }
  function renderSlot(i){
    const d=draft[i], full=valid(d), edit=expanded.has(i);
    if(valid(saved[i])) return `<section class="gift-slot glass filled locked" data-slot="${i}"><div class="gift-slot-head"><span class="gift-slot-icon">${gift}</span><span>Подарок №${i+1}</span><span class="gift-slot-lock" aria-label="Дата заблокирована">${lock}</span></div><div class="gift-locked-date">${saved[i].day} ${monthGen[saved[i].month-1]}</div><span class="gift-locked-caption">Дата сохранена</span></section>`;
    const dayOptions=option(0,'День',!d.day)+Array.from({length:days[d.month-1]||31},(_,j)=>option(j+1,j+1,d.day===j+1)).join('');
    const monthOptions=option(0,'Месяц',!d.month)+monthNames.map((m,j)=>option(j+1,m,d.month===j+1)).join('');
    return `<section class="gift-slot glass${full?' filled':''}" data-slot="${i}"><div class="gift-slot-head"><span class="gift-slot-icon">${gift}</span><span>Подарок №${i+1}</span>${full?'<span class="gift-slot-check">✓ Выбрано</span>':''}</div>${edit?`<div class="gift-fields"><label>День<select name="day" aria-label="День, подарок №${i+1}">${dayOptions}</select></label><label>Месяц<select name="month" aria-label="Месяц, подарок №${i+1}">${monthOptions}</select></label></div><div class="gift-edit-actions"><button type="button" class="gift-clear" data-gift-action="clear">Очистить</button><button type="button" class="gift-done" data-gift-action="done">Готово</button></div>`:`<button type="button" class="gift-action" data-gift-action="edit" aria-label="${full?'Изменить':'Выбрать'} дату, подарок №${i+1}">${full?`<span>${d.day} ${monthGen[d.month-1]}</span>${pencil}`:`${plus}<span>Выбрать дату</span>`}</button>`}</section>`;
  }
  function render(){slots.innerHTML=draft.map((_,i)=>renderSlot(i)).join('');updateCounts();}
  function replace(i){slots.querySelector(`[data-slot="${i}"]`).outerHTML=renderSlot(i);updateCounts();}
  slots.addEventListener('click',e=>{
    const btn=e.target.closest('[data-gift-action]');if(!btn)return;
    const i=Number(btn.closest('[data-slot]').dataset.slot), action=btn.dataset.giftAction;
    if(!Number.isInteger(i)||i<0||i>=limit||valid(saved[i]))return;
    feedback.textContent='';
    if(action==='edit'){expanded.add(i);replace(i);slots.querySelector(`[data-slot="${i}"] select`).focus();}
    if(action==='clear'){draft[i]=empty();expanded.delete(i);replace(i);}
    if(action==='done'){if(!valid(draft[i])&&(draft[i].day||draft[i].month)){feedback.textContent='Выберите и день, и месяц или очистите дату.';return;}expanded.delete(i);replace(i);}
  });
  slots.addEventListener('change',e=>{
    if(!e.target.matches('select'))return;
    const i=Number(e.target.closest('[data-slot]').dataset.slot), name=e.target.name;
    if(!Number.isInteger(i)||i<0||i>=limit||valid(saved[i])||!['day','month'].includes(name))return;
    draft[i][name]=Number(e.target.value);
    if(draft[i].month&&draft[i].day>days[draft[i].month-1])draft[i].day=0;
    feedback.textContent='';replace(i);slots.querySelector(`[data-slot="${i}"] select[name="${name}"]`).focus();
  });
  document.getElementById('giftForm').addEventListener('submit',e=>{
    e.preventDefault();const partial=draft.findIndex(d=>!valid(d)&&(d.day||d.month));
    if(partial>=0){expanded.add(partial);replace(partial);feedback.textContent=`Подарок №${partial+1}: выберите день и месяц или очистите дату.`;slots.querySelector(`[data-slot="${partial}"] select`).focus();return;}
    const additions=draft.flatMap((d,i)=>!valid(saved[i])&&valid(d)?[{i,day:d.day,month:d.month}]:[]);
    if(!additions.length)return;
    pending=additions;
    document.getElementById('giftConfirmList').innerHTML=additions.map(d=>`<li>Подарок №${d.i+1}: <strong>${d.day} ${monthGen[d.month-1]}</strong></li>`).join('');
    confirmDialog.showModal();document.getElementById('giftCancel').focus();
  });
  document.getElementById('giftCancel').addEventListener('click',()=>confirmDialog.close());
  confirmDialog.addEventListener('close',()=>{pending=null;});
  document.getElementById('giftAccept').addEventListener('click',()=>{
    if(!pending)return;
    let next;
    try{
      const existing=JSON.parse(localStorage.getItem(giftSettings.storageKey)||'[]');
      if(!Array.isArray(existing))throw Error('Invalid storage');
      // Preserve every previously committed date, including those outside the current brand limit.
      next=Array.from({length:Math.max(limit,existing.length)},(_,i)=>valid(existing[i])?{day:existing[i].day,month:existing[i].month}:valid(saved[i])?{day:saved[i].day,month:saved[i].month}:empty());
      if(pending.some(d=>valid(next[d.i])&&(next[d.i].day!==d.day||next[d.i].month!==d.month))){
        saved=next.slice(0,limit);draft=saved.map(d=>({...d}));expanded.clear();confirmDialog.close();render();feedback.textContent='Даты уже сохранены в другой вкладке. Проверьте список.';return;
      }
      pending.forEach(d=>{if(!valid(next[d.i]))next[d.i]={day:d.day,month:d.month};});
      localStorage.setItem(giftSettings.storageKey,JSON.stringify(next));
    }catch{confirmDialog.close();feedback.textContent='Не удалось сохранить даты в этом браузере.';return;}
    saved=next.slice(0,limit);draft=saved.map(d=>({...d}));expanded.clear();confirmDialog.close();render();feedback.textContent='Даты сохранены';
  });
  render();
})();
