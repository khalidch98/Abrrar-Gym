/* ========================================
   ABRARR GYM - JavaScript (Optimized Performance)
   ======================================== */

(function() {
    'use strict';

    // ========================================
    // CACHED DOM ELEMENTS
    // ========================================
    const bgLayers = document.querySelectorAll('.bg-layer');
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const langModal = document.getElementById('langModal');
    const langButtons = document.querySelectorAll('.lang-btn');
    const langSwitcher = document.getElementById('langSwitcher');
    const currentLangFlag = document.querySelector('.current-lang-flag');
    const currentLangText = document.querySelector('.current-lang-text');
    const programCards = document.querySelectorAll('.program-card');
    const statNumbers = document.querySelectorAll('.stat-number');
    const heroStats = document.querySelector('.hero-stats');

    // ========================================
    // STATE
    // ========================================
    let ticking = false;
    let lastScrollY = 0;
    let animated = false;

    // ========================================
    // UTILITIES
    // ========================================
    function rafThrottle(fn) {
        return function(...args) {
            if (!ticking) {
                requestAnimationFrame(() => {
                    fn(...args);
                    ticking = false;
                });
                ticking = true;
            }
        };
    }

    // ========================================
    // PARALLAX BACKGROUND (Optimized with rAF)
    // ========================================
    function updateParallax() {
        const scrollY = window.scrollY;
        bgLayers.forEach(layer => {
            const speed = parseFloat(layer.dataset.speed) || 0.1;
            const yPos = -(scrollY * speed);
            layer.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });
    }

    // ========================================
    // SCROLL HANDLER (Consolidated)
    // ========================================
    function onScroll() {
        const scrollY = window.scrollY;

        // Navbar scroll effect
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Parallax
        updateParallax();

        lastScrollY = scrollY;
    }

    // ========================================
    // INTERSECTION OBSERVER FOR REVEAL ANIMATIONS
    // ========================================
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    });

    const staggerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                staggerObserver.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    });

    // ========================================
    // COUNTER ANIMATION
    // ========================================
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                animateCounters();
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    function animateCounters() {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-count'), 10);
            const duration = 1500;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
                stat.textContent = Math.floor(target * eased);

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    stat.textContent = target;
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }

    // ========================================
    // LANGUAGE HANDLING
    // ========================================
    function applyLanguage(lang) {
        document.documentElement.lang = lang;
        document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (window.translations?.[lang]?.[key]) {
                if (key.includes('insurance.desc') || key.includes('schedule.note')) {
                    el.innerHTML = window.translations[lang][key];
                } else {
                    el.textContent = window.translations[lang][key];
                }
            }
        });

        if (lang === 'fr') {
            currentLangFlag.textContent = '🇫🇷';
            currentLangText.textContent = 'FR';
        } else if (lang === 'ar') {
            currentLangFlag.textContent = '🇲🇦';
            currentLangText.textContent = 'AR';
        }

        const titleEl = document.querySelector('title[data-i18n="site.title"]');
        const descEl = document.querySelector('meta[name="description"][data-i18n="site.description"]');
        if (titleEl && window.translations?.[lang]?.['site.title']) {
            document.title = window.translations[lang]['site.title'];
        }
        if (descEl && window.translations?.[lang]?.['site.description']) {
            descEl.setAttribute('content', window.translations[lang]['site.description']);
        }
    }

    function selectLanguage(lang) {
        localStorage.setItem('abrarr-lang', lang);
        applyLanguage(lang);
        langModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    function initLanguage() {
        const savedLang = localStorage.getItem('abrarr-lang');
        if (!savedLang) {
            langModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            applyLanguage(savedLang);
        }

        langButtons.forEach(btn => {
            btn.addEventListener('click', () => selectLanguage(btn.dataset.lang));
        });

        if (langSwitcher) {
            langSwitcher.addEventListener('click', () => {
                langModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        langModal.addEventListener('click', (e) => {
            if (e.target === langModal && localStorage.getItem('abrarr-lang')) {
                langModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && langModal.classList.contains('active') && localStorage.getItem('abrarr-lang')) {
                langModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // ========================================
    // PROGRAM CARDS (Flip)
    // ========================================
    function initProgramCards() {
        programCards.forEach(card => {
            const front = card.querySelector('.program-card-front');
            const closeBtn = card.querySelector('.close-flip');
            const backCta = card.querySelector('.program-card-back .program-cta');

            front?.addEventListener('click', (e) => {
                if (!e.target.closest('.program-cta')) {
                    card.classList.add('flipped');
                }
            });

            closeBtn?.addEventListener('click', (e) => {
                e.stopPropagation();
                card.classList.remove('flipped');
            });

            backCta?.addEventListener('click', () => {
                card.classList.remove('flipped');
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.program-card')) {
                programCards.forEach(card => card.classList.remove('flipped'));
            }
        });
    }

    // ========================================
    // NAVIGATION
    // ========================================
    function initNavigation() {
        navToggle?.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    const offsetTop = targetSection.offsetTop - 80;
                    window.scrollTo({ top: offsetTop, behavior: 'smooth' });
                }
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }

    // ========================================
    // HOVER EFFECTS (Optimized - CSS preferred, minimal JS)
    // ========================================
    function initHoverEffects() {
        const heroButtons = document.querySelectorAll('.hero-buttons .btn');
        heroButtons.forEach(btn => {
            btn.addEventListener('mouseenter', () => btn.style.transform = 'translateY(-4px) scale(1.02)');
            btn.addEventListener('mouseleave', () => btn.style.transform = '');
        });

        programCards.forEach(card => {
            const icon = card.querySelector('.program-icon');
            if (icon) {
                card.addEventListener('mouseenter', () => icon.style.transform = 'scale(1.1) rotate(5deg)');
                card.addEventListener('mouseleave', () => icon.style.transform = '');
            }
        });

        const ctaCards = document.querySelectorAll('.cta-card');
        ctaCards.forEach(card => {
            const icon = card.querySelector('.cta-icon');
            if (icon) {
                card.addEventListener('mouseenter', () => icon.style.transform = 'scale(1.15)');
                card.addEventListener('mouseleave', () => icon.style.transform = '');
            }
        });
    }

    // ========================================
    // INITIALIZATION
    // ========================================
    function init() {
        // Language
        initLanguage();

        // Program cards
        initProgramCards();

        // Navigation
        initNavigation();

        // Hover effects
        initHoverEffects();

        // Observe reveal elements
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
        document.querySelectorAll('.reveal-stagger').forEach(el => staggerObserver.observe(el));

        // Observe counter
        if (heroStats) counterObserver.observe(heroStats);

        // Scroll listener (consolidated, throttled with rAF)
        window.addEventListener('scroll', rafThrottle(onScroll), { passive: true });

        // Initial check
        onScroll();
    }

    // Start when DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();