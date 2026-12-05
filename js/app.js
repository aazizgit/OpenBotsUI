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
            notify(favorite ? 'Добавлено в избранное' : 'Удалено из избранного');
        })
    );

    const qrOpen = document.getElementById('qrOpen');
    const qrDialog = document.getElementById('qrDialog');
    qrOpen.addEventListener('click', () => qrDialog.showModal());
    qrDialog.addEventListener('click', e => { if (e.target === qrDialog) qrDialog.close(); });

    const viewport = document.getElementById('promoViewport');
    const track = document.getElementById('promoTrack');
    const baseSlides = [...track.children];
    const count = baseSlides.length;
    const clone = slide => {
        const copy = slide.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        return copy;
    };
    track.prepend(clone(baseSlides[count - 1]));
    track.append(clone(baseSlides[0]));

    const dots = baseSlides.map((_, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'promo-dot';
        button.setAttribute('aria-label', `Предложение ${i + 1}`);
        button.addEventListener('click', () => !busy && jump(i + 1));
        return button;
    });
    document.getElementById('promoDots').replaceChildren(...dots);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 680;
    let position = 1;
    let busy = false;
    let autoTimer = 0;
    let settleTimer = 0;
    let drag = null;

    const gap = () => parseFloat(getComputedStyle(track).gap || getComputedStyle(track).columnGap || 0) || 0;
    const stepWidth = () => baseSlides[0].getBoundingClientRect().width + gap();
    const logical = idx => (idx - 1 + count) % count;

    function updateDots() {
        const active = logical(position);
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === active);
            dot.setAttribute('aria-current', i === active ? 'true' : 'false');
        });
        baseSlides.forEach((slide, i) => { slide.inert = i !== active; });
    }

    function paint(offset = 0, animate = false) {
        track.style.transition = animate && !reduced.matches ? `transform ${duration}ms cubic-bezier(.22,.61,.36,1)` : 'none';
        track.style.transform = `translate3d(${(-position * stepWidth()) + offset}px,0,0)`;
    }

    function restartAuto() {
        clearTimeout(autoTimer);
        if (!document.hidden && !busy && !drag && !reduced.matches) {
            autoTimer = window.setTimeout(() => jump(position + 1), 10000);
        }
    }

    function normalizeAfterLoop() {
        if (position === 0) position = count;
        if (position === count + 1) position = 1;
        busy = false;
        paint(0, false);
        updateDots();
        restartAuto();
    }

    function jump(nextPosition) {
        clearTimeout(autoTimer);
        clearTimeout(settleTimer);
        busy = true;
        position = nextPosition;
        updateDots();
        if (reduced.matches) {
            normalizeAfterLoop();
            return;
        }
        paint(0, true);
        settleTimer = window.setTimeout(normalizeAfterLoop, duration + 25);
    }

    viewport.addEventListener('touchstart', event => {
        if (busy || drag) return;
        const t = event.changedTouches[0];
        drag = { x0: t.clientX, y0: t.clientY, dx: 0, axis: null };
        clearTimeout(autoTimer);
    }, { passive: true });

    viewport.addEventListener('touchmove', event => {
        if (!drag || busy) return;
        const t = event.changedTouches[0];
        const dx = t.clientX - drag.x0;
        const dy = t.clientY - drag.y0;
        if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
            drag.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
        }
        if (drag.axis !== 'x') return;
        drag.dx = Math.max(-48, Math.min(48, dx * 0.35));
        paint(drag.dx, false);
        event.preventDefault();
    }, { passive: false });

    function finishTouch(cancelled = false) {
        if (!drag || busy) {
            drag = null;
            restartAuto();
            return;
        }
        const { axis, dx } = drag;
        drag = null;
        if (axis !== 'x' || cancelled) {
            paint(0, true);
            settleTimer = window.setTimeout(() => { busy = false; restartAuto(); }, duration);
            busy = true;
            return;
        }
        const threshold = 26;
        const step = Math.abs(dx) >= threshold ? (dx < 0 ? 1 : -1) : 0;
        jump(position + step);
    }

    viewport.addEventListener('touchend', () => finishTouch(false), { passive: true });
    viewport.addEventListener('touchcancel', () => finishTouch(true), { passive: true });
    viewport.addEventListener('dragstart', event => event.preventDefault());
    document.addEventListener('visibilitychange', restartAuto);
    window.addEventListener('resize', normalizeAfterLoop);
    reduced.addEventListener('change', normalizeAfterLoop);
    track.addEventListener('transitionend', event => {
        if (event.target === track && event.propertyName === 'transform' && busy) {
            clearTimeout(settleTimer);
            normalizeAfterLoop();
        }
    });

    normalizeAfterLoop();
})();