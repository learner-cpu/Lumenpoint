/**
 * LUMEN POINT — main.js  v2
 * ─────────────────────────────────────────────────────────
 * Navbar scroll state · Mobile menu · Smart stagger reveal
 * Parallax hero · Smooth scroll · Footer year · Form UX
 * Active nav link tracking
 */

'use strict';

/* ── Utility ──────────────────────────────────────────────── */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ══════════════════════════════════════════════════════════
   1. NAVBAR: glass effect on scroll
══════════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  let ticking = false;

  function update() {
    navbar.classList.toggle('is-scrolled', window.scrollY > 24);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });

  update();
})();

/* ══════════════════════════════════════════════════════════
   2. MOBILE NAV
══════════════════════════════════════════════════════════ */
(function initMobileNav() {
  const burger    = $('#navbar-burger');
  const mobileNav = $('#mobile-nav');
  if (!burger || !mobileNav) return;

  const open  = () => {
    burger.classList.add('is-open');
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    burger.classList.remove('is-open');
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', () =>
    burger.classList.contains('is-open') ? close() : open()
  );

  $$('.mobile-link, .mobile-link-cta').forEach(l => l.addEventListener('click', close));

  document.addEventListener('click', e => {
    if (!e.target.closest('#navbar')) close();
  });
})();

/* ══════════════════════════════════════════════════════════
   3. SMART STAGGER REVEAL (IntersectionObserver)
   Groups sibling .reveal-item elements in the same section
   and assigns data-delay indices before observing, so
   stagger fires correctly regardless of nth-child position
   in the full document tree.
══════════════════════════════════════════════════════════ */
(function initReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.reveal-item').forEach(el => {
      el.classList.add('is-visible');
      el.removeAttribute('data-delay');
    });
    return;
  }

  // Group reveal items by their parent container
  const SECTION_SELECTORS = [
    '.hero__content',
    '.services .container',
    '.services__grid',
    '.process .container',
    '.process__steps',
    '.why-us__grid',
    '.about .container',
    '.contact .container',
    '.contact__layout',
  ];

  SECTION_SELECTORS.forEach(sel => {
    const containers = $$(sel);
    containers.forEach(container => {
      const items = $$(':scope > .reveal-item', container);
      items.forEach((item, i) => {
        item.setAttribute('data-delay', Math.min(i, 5));
      });
    });
  });

  const heroContent = $('.hero__content');
  if (heroContent) {
    $$(':scope > .reveal-item', heroContent).forEach((item, i) => {
      const delays = [0, 1, 2, 3, 4];
      item.setAttribute('data-delay', delays[i] ?? 4);
      const ms = [180, 320, 460, 580, 700][i] ?? 700;
      item.style.transitionDelay = `${ms}ms`;
    });
  }

  // Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          
          // Clear the entrance transition lock after animation finishes
          setTimeout(() => {
            entry.target.classList.add('is-reveal-complete');
          }, 1000);

          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -48px 0px' }
  );

  $$('.reveal-item').forEach(el => observer.observe(el));
})();

/* ══════════════════════════════════════════════════════════
   4. INTERACTIVITY: card spotlight/tilt
   ══════════════════════════════════════════════════════════ */
(function initCardEffects() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  const cards = $$('.service-card, .why-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      const xc = rect.width / 2;
      const yc = rect.height / 2;
      const rotateX = (yc - y) / 12;
      const rotateY = (x - xc) / 12;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ══════════════════════════════════════════════════════════
   5. SMOOTH SCROLL for anchor links
══════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const id = anchor.getAttribute('href');
    if (id === '#') return;

    const target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();
    const navH = $('#navbar')?.offsetHeight ?? 68;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ══════════════════════════════════════════════════════════
   6. FOOTER YEAR
══════════════════════════════════════════════════════════ */
(function initFooterYear() {
  const el = $('#current-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ══════════════════════════════════════════════════════════
   7. CONTACT FORM: validation + submit UX
══════════════════════════════════════════════════════════ */
(function initContactForm() {
  const form   = $('#contact-form');
  const submit = $('#contact-submit');
  if (!form || !submit) return;

  const style = document.createElement('style');
  style.textContent = `
    .form-input.field-error {
      border-color: rgba(248,113,113,0.5) !important;
      box-shadow: 0 0 0 3px rgba(248,113,113,0.08) !important;
    }
    .form-input.field-error:focus {
      border-color: rgba(248,113,113,0.6) !important;
      box-shadow: 0 0 0 3px rgba(248,113,113,0.12) !important;
    }
  `;
  document.head.appendChild(style);

  $$('.form-input', form).forEach(input => {
    input.addEventListener('input', () => input.classList.remove('field-error'));
  });

  form.addEventListener('submit', e => {
    const name    = $('#contact-name');
    const email   = $('#contact-email');
    const message = $('#contact-message');
    let valid = true;

    [name, email, message].forEach(f => {
      f.classList.remove('field-error');
      if (!f.value.trim()) { f.classList.add('field-error'); valid = false; }
    });

    if (email?.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add('field-error');
      valid = false;
    }

    if (!valid) {
      e.preventDefault();
      const first = form.querySelector('.field-error');
      first?.focus();
      return;
    }

    submit.innerHTML = 'Opening email client…';
    submit.disabled = true;

    setTimeout(() => {
      submit.innerHTML = 'Send Message <span class="btn-arrow" aria-hidden="true">→</span>';
      submit.disabled = false;
    }, 3500);
  });
})();

/* ══════════════════════════════════════════════════════════
   8. ACTIVE NAV LINK on scroll
══════════════════════════════════════════════════════════ */
(function initActiveNav() {
  const navLinks = $$('.navbar__nav .nav-link');
  const sections = $$('section[id]');
  if (!navLinks.length || !sections.length) return;

  const NAV_H = 90;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${id}`;
          link.style.color = active ? 'var(--text-primary)' : '';
          link.style.background = active ? 'rgba(255,255,255,0.05)' : '';
        });
      });
    },
    { rootMargin: `-${NAV_H}px 0px -55% 0px`, threshold: 0 }
  );

  sections.forEach(s => observer.observe(s));
})();

/* ══════════════════════════════════════════════════════════
   9. SCROLL-HIDE scroll hint after first scroll
══════════════════════════════════════════════════════════ */
(function initScrollHint() {
  const hint = $('.hero__scroll-hint');
  if (!hint) return;

  function hideHint() {
    if (window.scrollY > 60) {
      hint.style.opacity = '0';
      hint.style.transition = 'opacity 0.6s';
      window.removeEventListener('scroll', hideHint);
    }
  }

  window.addEventListener('scroll', hideHint, { passive: true });
})();