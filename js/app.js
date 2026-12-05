(() => {
    const toast = document.getElementById('toast');
    let timer;
    const notify = message => {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove('show'), 2200);
    };

    document.querySelectorAll('[data-message]').forEach(el =>
        el.addEventListener('click', () => notify(el.dataset.message))
    );

    document.querySelectorAll('[data-tab]').forEach(el =>
        el.addEventListener('click', () => {
            const tab = el.dataset.tab;
            document.querySelectorAll('.nav-item').forEach(item => {
                const active = item.dataset.tab === tab;
                item.classList.toggle('active', active);
                if (active) item.setAttribute('aria-current', 'page');
                else item.removeAttribute('aria-current');
            });
            if (tab === 'Главная') window.scrollTo({ top: 0, behavior: 'smooth' });
            else notify(`Раздел «${tab}» — демонстрационный прототип`);
        })
    );

    document.querySelectorAll('.heart').forEach(btn =>
        btn.addEventListener('click', () => {
            btn.classList.toggle('is-favorite');
            btn.textContent = btn.classList.contains('is-favorite') ? '♥' : '♡';
            notify(btn.classList.contains('is-favorite') ? 'Добавлено в избранное' : 'Удалено из избранного');
        })
    );

    const qrOpen = document.getElementById('qrOpen');
    const qrDialog = document.getElementById('qrDialog');
    qrOpen.addEventListener('click', () => qrDialog.showModal());
    qrDialog.addEventListener('click', e => { if (e.target === qrDialog) qrDialog.close(); });
    // Native scroll-snap: supports touch, trackpad, accessible dot buttons and 10 s rotation.
    const track = document.getElementById('promoTrack');
    const slides = [...track.children];
    const dotsContainer = document.getElementById('promoDots');
    let index = 0, auto, scrollTimer;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    dotsContainer.replaceChildren(...slides.map((_, i) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'promo-dot';
      button.setAttribute('aria-label', `Предложение ${i + 1}`);
      button.addEventListener('click', () => { go(i); restart(); });
      return button;
    }));
    const dots = [...dotsContainer.children];
    function mark() { dots.forEach((dot,i) => { dot.classList.toggle('active',i===index); dot.setAttribute('aria-current', i===index ? 'true':'false'); }); }
    function go(i, smooth=true) { index = (i+slides.length)%slides.length; track.scrollTo({left:slides[index].offsetLeft-track.offsetLeft,behavior:smooth&&!reduced.matches?'smooth':'instant'}); mark(); }
    function restart() { clearInterval(auto); if(!document.hidden&&!reduced.matches) auto=setInterval(()=>go(index+1),10000); }
    track.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer=setTimeout(()=>{ const offset=track.scrollLeft; index=slides.reduce((best,s,i)=>Math.abs(s.offsetLeft-track.offsetLeft-offset)<Math.abs(slides[best].offsetLeft-track.offsetLeft-offset)?i:best,0); mark(); },100); },{passive:true});
    track.addEventListener('pointerdown',()=>clearInterval(auto));
    window.addEventListener('pointerup',restart); track.addEventListener('pointercancel',restart);
    track.addEventListener('wheel',restart,{passive:true});
    document.addEventListener('visibilitychange',restart);
    window.addEventListener('resize',()=>go(index,false));
    reduced.addEventListener('change',restart);
    mark(); restart();
})();
