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

  const screens = [...document.querySelectorAll('[data-screen]')];
  const navButtons = [...document.querySelectorAll('.nav-item[data-screen-target]')];
  let currentScreen = 'home';
  let lastPrimaryScreen = 'home';

  function setActiveNav(screen) {
      navButtons.forEach(btn => {
          const active = btn.dataset.screenTarget === screen;
          btn.classList.toggle('active', active);
          if (active) btn.setAttribute('aria-current', 'page');
          else btn.removeAttribute('aria-current');
      });
  }

  function openScreen(screen, opts = {}) {
      currentScreen = screen;
      if (screen === 'home' || screen === 'bonuses') lastPrimaryScreen = screen;
      screens.forEach(node => {
          const show = node.dataset.screen === screen;
          node.hidden = !show;
          node.classList.toggle('is-active', show);
      });
      setActiveNav(screen === 'messages' ? lastPrimaryScreen : screen);
      if (!opts.preserveScroll) window.scrollTo({ top: 0, behavior: opts.instant ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', event => {
      const screenLink = event.target.closest('[data-open-screen]');
      if (screenLink) {
          openScreen(screenLink.dataset.openScreen);
          return;
      }
      const navTarget = event.target.closest('.nav-item[data-screen-target]');
      if (navTarget) {
          openScreen(navTarget.dataset.screenTarget);
          return;
      }
      const el = event.target.closest('[data-message]');
      if (el) notify(el.dataset.message);
  });

  document.querySelectorAll('.news-card[role="button"]').forEach(card => {
      card.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openScreen(card.dataset.openScreen || 'messages');
          }
      });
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
    const duration = 680; let position = 1, busy = false, autoTimer = 0, settleTimer = 0, drag = null;
    const gap = () => parseFloat(getComputedStyle(track).gap || getComputedStyle(track).columnGap || 0) || 0;
    const stepWidth = () => baseSlides[0].getBoundingClientRect().width + gap();
    const logical = idx => (idx - 1 + count) % count;
    const updateDots = () => { const active = logical(position); dots.forEach((dot,i)=>{dot.classList.toggle('active', i===active); dot.setAttribute('aria-current', i===active?'true':'false');}); baseSlides.forEach((slide,i)=>{slide.inert=i!==active;}); };
    const paint = (offset=0, animate=false) => { track.style.transition = animate && !reduced.matches ? `transform ${duration}ms cubic-bezier(.22,.61,.36,1)` : 'none'; track.style.transform = `translate3d(${(-position * stepWidth()) + offset}px,0,0)`; };
    const restartAuto = () => { clearTimeout(autoTimer); if (!document.hidden && !busy && !drag && !reduced.matches) autoTimer = window.setTimeout(() => jump(position + 1), 10000); };
    const normalizeAfterLoop = () => { if (position === 0) position = count; if (position === count + 1) position = 1; busy = false; paint(0,false); updateDots(); restartAuto(); };
    const jump = next => { clearTimeout(autoTimer); clearTimeout(settleTimer); busy = true; position = next; updateDots(); if (reduced.matches) return normalizeAfterLoop(); paint(0,true); settleTimer = window.setTimeout(normalizeAfterLoop, duration + 25); };
    viewport.addEventListener('touchstart', e => { if (busy || drag) return; const t=e.changedTouches[0]; drag={x0:t.clientX,y0:t.clientY,dx:0,axis:null}; clearTimeout(autoTimer); }, {passive:true});
    viewport.addEventListener('touchmove', e => { if (!drag || busy) return; const t=e.changedTouches[0], dx=t.clientX-drag.x0, dy=t.clientY-drag.y0; if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy))>10) drag.axis = Math.abs(dx) > Math.abs(dy)*1.15 ? 'x' : 'y'; if (drag.axis !== 'x') return; drag.dx=Math.max(-48,Math.min(48,dx*0.35)); paint(drag.dx,false); e.preventDefault(); }, {passive:false});
    const finishTouch = cancelled => { if (!drag || busy) { drag=null; restartAuto(); return; } const {axis,dx}=drag; drag=null; if (axis !== 'x' || cancelled) { busy=true; paint(0,true); settleTimer=window.setTimeout(()=>{busy=false;restartAuto();}, duration); return; } const step=Math.abs(dx)>=26 ? (dx<0?1:-1) : 0; jump(position+step); };
    viewport.addEventListener('touchend', () => finishTouch(false), {passive:true}); viewport.addEventListener('touchcancel', () => finishTouch(true), {passive:true}); viewport.addEventListener('dragstart', e => e.preventDefault()); document.addEventListener('visibilitychange', restartAuto); window.addEventListener('resize', normalizeAfterLoop); reduced.addEventListener('change', normalizeAfterLoop); track.addEventListener('transitionend', e => { if (e.target===track && e.propertyName==='transform' && busy) { clearTimeout(settleTimer); normalizeAfterLoop(); } });
    normalizeAfterLoop();
  }

  openScreen('home', {instant:true, preserveScroll:true});
})();
