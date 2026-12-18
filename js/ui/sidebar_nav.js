(function () {
  'use strict';

  const STORAGE_KEY = 'rubik_sidebar_collapsed_v1';
  const toggleBtn = document.getElementById('toggle-sidebar-btn');
  const backdrop = document.getElementById('sidebar-backdrop');
  const sideNav = document.getElementById('app-sidebar');

  const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

  function syncState() {
    if (isMobile()) {
      document.body.classList.remove('sidebar-collapsed');
      const open = document.body.classList.contains('sidebar-mobile-open');
      if (toggleBtn) {
        toggleBtn.textContent = open ? '✕' : '☰';
        toggleBtn.setAttribute('aria-expanded', String(open));
      }
    } else {
      document.body.classList.remove('sidebar-mobile-open');
      let collapsed = false;
      try { collapsed = localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) {}
      document.body.classList.toggle('sidebar-collapsed', collapsed);
      if (toggleBtn) {
        toggleBtn.textContent = collapsed ? '☰' : '✕';
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      }
    }
  }

  toggleBtn?.addEventListener('click', () => {
    if (isMobile()) {
      document.body.classList.toggle('sidebar-mobile-open');
      syncState();
    } else {
      const next = !document.body.classList.contains('sidebar-collapsed');
      try { localStorage.setItem(STORAGE_KEY, next ? '1' : '0'); } catch (e) {}
      syncState();
    }
  });

  backdrop?.addEventListener('click', () => {
    document.body.classList.remove('sidebar-mobile-open');
    syncState();
  });

  window.addEventListener('resize', syncState);
  syncState();

  // Scrollspy for in-page section links inside #app-sidebar
  if (sideNav) {
    const hashLinks = Array.from(sideNav.querySelectorAll('a[href^="#"]'));
    const linkById = new Map();
    hashLinks.forEach(a => linkById.set(a.getAttribute('href').slice(1), a));
    const sections = Array.from(document.querySelectorAll('section[id]')).filter(s => linkById.has(s.id));

    function setActive(id) {
      hashLinks.forEach(a => a.classList.remove('active'));
      const active = linkById.get(id);
      if (active) {
        active.classList.add('active');
        active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }

    hashLinks.forEach(a => {
      a.addEventListener('click', () => {
        setActive(a.getAttribute('href').slice(1));
        if (isMobile()) {
          document.body.classList.remove('sidebar-mobile-open');
          syncState();
        }
      });
    });

    if (sections.length) {
      const updateOnScroll = () => {
        if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 8) {
          setActive(sections[sections.length - 1].id);
          return;
        }
        const triggerY = window.scrollY + 125;
        let currentId = sections[0].id;
        for (const sec of sections) {
          if (sec.offsetTop <= triggerY) currentId = sec.id;
        }
        setActive(currentId);
      };
      window.addEventListener('scroll', updateOnScroll, { passive: true });
      updateOnScroll();
    }
  }
})();
