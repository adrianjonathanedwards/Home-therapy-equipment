/**
 * The site's only behaviour script (contracts §6): quiet scroll reveals, the
 * header edge, the mobile menu, the gallery lightbox. Plain DOM, no
 * dependencies. Every feature has a working no-JS state: content is visible,
 * the menu is a <details>, a lightbox trigger is a link to the full image.
 */

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ==========================================================================
   Reveals: `[data-reveal]` gets `.is-revealed` as it enters the viewport.
   global.css owns the hidden state and the transition (only under
   `.js-motion` + no-preference), so this only flips a class.
   ========================================================================== */

function setUpReveals(): void {
  const SELECTOR = ['[data-reveal]', '[data-reveal-stagger]', '[data-draw]']
    .map((s) => `${s}:not(.is-revealed)`)
    .join(',');
  const pending = () => document.querySelectorAll<HTMLElement>(SELECTOR);
  if (pending().length === 0) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  pending().forEach((el) => io.observe(el));

  /* Backstop: an observer can miss an element that a jump (in-page anchor)
     carries from below the viewport to above it between two frames, and it would
     stay invisible for the visit. Re-check on scroll/resize until none are left. */
  let queued = false;
  const sweep = (): void => {
    queued = false;
    pending().forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add('is-revealed');
        io.unobserve(el);
      }
    });
    if (pending().length === 0) {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    }
  };
  function queue(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sweep);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  window.addEventListener('load', () => setTimeout(sweep, 400), { once: true });
}

/* ==========================================================================
   Header: `html.is-scrolled` once the page has moved, for the header's
   stronger edge. Pure decoration; the header works the same without it.
   ========================================================================== */

function setUpHeaderState(): void {
  let queued = false;
  const update = (): void => {
    queued = false;
    root.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  update();
}

/* ==========================================================================
   Mobile menu: a <details class="nav-mobile"> (works without this file).
   Here: lock page scroll while open (`html.nav-open`), Escape, outside click,
   close after choosing a link, close when the desktop nav takes over.
   ========================================================================== */

function setUpMobileNav(): void {
  const details = document.querySelector<HTMLDetailsElement>('.nav-mobile');
  if (!details) return;

  details.addEventListener('toggle', () => root.classList.toggle('nav-open', details.open));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && details.open) {
      details.open = false;
      details.querySelector('summary')?.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (details.open && !details.contains(e.target as Node)) details.open = false;
  });
  details.addEventListener('click', (e) => {
    /* A link was chosen, or the dimmed page under the panel (.nav-scrim) tapped. */
    if ((e.target as Element).closest('a, .nav-scrim')) details.open = false;
  });
  window.matchMedia('(width >= 64rem)').addEventListener('change', (m) => {
    if (m.matches) details.open = false;
  });
}

/* ==========================================================================
   Lightbox: <a data-lightbox data-lightbox-group="slug" href="full.jpg"> with
   the thumbnail <img> inside. Prev/next stay inside the group. The native
   <dialog> provides the focus trap, Escape and the inert background.
   ========================================================================== */

function setUpLightbox(): void {
  const dialog = document.querySelector<HTMLDialogElement>('dialog[data-lightbox-dialog]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const img = dialog.querySelector<HTMLImageElement>('.lb-img');
  const count = dialog.querySelector<HTMLElement>('.lb-count');
  if (!img || !count) return;

  let group: HTMLAnchorElement[] = [];
  let index = 0;

  const show = (next: number): void => {
    index = (next + group.length) % group.length;
    const trigger = group[index];
    img.src = trigger.href;
    img.alt = trigger.querySelector('img')?.alt || trigger.getAttribute('aria-label') || '';
    count.textContent = group.length > 1 ? `${index + 1} / ${group.length}` : '';
  };

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const trigger = (e.target as Element).closest<HTMLAnchorElement>('a[data-lightbox]');
    if (!trigger) return;
    e.preventDefault();
    const name = trigger.dataset.lightboxGroup ?? '';
    group = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-lightbox]')).filter(
      (a) => (a.dataset.lightboxGroup ?? '') === name,
    );
    dialog.toggleAttribute('data-single', group.length < 2);
    show(group.indexOf(trigger));
    root.classList.add('lb-open');
    dialog.showModal();
  });

  dialog.addEventListener('click', (e) => {
    const t = e.target as Element;
    const action = t.closest<HTMLElement>('[data-lb]')?.dataset.lb;
    if (action === 'close') dialog.close();
    else if (action === 'prev') show(index - 1);
    else if (action === 'next') show(index + 1);
    else if (!t.closest('.lb-img') && !t.closest('.lb-count')) dialog.close(); /* empty space around the photo */
  });

  dialog.addEventListener('keydown', (e) => {
    if (group.length < 2) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  /* Swipe, the touch twin of the arrow keys. */
  let startX = 0;
  let startY = 0;
  dialog.addEventListener(
    'touchstart',
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true },
  );
  dialog.addEventListener(
    'touchend',
    (e) => {
      if (group.length < 2) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );

  dialog.addEventListener('close', () => {
    root.classList.remove('lb-open');
    img.removeAttribute('src');
    group[index]?.focus();
  });
}

/* ==========================================================================
   Boot
   ========================================================================== */

function boot(): void {
  /* Booted: the head watchdog must not strip the reveal gate any more. */
  clearTimeout((window as unknown as { __hteGate?: number }).__hteGate);

  if (reducedMotion.matches) {
    /* Nothing to animate: drop the gate so CSS never hides anything. */
    root.classList.remove('js-motion');
  } else {
    setUpReveals();
  }
  setUpMobileNav();
  setUpLightbox();
  setUpHeaderState();
}

boot();
