// American Numismatic Exchange: site behaviour. No dependencies. Everything here is an enhancement;
// pages are complete without it.
(() => {
  const d = document, root = d.documentElement, me = d.currentScript;
  const vendor = me ? me.dataset.vendor : '', ver = me ? me.dataset.ver : '';
  window.ANE_READY = true;

  // Header condenses once the utility bar has scrolled away.
  const mast = d.querySelector('.masthead'), utility = d.querySelector('.utility');
  if (mast && utility && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => mast.classList.toggle('is-stuck', !e.isIntersecting)).observe(utility);
  }

  // Mobile menu: a full-screen panel. The rest of the page is inert while it is open.
  const menuBtn = d.querySelector('.menu-btn'), nav = d.getElementById('site-nav');
  if (menuBtn && nav) {
    const others = [d.querySelector('main'), d.querySelector('.site-footer'), utility].filter(Boolean);
    const wide = matchMedia('(min-width: 901px)');
    const setMenu = (open, focus = true) => {
      root.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.querySelector('.menu-btn-text').textContent = open ? 'Close' : 'Menu';
      others.forEach(el => { el.inert = open; });
      if (focus) (open ? nav.querySelector('a') : menuBtn).focus();
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false, false); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });
    wide.addEventListener('change', () => { if (wide.matches && root.classList.contains('menu-open')) setMenu(false, false); });
  }

  // Reveal sections as they enter the viewport (only when the head script enabled motion).
  const waiting = d.querySelectorAll('[data-reveal], .rings');
  if (waiting.length) {
    if (root.classList.contains('motion') && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      waiting.forEach(el => io.observe(el));
    } else {
      root.classList.add('reveal-all');
    }
  }

  // Coin viewer: switch between obverse and reverse.
  d.querySelectorAll('[data-viewer]').forEach(viewer => {
    const faces = viewer.querySelectorAll('.viewer-face'), buttons = viewer.querySelectorAll('.seg button');
    const status = viewer.querySelector('.viewer-status');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      faces.forEach(f => f.classList.toggle('is-active', f.dataset.face === button.dataset.show));
      if (status) status.textContent = 'Showing the ' + button.dataset.show + '.';
    }));
  });

  // Enlarged coin photographs: PhotoSwipe is loaded the first time a photograph is opened.
  const zoomLinks = d.querySelectorAll('[data-gallery] a[data-pswp-width]');
  if (zoomLinks.length && vendor) {
    let lightbox = null, loading = null;
    const q = ver ? '?ver=' + encodeURIComponent(ver) : '';
    const load = () => loading || (loading = (async () => {
      const css = d.createElement('link');
      css.rel = 'stylesheet';
      css.href = vendor + 'photoswipe.css' + q;
      d.head.appendChild(css);
      const { default: Lightbox } = await import(vendor + 'photoswipe-lightbox.esm.min.js' + q);
      lightbox = new Lightbox({
        gallery: '[data-gallery]',
        children: 'a[data-pswp-width]',
        pswpModule: () => import(vendor + 'photoswipe.esm.min.js' + q),
        bgOpacity: 0.96,
        padding: { top: 56, bottom: 72, left: 16, right: 16 },
        maxZoomLevel: 3,
        closeTitle: 'Close',
        zoomTitle: 'Zoom',
        arrowPrevTitle: 'Previous photograph',
        arrowNextTitle: 'Next photograph',
      });
      lightbox.on('uiRegister', () => {
        lightbox.pswp.ui.registerElement({
          name: 'caption', order: 9, isButton: false, appendTo: 'root',
          onInit: (el, pswp) => {
            const show = () => { const a = pswp.currSlide && pswp.currSlide.data.element; el.textContent = a ? (a.dataset.caption || '') : ''; };
            pswp.on('change', show);
            show();
          },
        });
      });
      lightbox.init();
      return lightbox;
    })());
    zoomLinks.forEach(link => link.addEventListener('click', async e => {
      if (lightbox || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      try {
        const lb = await load(), gallery = link.closest('[data-gallery]');
        lb.loadAndOpen([...gallery.querySelectorAll('a[data-pswp-width]')].indexOf(link), { gallery });
      } catch (err) {
        location.href = link.href;
      }
    }));
  }

  // Policy pages: the table of contents collapses on small screens.
  const toc = d.querySelector('.toc'), tocToggle = toc && toc.querySelector('.toc-toggle');
  if (tocToggle) {
    tocToggle.hidden = false;
    const setToc = open => { toc.classList.toggle('open', open); tocToggle.setAttribute('aria-expanded', String(open)); };
    tocToggle.addEventListener('click', () => setToc(tocToggle.getAttribute('aria-expanded') !== 'true'));
    toc.querySelector('nav').addEventListener('click', e => {
      if (e.target.closest('a') && matchMedia('(max-width: 900px)').matches) setToc(false);
    });
  }

  // Inquiry form: composes an email in the visitor's own email application. Nothing is sent to the website.
  const form = d.querySelector('[data-inquiry]');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = new FormData(form), get = k => (f.get(k) || '').toString().trim();
      const lines = [
        'Name: ' + get('name'),
        get('organization') && 'Company or estate: ' + get('organization'),
        get('phone') && 'Telephone: ' + get('phone'),
        'I am: ' + get('role'),
        'Interested in: ' + get('series'),
        'Looking to: ' + get('intent'),
        '',
        get('message'),
      ].filter(l => l !== false && l !== undefined);
      const subject = get('series') === 'A general inquiry' ? 'Inquiry for the trading desk' : get('series') + ' inquiry';
      location.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      const status = form.querySelector('.form-status');
      if (status) status.textContent = 'Your email application should now be open with your inquiry ready to send. If nothing opened, email ' + form.dataset.to + ' directly.';
    });
  }
})();
