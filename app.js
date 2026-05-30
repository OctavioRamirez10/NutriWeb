// =====================================================
//  NUTRICIONISTA EVE ROMERO — app.js  (validado)
// =====================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ================================================
     NAVBAR — scroll + light/dark + active links
     ================================================ */
  const navbar  = document.getElementById('navbar');
  const sections = [...document.querySelectorAll('section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-menu a')];

  const updateNavbar = () => {
    const heroH = document.querySelector('.hero')?.offsetHeight || window.innerHeight;
    const scrolled = window.scrollY > 40;
    const pastHero = window.scrollY > heroH - 100;
    navbar.classList.toggle('scrolled', scrolled);
    navbar.classList.toggle('light', pastHero);

    // Active link highlight
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* ================================================
     BURGER MENU
     ================================================ */
  const burger  = document.getElementById('burger');
  const navMenu = document.getElementById('navMenu');

  const closeMobile = () => {
    navMenu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.querySelectorAll('span').forEach(s => s.style.cssText = '');
    document.body.style.overflow = '';
  };

  burger.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const s = burger.querySelectorAll('span');
    if (open) {
      s[0].style.cssText = 'transform:rotate(45deg) translate(5px,5px)';
      s[1].style.cssText = 'opacity:0;transform:scaleX(0)';
      s[2].style.cssText = 'transform:rotate(-45deg) translate(5px,-5px)';
    } else {
      closeMobile();
    }
  });

  navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobile));

  // Close on outside click
  document.addEventListener('click', e => {
    if (navMenu.classList.contains('open') && !navbar.contains(e.target)) closeMobile();
  });

  /* ================================================
     SMOOTH SCROLL
     ================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ================================================
     SCROLL ANIMATIONS (fade-in)
     ================================================ */
  const fadeEls = document.querySelectorAll('.fade-in');

  const reveal = () => {
    fadeEls.forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add('visible');
      }
    });
  };
  reveal();
  window.addEventListener('scroll', reveal, { passive: true });

  /* ================================================
     COUNTER ANIMATION
     ================================================ */
  const statNums = document.querySelectorAll('.stat-n');
  let counted = false;

  const runCounters = () => {
    if (counted) return;
    const heroStats = document.querySelector('.hero-stats');
    if (!heroStats) return;
    if (heroStats.getBoundingClientRect().top < window.innerHeight * 0.95) {
      counted = true;
      statNums.forEach(el => {
        const target = +el.dataset.target;
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        let cur = 0;
        const inc = target / (1200 / 16);
        const timer = setInterval(() => {
          cur = Math.min(cur + inc, target);
          // Format: number first, then suffix (e.g. "500+" or "98%")
          el.textContent = Math.floor(cur) + (suffix || prefix);
          if (cur >= target) {
            clearInterval(timer);
            // Final display with correct prefix/suffix
            if (prefix) el.textContent = prefix + target;
            else el.textContent = target + suffix;
          }
        }, 16);
      });
    }
  };
  window.addEventListener('scroll', runCounters, { passive: true });
  runCounters();

  /* ================================================
     CONTACT FORM — validation + submit
     ================================================ */
  const form   = document.getElementById('contactForm');
  const formOk = document.getElementById('formOk');

  const validators = {
    fname:    v => v.trim().length >= 2   ? '' : 'Ingresá tu nombre (mín. 2 caracteres)',
    femail:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Ingresá un email válido',
    fphone:   v => v === '' || /^[\d\s\+\-\(\)]{6,}$/.test(v) ? '' : 'Teléfono inválido',
    fservice: v => v !== '' ? '' : '',   // optional
    fmsg:     v => v === '' || v.trim().length >= 5 ? '' : 'El mensaje es muy corto',
  };

  const showError = (id, msg) => {
    const input = document.getElementById(id);
    if (!input) return;
    let err = input.parentElement.querySelector('.field-error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field-error';
      input.parentElement.appendChild(err);
    }
    err.textContent = msg;
    input.classList.toggle('input-error', !!msg);
    input.classList.toggle('input-ok',    !msg && input.value);
  };

  Object.keys(validators).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    const validate = () => showError(id, validators[id](input.value));
    input.addEventListener('blur',  validate);
    input.addEventListener('input', () => {
      if (input.classList.contains('input-error')) validate();
    });
  });

  form?.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    Object.keys(validators).forEach(id => {
      const input = document.getElementById(id);
      if (!input) return;
      const msg = validators[id](input.value);
      showError(id, msg);
      if (msg) valid = false;
    });

    if (!valid) {
      // Shake animation on first error
      const firstErr = form.querySelector('.input-error');
      firstErr?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstErr?.focus();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Enviando…';

    setTimeout(() => {
      form.style.display    = 'none';
      formOk.classList.add('show');
      showToast('¡Consulta enviada! Te respondo pronto 🎉', 'success');
    }, 1500);
  });

  /* ================================================
     HERO PARALLAX
     ================================================ */
  const heroBg = document.getElementById('heroBg');
  if (heroBg && window.innerWidth > 768) {
    window.addEventListener('scroll', () => {
      if (window.scrollY < window.innerHeight) {
        heroBg.style.transform = `translateY(${window.scrollY * 0.22}px)`;
      }
    }, { passive: true });
  }

  /* ================================================
     TOAST NOTIFICATION
     ================================================ */
  function showToast(msg, type = 'info') {
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('toast-show'));
    setTimeout(() => {
      t.classList.remove('toast-show');
      setTimeout(() => t.remove(), 400);
    }, 4000);
  }

  /* ================================================
     WHATSAPP FLOATING BUTTON — show after scroll
     ================================================ */
  const waBtn = document.getElementById('waFloat');
  if (waBtn) {
    window.addEventListener('scroll', () => {
      waBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
  }

  /* ================================================
     BACK TO TOP BUTTON
     ================================================ */
  const topBtn = document.getElementById('backTop');
  if (topBtn) {
    window.addEventListener('scroll', () => {
      topBtn.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ================================================
     CARD HOVER — tilt effect (subtle)
     ================================================ */
  document.querySelectorAll('.card:not(.card-featured)').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ================================================
     TESTIMONIALS AUTO-SCROLL (mobile)
     ================================================ */
  const testiGrid = document.querySelector('.testi-grid');
  if (testiGrid && window.innerWidth < 640) {
    let isDragging = false, startX = 0, scrollLeft = 0;
    testiGrid.style.overflowX = 'auto';
    testiGrid.style.scrollSnapType = 'x mandatory';
    [...testiGrid.children].forEach(c => c.style.scrollSnapAlign = 'start');

    testiGrid.addEventListener('mousedown',  e => { isDragging = true; startX = e.pageX - testiGrid.offsetLeft; scrollLeft = testiGrid.scrollLeft; });
    testiGrid.addEventListener('mouseleave', ()  => isDragging = false);
    testiGrid.addEventListener('mouseup',    ()  => isDragging = false);
    testiGrid.addEventListener('mousemove',  e  => {
      if (!isDragging) return;
      e.preventDefault();
      testiGrid.scrollLeft = scrollLeft - (e.pageX - testiGrid.offsetLeft - startX);
    });
  }

});
