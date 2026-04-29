(function() {
    'use strict';
    const nav = document.getElementById('nav');
    const sideNav = document.getElementById('sideNav');
    const fab = document.getElementById('fab');
    const prog = document.getElementById('prog');
    const STORAGE_KEY = 'sitio3barras_checklist';

    // ─── Scroll ───
    let ticking = false;
    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                const s = window.scrollY;
                const h = document.body.scrollHeight - window.innerHeight;
                if (nav) nav.classList.toggle('solid', s > 60);
                if (prog) prog.style.width = (s / h * 100) + '%';
                if (fab) fab.classList.toggle('on', s > 400);
                if (sideNav) sideNav.classList.toggle('on', s > 600);
                document.querySelectorAll('[data-parallax] img').forEach(img => {
                    const rect = img.parentElement.getBoundingClientRect();
                    if (rect.bottom > 0 && rect.top < window.innerHeight) {
                        const off = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.12;
                        img.style.transform = 'translateY(' + off + 'px)';
                    }
                });
                ticking = false;
            });
            ticking = true;
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    // ─── Share ───
    window.doShare = () => {
        if (navigator.share) navigator.share({ title: document.title, url: location.href });
        else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(() => alert('Link copiado!'));
    };

    // ─── Reveal ───
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); revealObs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -64px 0px', threshold: 0.05 });
    document.querySelectorAll('.r').forEach(el => revealObs.observe(el));

    // ─── Segment bars ───
    const barObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); barObs.unobserve(e.target); } });
    }, { threshold: 0.3 });
    document.querySelectorAll('.segment-card').forEach(el => barObs.observe(el));

    // ─── Side nav active ───
    const dots = document.querySelectorAll('.side-dot');
    const activeObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const id = e.target.id;
                dots.forEach(d => d.classList.toggle('active', d.dataset.section === id));
            }
        });
    }, { rootMargin: '-30% 0px -50% 0px' });
    ['funnel','parte1','parte2','parte3','parte4','parte5','parte6'].forEach(id => {
        const el = document.getElementById(id);
        if (el) activeObs.observe(el);
    });

    // ─── Checklist with localStorage ───
    const allChecks = document.querySelectorAll('.checklist li');
    const totalChecks = allChecks.length;
    let savedState = {};
    try { savedState = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch(e) {}

    function updateProgress() {
        const done = document.querySelectorAll('.checklist li.done').length;
        const fill = document.getElementById('checkFill');
        const count = document.getElementById('checkCount');
        if (fill) fill.style.width = (done / totalChecks * 100) + '%';
        if (count) count.textContent = done + '/' + totalChecks;
    }

    allChecks.forEach((li, i) => {
        if (savedState[i]) li.classList.add('done');
        li.addEventListener('click', () => {
            li.classList.toggle('done');
            const state = {};
            allChecks.forEach((l, j) => { if (l.classList.contains('done')) state[j] = true; });
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e) {}
            updateProgress();
        });
    });
    updateProgress();

    // ─── Copy email ───
    window.copyEmail = function(btn) {
        const block = btn.closest('.email-block');
        const body = block.querySelector('.email-body');
        const text = body.innerText;
        navigator.clipboard.writeText(text).then(() => {
            btn.classList.add('copied');
            btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg> Copiado';
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copiar';
            }, 2000);
        });
    };

    // ─── Copy WhatsApp ───
    window.copyWa = function(btn) {
        const card = btn.closest('.wa-card');
        const ps = card.querySelectorAll('p');
        let text = '';
        ps.forEach(p => { text += p.innerText + '\n'; });
        navigator.clipboard.writeText(text.trim()).then(() => {
            btn.classList.add('copied');
            btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg> Copiado';
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copiar';
            }, 2000);
        });
    };

    // ─── Funnel SVG ───
    const funnelSvg = document.querySelector('.funnel-svg');
    if (funnelSvg) {
        const funObs = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    const shape = funnelSvg.querySelector('.fun-shape');
                    if (shape) { shape.style.transition = 'opacity 1.4s cubic-bezier(0.22,1,0.36,1)'; requestAnimationFrame(() => { shape.style.opacity = '1'; }); }
                    funnelSvg.querySelectorAll('.fun-particle').forEach((p, i) => {
                        p.animate([{cy:80,opacity:0},{cy:80,opacity:0.8,offset:0.05},{cy:400,opacity:0.8,offset:0.95},{cy:400,opacity:0}],
                            {duration:3200,delay:800+i*600,iterations:Infinity,easing:'cubic-bezier(0.5,0,0.5,1)'});
                    });
                    funObs.disconnect();
                }
            });
        }, { threshold: 0.3 });
        funObs.observe(funnelSvg);
    }
})();