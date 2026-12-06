(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  if (toggle && nav) {
    const header = document.querySelector('.site-header');
    // On phones the open menu hangs from the bottom of the header, wherever the header currently is on screen.
    const placeMenu = () => {
      if (header && window.innerWidth <= 900) nav.style.top = Math.max(header.getBoundingClientRect().bottom, 0) + 'px';
      else nav.style.top = '';
    };
    const setMenuOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));  // the button keeps one fixed name ("Menu"); its state is announced
      if (open) placeMenu();
    };
    window.addEventListener('scroll', () => { if (nav.classList.contains('is-open')) placeMenu(); }, { passive: true });

    // One click on the menu button opens or closes the navigation.
    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      setMenuOpen(!nav.classList.contains('is-open'));
    });

    // One click on any navigation link follows the link and closes the mobile menu.
    nav.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link) setMenuOpen(false);
    });

    // Close the menu with Escape or when the visitor clicks outside it.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenuOpen(false);
        toggle.focus();   // return keyboard focus to the menu button
      }
    });
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') &&
          !nav.contains(event.target) && !toggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    // Avoid leaving the mobile menu open after switching to a desktop layout.
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    });
  }
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
})();

// Gallery lightbox: opens the original full-size image for each app screen in the "Explore the app" cards.
(() => {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const img = box.querySelector('.lightbox-img');
  const caption = box.querySelector('.lightbox-caption');
  const closeBtn = box.querySelector('.lightbox-close');
  let lastTrigger = null;

  const open = (trigger) => {
    const thumb = trigger.querySelector('img');
    lastTrigger = trigger;
    img.src = trigger.dataset.full;
    img.alt = thumb ? thumb.alt : '';
    const title = trigger.closest('figure')?.querySelector('figcaption strong');
    caption.textContent = title ? title.textContent : '';
    box.hidden = false;
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  };

  const close = () => {
    if (box.hidden) return;
    box.hidden = true;
    img.removeAttribute('src');
    document.body.classList.remove('lightbox-open');
    if (lastTrigger) lastTrigger.focus();
  };

  document.querySelectorAll('.gallery-trigger').forEach((btn) => {
    btn.addEventListener('click', () => open(btn));
  });

  closeBtn.addEventListener('click', close);

  // Clicking the dark backdrop (anything outside the image) closes the viewer.
  box.addEventListener('click', (event) => {
    if (event.target !== img && event.target !== closeBtn) close();
  });

  document.addEventListener('keydown', (event) => {
    if (box.hidden) return;
    if (event.key === 'Escape') close();
    // Keep keyboard focus inside the lightbox while it is open.
    if (event.key === 'Tab') {
      event.preventDefault();
      closeBtn.focus();
    }
  });
})();


// Acknowledgements: show/hide with the button, and open automatically when linked to (e.g. from the footer).
(() => {
  const wrap = document.getElementById('acknowledgements');
  const btn = document.getElementById('ack-toggle');
  const panel = document.getElementById('ack-panel');
  if (!wrap || !btn || !panel) return;
  const icon = btn.querySelector('.ack-icon');
  const setOpen = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (icon) icon.textContent = open ? '\u2212' : '+';
  };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  const openFromLink = () => {
    if (location.hash === '#acknowledgements') {
      setOpen(true);
      wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
})();

// Menu: mark the section in view with aria-current (shown with an underline or bar and heavier text, not colour alone).
(() => {
  const links = Array.from(document.querySelectorAll('.primary-nav > a[href^="#"]:not(.nav-cta)'));
  const targets = new Map();
  links.forEach((a) => {
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (el) targets.set(el.id, { el, a });
  });
  if (!targets.size || !('IntersectionObserver' in window)) return;
  // Most specific section first: the Smart Card and acknowledgements sit inside the About block.
  const priority = ['contact', 'smart-card', 'about', 'explore-details'].filter((id) => targets.has(id));
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) visible.add(e.target.id); else visible.delete(e.target.id); });
    const current = priority.find((id) => visible.has(id));
    links.forEach((a) => a.removeAttribute('aria-current'));
    if (current) targets.get(current).a.setAttribute('aria-current', 'true');
  }, { rootMargin: '-30% 0px -60% 0px' });
  targets.forEach(({ el }) => io.observe(el));
})();

// Smart Card section: make the app image exactly as tall as the text block beside it (desktop/tablet only).
(() => {
  const intro = document.querySelector('.smartcard-intro');
  const img = intro && intro.querySelector('.smartcard-visual img');
  const copy = intro && intro.querySelector('.smartcard-copy');
  if (!img || !copy) return;
  const wide = window.matchMedia('(min-width: 801px)');
  const fit = () => {
    if (wide.matches && copy.offsetHeight > 0) {
      img.style.height = copy.offsetHeight + 'px';
      img.classList.add('is-fitted');
    } else {
      img.style.height = '';
      img.classList.remove('is-fitted');
    }
  };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(copy);
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
})();

