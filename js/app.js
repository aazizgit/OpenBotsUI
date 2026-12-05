(() => {
    const toast = document.getElementById('toast');
    let timer;
    const notify = message => {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove('show'), 2200);
    };

    document.addEventListener('click', event => {
        const el = event.target.closest('[data-message]');
        if (el) notify(el.dataset.message);
    });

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
            const favorite = btn.classList.contains('is-favorite');
            btn.setAttribute('aria-pressed', String(favorite));
            btn.setAttribute('aria-label', favorite ? 'Убрать из избранного' : 'В избранное');
            notify(btn.classList.contains('is-favorite') ? 'Добавлено в избранное' : 'Удалено из избранного');
        })
    );

    const qrOpen = document.getElementById('qrOpen');
    const qrDialog = document.getElementById('qrDialog');
    qrOpen.addEventListener('click', () => qrDialog.showModal());
    qrDialog.addEventListener('click', e => { if (e.target === qrDialog) qrDialog.close(); });
    // Native touch scrolling with sentinel slides: continuous in both directions.
    const track = document.getElementById('promoTrack');
    const realSlides = [...track.children];
    const count = realSlides.length;
    function clone(slide) {
        const copy = slide.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('button, a, [tabindex]').forEach(el => el.tabIndex = -1);
        return copy;
    }
    track.prepend(clone(realSlides[count - 1]));
    track.append(clone(realSlides[0]));
    const slides = [...track.children];
    const dotsContainer = document.getElementById('promoDots');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let position = 1, auto, scrollTimer, dragging = false;
    const x = i => slides[i].offsetLeft - track.offsetLeft;
    const logical = i => (i - 1 + count) % count;
    const dots = realSlides.map((_, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'promo-dot';
        button.setAttribute('aria-label', `Предложение ${i + 1}`);
        button.addEventListener('click', () => {
            settle();
            // Animate one step, not backwards through all slides, at the wrap point.
            const target = position === count && i === 0 ? count + 1 : position === 1 && i === count - 1 ? 0 : i + 1;
            go(target); restart();
        });
        return button;
    });
    dotsContainer.replaceChildren(...dots);
    function mark() {
        dots.forEach((dot,i) => {
            const active = i === logical(position);
            dot.classList.toggle('active',active);
            dot.setAttribute('aria-current',active ? 'true':'false');
        });
    }
    function go(i, smooth = true) {
        position = Math.max(0, Math.min(count + 1, i));
        track.scrollTo({left:x(position), behavior:smooth && !reduced.matches ? 'smooth':'instant'});
        mark();
        if (!smooth || reduced.matches) settle();
    }
    function settle() {
        if (dragging) return;
        clearTimeout(scrollTimer);
        const offset = track.scrollLeft;
        position = slides.reduce((best,_,i) => Math.abs(x(i)-offset) < Math.abs(x(best)-offset) ? i : best, 0);
        // Only jump from a fully reached duplicate, so the change is invisible.
        if ((position === 0 || position === count+1) && Math.abs(x(position)-offset) <= 2) {
            position = position === 0 ? count : 1;
            track.scrollTo({left:x(position),behavior:'instant'});
        }
        mark();
    }
    function restart() {
        clearTimeout(auto);
        if (!document.hidden && !reduced.matches && !dragging) {
            auto = setTimeout(() => { settle(); go(position + 1); restart(); }, 10000);
        }
    }
    track.addEventListener('scroll', () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(settle, 160);
    }, {passive:true});
    track.addEventListener('scrollend', settle);
    track.addEventListener('pointerdown', () => { dragging = true; clearTimeout(auto); });
    function release() { if (!dragging) return; dragging = false; clearTimeout(scrollTimer); scrollTimer = setTimeout(settle, 160); restart(); }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    track.addEventListener('wheel', restart, {passive:true});
    document.addEventListener('visibilitychange', restart);
    window.addEventListener('resize', () => { go(logical(position)+1, false); restart(); });
    reduced.addEventListener('change', restart);
    go(1,false); restart();
})();
