(() => {
    // Use a stable, untransformed interaction area; never intercept scrolling.
    const stage = document.getElementById('loyaltyTilt');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (stage) {
        let activePointer = null, frame = 0, pending = null;
        const clamp = value => Math.max(0, Math.min(1, value));
        const reset = () => {
            activePointer = null;
            if (frame) cancelAnimationFrame(frame);
            frame = 0; pending = null;
            stage.classList.remove('is-tilting');
            stage.style.setProperty('--tilt-x', '0deg');
            stage.style.setProperty('--tilt-y', '0deg');
        };
        const update = event => {
            if (motion.matches || !event.isPrimary) return;
            if (event.pointerType === 'touch' && activePointer !== event.pointerId) return;
            pending = { x: event.clientX, y: event.clientY };
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                if (!pending) return;
                const rect = stage.getBoundingClientRect();
                const x = clamp((pending.x - rect.left) / rect.width);
                const y = clamp((pending.y - rect.top) / rect.height);
                stage.style.setProperty('--tilt-x', `${(0.5 - y) * 14}deg`);
                stage.style.setProperty('--tilt-y', `${(x - 0.5) * 14}deg`);
                stage.style.setProperty('--glare-x', `${x * 100}%`);
                stage.style.setProperty('--glare-y', `${y * 100}%`);
                stage.classList.add('is-tilting');
                pending = null;
            });
        };
        stage.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') update(event); });
        stage.addEventListener('pointerdown', event => {
            if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
            activePointer = event.pointerId;
            update(event);
        });
        stage.addEventListener('pointermove', update, {passive:true});
        stage.addEventListener('pointerleave', reset);
        window.addEventListener('pointerup', event => {
            if (event.pointerId === activePointer) reset();
        }, {passive:true});
        window.addEventListener('pointercancel', event => {
            if (event.pointerId === activePointer) reset();
        }, {passive:true});
        window.addEventListener('scroll', () => { if (activePointer !== null) reset(); }, {passive:true});
        window.addEventListener('blur', reset);
        document.addEventListener('visibilitychange', reset);
        if (motion.addEventListener) motion.addEventListener('change', reset);
        else if (motion.addListener) motion.addListener(reset);
    }

    // Photos from public product catalogs. Keep the bundled fallback visible
    // until the external photo is successfully decoded; no broken-image icons.
    document.querySelectorAll('img[data-hires]').forEach(img => {
        const source = img.dataset.hires;
        const candidate = new Image();
        candidate.referrerPolicy = 'no-referrer';
        img.referrerPolicy = 'no-referrer';
        candidate.onload = () => {
            const fallback = img.getAttribute('src');
            img.addEventListener('error', () => { img.src = fallback; }, {once:true});
            img.src = source;
        };
        candidate.src = source;
    });
})();
