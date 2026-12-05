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
    // Controlled one-slide gestures; no native fling or competing scroll-snap.
    const viewport = document.getElementById('promoViewport');
    const track = document.getElementById('promoTrack');
    const realSlides = [...track.children];
    const count = realSlides.length;
    function clone(slide) {
        const copy = slide.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        return copy;
    }
    track.prepend(clone(realSlides[count - 1]));
    track.append(clone(realSlides[0]));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 520;
    let position = 1, auto, animationTimer, animating = false, gesture = null;
    let suppressClickUntil = 0;
    const stride = () => realSlides[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const logical = i => (i - 1 + count) % count;
    const dots = realSlides.map((_, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'promo-dot';
        button.setAttribute('aria-label', `Предложение ${i + 1}`);
        button.addEventListener('click', () => {
            if (animating || gesture) return;
            const target = position === count && i === 0 ? count + 1 : position === 1 && i === count - 1 ? 0 : i + 1;
            go(target);
        });
        return button;
    });
    document.getElementById('promoDots').replaceChildren(...dots);
    function mark() {
        const activeIndex = logical(position);
        dots.forEach((dot,i) => {
            dot.classList.toggle('active', i === activeIndex);
            dot.setAttribute('aria-current', i === activeIndex ? 'true' : 'false');
        });
        realSlides.forEach((slide,i) => { slide.inert = i !== activeIndex; });
    }
    function paint(dx = 0, animate = false) {
        track.style.transition = animate && !reduced.matches ? `transform ${duration}ms cubic-bezier(.22,.61,.36,1)` : 'none';
        track.style.transform = `translate3d(${-position * stride() + dx}px,0,0)`;
    }
    function restart() {
        clearTimeout(auto);
        if (!document.hidden && !reduced.matches && !gesture && !animating) auto = setTimeout(() => go(position + 1), 10000);
    }
    function finish() {
        clearTimeout(animationTimer);
        if (position === 0) position = count;
        else if (position === count + 1) position = 1;
        animating = false;
        paint(); mark(); restart();
    }
    function go(target) {
        clearTimeout(auto); clearTimeout(animationTimer);
        position = Math.max(0, Math.min(count + 1, target));
        mark();
        if (reduced.matches) { finish(); return; }
        animating = true;
        paint(0, true);
        animationTimer = setTimeout(finish, duration + 30);
    }
    track.addEventListener('transitionend', e => {
        if (e.target === track && e.propertyName === 'transform' && animating) finish();
    });
    viewport.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0 || animating || gesture) return;
        clearTimeout(auto);
        gesture = { id:e.pointerId, x:e.clientX, y:e.clientY, dx:0, axis:null };
    });
    window.addEventListener('pointermove', e => {
        if (!gesture || e.pointerId !== gesture.id) return;
        const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
        if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 8) {
            gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
            if (gesture.axis === 'x') viewport.setPointerCapture(e.pointerId);
            else { gesture = null; restart(); return; }
        }
        if (gesture.axis !== 'x') return;
        gesture.dx = Math.max(-stride(), Math.min(stride(), dx));
        paint(gesture.dx);
        if (e.cancelable) e.preventDefault();
    }, {passive:false});
    function release(e, cancelled = false) {
        if (!gesture || e.pointerId !== gesture.id) return;
        const g = gesture; gesture = null;
        if (viewport.hasPointerCapture(e.pointerId)) viewport.releasePointerCapture(e.pointerId);
        if (g.axis !== 'x') { restart(); return; }
        suppressClickUntil = performance.now() + 450;
        const threshold = Math.max(36, Math.min(64, stride() * .16));
        const step = !cancelled && Math.abs(g.dx) >= threshold ? (g.dx < 0 ? 1 : -1) : 0;
        go(position + step);
    }
    window.addEventListener('pointerup', e => release(e));
    window.addEventListener('pointercancel', e => release(e, true));
    viewport.addEventListener('lostpointercapture', e => { if (e.target === viewport) release(e, true); });
    viewport.addEventListener('click', e => {
        if (performance.now() < suppressClickUntil || animating) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    viewport.addEventListener('dragstart', e => e.preventDefault());
    document.addEventListener('visibilitychange', restart);
    const resize = () => { gesture = null; finish(); };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(viewport);
    else window.addEventListener('resize', resize);
    reduced.addEventListener('change', finish);
    finish();
})();
