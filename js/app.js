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

  const {offers, messages, info, wheelGame} = window.MagnitContent;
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

  const wheelCanvas = document.getElementById('fortuneWheelCanvas');
  const wheelSpinBtn = document.getElementById('wheelSpinBtn');
  const wheelResetBtn = document.getElementById('wheelResetBtn');
  const wheelResult = document.getElementById('wheelResult');
  const wheelLegend = document.getElementById('wheelLegend');
  if (wheelCanvas && wheelSpinBtn && wheelResult && wheelGame?.prizes?.length) {
    const ctx = wheelCanvas.getContext('2d');
    const prizes = wheelGame.prizes.slice();
    const weights = (wheelGame.weights || []).slice();
    const sectorCount = prizes.length;
    const angle = (Math.PI * 2) / sectorCount;
    let rotation = 0;
    let spinning = false;
    let activeIndex = -1;
    let animationId = 0;
    const palette = ['#f0443c','#f56b3f','#f8a23f','#f3d75d','#59b894','#2f8fa6','#335ea8','#7b54c9'];
    document.getElementById('wheelSectorCount').textContent = String(sectorCount);
    document.getElementById('wheelMinPrize').textContent = `${Math.min(...prizes)} Б`;
    document.getElementById('wheelMaxPrize').textContent = `${Math.max(...prizes)} Б`;
    wheelLegend.innerHTML = prizes.map((value, index) => `<span class="wheel-chip" data-wheel-chip="${index}">${value} Б</span>`).join('');
    const chips = [...wheelLegend.querySelectorAll('[data-wheel-chip]')];
    const DPR = Math.max(1, window.devicePixelRatio || 1);
    const resizeCanvas = () => {
      const cssSize = wheelCanvas.getBoundingClientRect().width || 320;
      wheelCanvas.width = Math.round(cssSize * DPR);
      wheelCanvas.height = Math.round(cssSize * DPR);
      drawWheel();
    };
    const setResult = (text, note='', winner=false) => {
      wheelResult.classList.toggle('is-winning', winner);
      wheelResult.classList.toggle('is-empty', !winner);
      const valueNode = wheelResult.querySelector('.wheel-result-value');
      const noteNode = wheelResult.querySelector('.wheel-result-note');
      valueNode.textContent = text;
      noteNode.textContent = note || 'Результат демонстрационный. В боевой версии приз определяет сервер.';
    };
    const polar = (cx, cy, r, ang) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    const drawWheel = () => {
      const w = wheelCanvas.width;
      const h = wheelCanvas.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const size = Math.min(w, h);
      const cx = w / 2;
      const cy = h / 2;
      const r = size * 0.45;
      const innerR = r * 0.27;
      const rim = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.06);
      rim.addColorStop(0, '#fff6e9');
      rim.addColorStop(.52, '#ffedc3');
      rim.addColorStop(.82, '#dba84a');
      rim.addColorStop(1, '#ad7d2c');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2); ctx.fillStyle = rim; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.99, 0, Math.PI * 2); ctx.fillStyle = '#fff8ef'; ctx.fill();
      prizes.forEach((value, index) => {
        const start = -Math.PI / 2 - angle / 2 + index * angle;
        const end = start + angle;
        const grad = ctx.createLinearGradient(...polar(0,0,r,start), ...polar(0,0,r,end));
        grad.addColorStop(0, palette[index % palette.length]);
        grad.addColorStop(1, '#ffffff22');
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.93, start, end);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = Math.max(2, size * 0.006);
        ctx.strokeStyle = 'rgba(255,255,255,.55)';
        ctx.stroke();

        const mid = start + angle / 2;
        const [tx, ty] = polar(0, 0, r * 0.63, mid);
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(mid + Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.font = `700 ${Math.round(size * 0.066)}px Manrope, sans-serif`;
        ctx.fillText(`${value}`, 0, -size * 0.018);
        ctx.font = `700 ${Math.round(size * 0.034)}px Manrope, sans-serif`;
        ctx.globalAlpha = .95;
        ctx.fillText('Б', 0, size * 0.042);
        ctx.restore();
      });
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        const [lx, ly] = polar(0, 0, r * 1.005, a);
        ctx.beginPath();
        ctx.arc(lx, ly, size * 0.014, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? '#fff7d5' : '#ffe8a6';
        ctx.globalAlpha = .95;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(0, 0, innerR * 1.18, 0, Math.PI * 2); ctx.fillStyle = '#f5f7f8'; ctx.fill();
      const core = ctx.createLinearGradient(0, -innerR, 0, innerR);
      core.addColorStop(0, '#ed2b25'); core.addColorStop(1, '#b81916');
      ctx.beginPath(); ctx.arc(0, 0, innerR, 0, Math.PI * 2); ctx.fillStyle = core; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(size * 0.12)}px Manrope, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('Б', 0, size * 0.005);
      ctx.restore();
      const gloss = ctx.createRadialGradient(cx - r * .36, cy - r * .42, 0, cx - r * .36, cy - r * .42, r * .92);
      gloss.addColorStop(0, 'rgba(255,255,255,.55)'); gloss.addColorStop(.22, 'rgba(255,255,255,.13)'); gloss.addColorStop(.56, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(cx, cy, r * .95, 0, Math.PI * 2); ctx.fillStyle = gloss; ctx.fill();
    };
    const weightedIndex = () => {
      const total = prizes.reduce((sum, _, i) => sum + (weights[i] || 1), 0);
      let pick = Math.random() * total;
      for (let i = 0; i < prizes.length; i++) {
        pick -= (weights[i] || 1);
        if (pick <= 0) return i;
      }
      return prizes.length - 1;
    };
    const highlightChip = index => chips.forEach((chip, i) => chip.classList.toggle('is-active', i === index));
    const resetDemo = () => {
      if (animationId) cancelAnimationFrame(animationId);
      rotation = rotation % (Math.PI * 2);
      activeIndex = -1;
      spinning = false;
      wheelSpinBtn.disabled = false;
      wheelResetBtn.classList.remove('is-visible');
      highlightChip(-1);
      setResult('Нажмите «Крутить колесо»');
      drawWheel();
    };
    const spin = () => {
      if (spinning) return;
      spinning = true;
      wheelSpinBtn.disabled = true;
      wheelResetBtn.classList.remove('is-visible');
      const winner = weightedIndex();
      activeIndex = winner;
      const extraSpins = 6 + Math.floor(Math.random() * 2);
      const target = rotation + Math.PI * 2 * extraSpins - winner * angle;
      const start = rotation;
      const duration = 5600;
      const t0 = performance.now();
      const easeOut = t => 1 - Math.pow(1 - t, 4);
      const tick = now => {
        const progress = Math.min(1, (now - t0) / duration);
        rotation = start + (target - start) * easeOut(progress);
        drawWheel();
        if (progress < 1) animationId = requestAnimationFrame(tick);
        else {
          spinning = false;
          rotation = target % (Math.PI * 2);
          drawWheel();
          highlightChip(winner);
          const value = prizes[winner];
          const wonText = value > 0 ? `+${value} Б` : '0 Б';
          const note = value > 0 ? `Поздравляем! В демо-режиме вам выпал приз ${value} бонусов.` : 'Сегодня удача была рядом — попробуйте снова в демо-режиме.';
          setResult(wonText, note, value > 0);
          wheelResetBtn.classList.add('is-visible');
          notify(value > 0 ? `Вы выиграли ${value} бонусов` : 'На этот раз без бонусов');
        }
      };
      animationId = requestAnimationFrame(tick);
    };
    wheelSpinBtn.addEventListener('click', spin);
    wheelResetBtn?.addEventListener('click', resetDemo);
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('screenchange', e => {
      if (e.detail?.screen === 'wheel') setTimeout(resizeCanvas, 0);
    });
    resizeCanvas();
  }

  render(current);
})();
