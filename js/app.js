(() => {
  const toast = document.getElementById('toast');
  let timer;
  const notify = message => {
      if (!message) return;
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  const {offers, messages, info} = window.MagnitContent;
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clock = '<svg class="date-clock" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const dateMarkup = (date, extraClass='') => `<time class="date-with-clock${extraClass?' '+extraClass:''}">${clock}<span>${esc(date)}</span></time>`;
  const chevron = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const envelope = '<span class="message-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="1"/><path d="m4 7 8 6 8-6"/></svg></span>';
  const logo = '<img class="message-thumb news-logo" src="assets/brand/logo.svg" alt="">';
  const banner = (offer, interactive=false) => {
      const tag = interactive ? 'button' : 'div';
      const attrs = interactive ? ` type="button" data-open-screen="offer-detail" data-id="${esc(offer.id)}" aria-label="${esc(offer.title)} — подробнее"` : '';
      return `<${tag} class="promo-banner${offer.artwork==='demo'?' promo-full-art':''}"${attrs}><img class="promo-art" src="${esc(offer.image)}" alt="" draggable="false"><span class="banner-copy"><span class="promo-tag">${esc(offer.tag)}</span><strong>${esc(offer.title)}</strong>${interactive?'<span class="banner-cta">Подробнее ›</span>':''}</span></${tag}>`;
  };
  const trackNode = document.getElementById('promoTrack');
  trackNode.innerHTML = offers.map(o=>`<div class="promo-slide">${banner(o,true)}</div>`).join('');
  document.getElementById('offerList').innerHTML = offers.map(o=>`<article class="section glass offer-card" data-open-screen="offer-detail" data-id="${esc(o.id)}" tabindex="0" role="link" aria-label="${esc(o.title)}"><h2>${esc(o.title)}</h2>${banner(o)}<p class="offer-excerpt">${esc(o.body.replace(/\n/g,' '))}</p><div class="offer-footer">${dateMarkup(o.date)}<button type="button" class="icon-btn glass" aria-label="Открыть акцию" data-open-screen="offer-detail" data-id="${esc(o.id)}">${chevron}</button></div></article>`).join('');
  document.getElementById('messageList').innerHTML=messages.map(m=>`<article class="message-card glass" data-open-screen="message-detail" data-id="${esc(m.id)}" role="link" tabindex="0">${m.logo?logo:envelope}<div class="message-content"><h3>${esc(m.title)}</h3>${m.body?`<p>${esc(m.summary||m.body)}</p>`:''}${dateMarkup(m.date)}</div></article>`).join('');
  const screens = [...document.querySelectorAll('[data-screen]')];
  const navButtons = [...document.querySelectorAll('.nav-item[data-screen-target]')];
  const positions = new Map();
  let current = {screen:'home',id:'',root:'home',depth:0,key:0};
  let nextKey = 1;
  let currentScreen='home';
  function setActiveNav(root) {
      navButtons.forEach(btn => {
          const active=btn.dataset.screenTarget===root;
          btn.classList.toggle('active',active);
          if(active) btn.setAttribute('aria-current','page'); else btn.removeAttribute('aria-current');
      });
  }
  function render(route, restore=false) {
      const {screen,id,root} = route;
      if(screen==='offer-detail') {
          const o=offers.find(item=>item.id===id); if(!o)return;
          document.getElementById('offerDetail').innerHTML=`${banner(o)}<h2>${esc(o.title)}</h2><p class="detail-body">${esc(o.body)}</p>${dateMarkup(o.date,'detail-date')}`;
      }
      if(screen==='message-detail') {
          const m=messages.find(item=>item.id===id); if(!m)return;
          document.getElementById('messageDetail').innerHTML=`<div class="promo-banner message-banner"><img src="assets/brand/logo.svg" alt="Магнит Плюс"></div><h2>${esc(m.title)}</h2><p class="detail-body">${esc(m.body||'В демонстрационной версии полный текст недоступен.')}</p>${dateMarkup(m.date,'detail-date')}`;
      }
      if(screen==='info') {
          const name=info[id]; if(!name)return;
          document.querySelector('#screen-info h1').textContent=name;
          document.getElementById('infoDetail').innerHTML=`<p class="detail-body">Раздел «${esc(name)}» — демонстрационный экран. Содержание будет добавлено при подключении сервиса.</p>`;
      }
      current=route; currentScreen=screen;
      screens.forEach(node=>{const show=node.dataset.screen===screen;node.hidden=!show;node.classList.toggle('is-active',show);});
      setActiveNav(root);
      window.scrollTo({top:restore?(positions.get(route.key)||0):0,behavior:'instant'});
      document.dispatchEvent(new CustomEvent('screenchange',{detail:{screen}}));
  }
  function openScreen(screen,id='',opts={}) {
      if(!screens.some(node=>node.dataset.screen===screen))return;
      if(current.screen===screen&&current.id===id) {if(opts.primary)window.scrollTo({top:0,behavior:'smooth'});return;}
      positions.set(current.key,window.scrollY);
      const root=['home','bonuses','more'].includes(screen)?screen:current.root;
      const route={screen,id,root,depth:current.depth+1,key:nextKey++};
      history.pushState({magnit:route},'');render(route);
  }
  function goBack() {if(current.depth>0)history.back();else if(current.screen!=='home')openScreen('home');}
  history.scrollRestoration='manual';
  history.replaceState({...history.state,magnit:current},'');
  window.addEventListener('popstate',event=>{positions.set(current.key,window.scrollY);render(event.state?.magnit||{screen:'home',id:'',root:'home',depth:0,key:0},true);});
  document.addEventListener('click', event=>{
      const back=event.target.closest('[data-back]'); if(back){goBack();return;}
      const link=event.target.closest('[data-open-screen]'); if(link){openScreen(link.dataset.openScreen,link.dataset.id||'');return;}
      const nav=event.target.closest('.nav-item[data-screen-target]');if(nav){openScreen(nav.dataset.screenTarget,'',{primary:true});return;}
      const el=event.target.closest('[data-message]');if(el)notify(el.dataset.message);
  });
  document.addEventListener('keydown',e=>{
      if(!['Enter',' '].includes(e.key))return;
      const link=e.target.closest('[role="link"][data-open-screen]');
      if(link&&e.target===link){e.preventDefault();openScreen(link.dataset.openScreen,link.dataset.id||'');}
  });

  document.querySelectorAll('.heart').forEach(btn => btn.addEventListener('click', event => {
      event.stopPropagation();
      btn.classList.toggle('is-favorite');
      const favorite = btn.classList.contains('is-favorite');
      btn.setAttribute('aria-pressed', String(favorite));
      btn.setAttribute('aria-label', favorite ? 'Убрать из избранного' : 'В избранное');
      notify(favorite ? 'Добавлено в избранное' : 'Удалено из избранного');
  }));

  const qrOpen = document.getElementById('qrOpen');
  const qrDialog = document.getElementById('qrDialog');
  qrOpen?.addEventListener('click', () => qrDialog.showModal());
  qrDialog?.addEventListener('click', e => { if (e.target === qrDialog) qrDialog.close(); });

  const viewport = document.getElementById('promoViewport');
  const track = document.getElementById('promoTrack');
  const baseSlides = track ? [...track.children] : [];
  if (viewport && track && baseSlides.length) {
    const count = baseSlides.length;
    const clone = slide => { const copy = slide.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); copy.inert = true; return copy; };
    track.prepend(clone(baseSlides[count - 1]));
    track.append(clone(baseSlides[0]));
    const dots = baseSlides.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'promo-dot'; b.setAttribute('aria-label', `Предложение ${i + 1}`); b.addEventListener('click', () => !busy && jump(i + 1)); return b;});
    document.getElementById('promoDots').replaceChildren(...dots);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 680; let position = 1, busy = false, autoTimer = 0, settleTimer = 0, drag = null, suppressClickUntil = 0;
    const gap = () => parseFloat(getComputedStyle(track).gap || getComputedStyle(track).columnGap || 0) || 0;
    const stepWidth = () => baseSlides[0].getBoundingClientRect().width + gap();
    const logical = idx => (idx - 1 + count) % count;
    const updateDots = () => { const active = logical(position); dots.forEach((dot,i)=>{dot.classList.toggle('active', i===active); dot.setAttribute('aria-current', i===active?'true':'false');}); baseSlides.forEach((slide,i)=>{slide.inert=i!==active;}); };
    const paint = (offset=0, animate=false) => { track.style.transition = animate && !reduced.matches ? `transform ${duration}ms cubic-bezier(.22,.61,.36,1)` : 'none'; track.style.transform = `translate3d(${(-position * stepWidth()) + offset}px,0,0)`; };
    const restartAuto = () => { clearTimeout(autoTimer); if (currentScreen==='home' && !document.hidden && !busy && !drag && !reduced.matches) autoTimer = window.setTimeout(() => jump(position + 1), 10000); };
    const normalizeAfterLoop = () => { if (position === 0) position = count; if (position === count + 1) position = 1; busy = false; paint(0,false); updateDots(); restartAuto(); };
    const jump = next => { clearTimeout(autoTimer); clearTimeout(settleTimer); busy = true; position = next; updateDots(); if (reduced.matches) return normalizeAfterLoop(); paint(0,true); settleTimer = window.setTimeout(normalizeAfterLoop, duration + 25); };
    viewport.addEventListener('touchstart', e => { if (busy || drag) return; const t=e.changedTouches[0]; drag={x0:t.clientX,y0:t.clientY,dx:0,axis:null}; clearTimeout(autoTimer); }, {passive:true});
    viewport.addEventListener('touchmove', e => { if (!drag || busy) return; const t=e.changedTouches[0], dx=t.clientX-drag.x0, dy=t.clientY-drag.y0; if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy))>10) drag.axis = Math.abs(dx) > Math.abs(dy)*1.15 ? 'x' : 'y'; if (drag.axis !== 'x') return; drag.dx=Math.max(-48,Math.min(48,dx*0.35)); paint(drag.dx,false); e.preventDefault(); }, {passive:false});
    const finishTouch = cancelled => { if (!drag || busy) { drag=null; restartAuto(); return; } const {axis,dx}=drag; drag=null; if(axis==='x')suppressClickUntil=performance.now()+900; if(!axis&&!cancelled){restartAuto();return;} if (axis !== 'x' || cancelled) { busy=true; paint(0,true); settleTimer=window.setTimeout(()=>{busy=false;restartAuto();}, duration); return; } const step=Math.abs(dx)>=26 ? (dx<0?1:-1) : 0; jump(position+step); };
    viewport.addEventListener('click',e=>{if(busy||performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
    document.addEventListener('screenchange',()=>{clearTimeout(autoTimer);clearTimeout(settleTimer);drag=null;if(currentScreen==='home')normalizeAfterLoop();else busy=false;});
    viewport.addEventListener('touchend', () => finishTouch(false), {passive:true}); viewport.addEventListener('touchcancel', () => finishTouch(true), {passive:true}); viewport.addEventListener('dragstart', e => e.preventDefault()); document.addEventListener('visibilitychange', restartAuto); window.addEventListener('resize', normalizeAfterLoop); reduced.addEventListener('change', normalizeAfterLoop); track.addEventListener('transitionend', e => { if (e.target===track && e.propertyName==='transform' && busy) { clearTimeout(settleTimer); normalizeAfterLoop(); } });
    normalizeAfterLoop();
  }

  render(current);
})();
