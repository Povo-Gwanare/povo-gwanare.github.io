(() => {
  'use strict';

  if (!document.querySelector('link[data-site-content-style]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'assets/site-content.css';
    css.dataset.siteContentStyle = 'true';
    document.head.appendChild(css);
  }

  const text = (selector, value) => {
    if (typeof value !== 'string' || !value.trim()) return;
    document.querySelectorAll(selector).forEach(node => { node.textContent = value; });
  };
  const path = value => {
    if (!value) return '';
    return String(value).replace(/^\/+/, '');
  };
  const para = (container, value) => {
    String(value || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).forEach(line => {
      const p = document.createElement('p');
      p.textContent = line;
      container.appendChild(p);
    });
  };

  async function loadSettings() {
    try {
      const response = await fetch('data/site-settings.json', { cache: 'no-store' });
      if (!response.ok) return;
      const s = await response.json();

      text('.hero-lead', s.homepage_lead);
      text('.intro-grid .large-copy', s.intro_lead);
      text('.intro-grid > div > p:not(.large-copy)', s.intro_detail);
      text('.feature-grid > div:first-child > p', s.language_description);
      text('footer p', s.footer_description);

      if (s.contact_email) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
          a.href = 'mailto:' + s.contact_email;
          a.textContent = s.contact_email;
        });
      }
      if (s.instagram_url) {
        document.querySelectorAll('a[href*="instagram.com"]').forEach(a => { a.href = s.instagram_url; });
      }
      if (s.logo_image) {
        document.querySelectorAll('.brand-logo').forEach(img => img.src = path(s.logo_image));
      }
      if (s.hero_image) {
        const hero = document.querySelector('.hero');
        if (hero) hero.style.backgroundImage = `linear-gradient(90deg, rgba(20,16,10,.70), rgba(20,16,10,.18)), url("${path(s.hero_image)}")`;
      }
      if (s.author_photo) {
        const author = document.querySelector('.author-photo img');
        if (author) author.src = path(s.author_photo);
      }
      if (s.author_bio) text('.author-biography p', s.author_bio);
    } catch (error) {
      console.warn('Configurações editoriais não carregadas:', error);
    }
  }

  async function loadPageSections() {
    try {
      const response = await fetch('data/page-sections.json', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data)) return;

      const filename = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/i, '') || 'index';
      const sections = data
        .filter(item => item && item.page === filename && item.active !== false && (item.heading || item.body))
        .sort((a, b) => Number(a.order || 9999) - Number(b.order || 9999));

      const main = document.querySelector('main');
      if (!main) return;

      sections.forEach(item => {
        const section = document.createElement('section');
        section.className = 'cms-added-section';
        const kicker = document.createElement('p');
        kicker.className = 'cms-added-kicker';
        kicker.textContent = item.eyebrow || 'CONTEÚDO ADICIONAL';
        section.appendChild(kicker);

        if (item.heading) {
          const heading = document.createElement('h2');
          heading.textContent = item.heading;
          section.appendChild(heading);
        }
        const body = document.createElement('div');
        body.className = 'cms-added-body';
        para(body, item.body);
        section.appendChild(body);
        main.appendChild(section);
      });
    } catch (error) {
      console.warn('Blocos adicionais não carregados:', error);
    }
  }

  loadSettings();
  loadPageSections();
})();
