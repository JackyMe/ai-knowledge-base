/**
 * i18n.js
 * Handles language auto-detection, 4-way routing (zh / en / ja / ko),
 * and the [ 中 | EN | JA | KO ] segmented language switcher.
 */
(function() {
  // Explicit document URLs take precedence; storage is an optional preference.
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };
  function getCurrentPageLang() {
    const path = window.location.pathname;
    if (/\.ko(?:\.html)?$/.test(path)) return 'ko';
    if (/\.ja(?:\.html)?$/.test(path)) return 'ja';
    if (/\.en(?:\.html)?$/.test(path)) return 'en';
    return 'zh';
  }

  function getPathForLang(targetLang) {
    let path = window.location.pathname;
    if (path.endsWith('/')) path += 'index.html';
    else if (!path.endsWith('.html')) path += '.html';
    
    // Normalize to base .html
    let basePath = path.replace(/\.(en|ja|ko)\.html$/, '.html');
    
    if (targetLang === 'zh') {
      return basePath;
    } else if (targetLang === 'en') {
      return basePath.replace(/\.html$/, '.en.html');
    } else if (targetLang === 'ja') {
      return basePath.replace(/\.html$/, '.ja.html');
    } else if (targetLang === 'ko') {
      return basePath.replace(/\.html$/, '.ko.html');
    }
    return path;
  }

  function getPreferredLang() {
    let savedLang = storage.get('site_lang');
    if (savedLang === 'en' || savedLang === 'zh' || savedLang === 'ja' || savedLang === 'ko') return savedLang;
    
    // Auto-detect based on browser language
    let browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (browserLang.startsWith('ko')) return 'ko';
    if (browserLang.startsWith('ja')) return 'ja';
    if (browserLang.startsWith('zh')) return 'zh';
    return 'en';
  }

  function applyLanguageRedirect() {
    // Only directory entry points auto-select language; clean document URLs are explicit.
    if (!window.location.pathname.endsWith('/')) return;
    const currentLang = getCurrentPageLang();
    const targetLang = getPreferredLang();
    
    if (currentLang !== targetLang) {
      const newPath = getPathForLang(targetLang);
      window.location.replace(newPath + window.location.search + window.location.hash);
    }
  }

  // Execute redirect check immediately to prevent flicker
  applyLanguageRedirect();

  // Setup UI toggle on DOM loaded
  document.addEventListener('DOMContentLoaded', () => {
    const currentLang = getCurrentPageLang();

    // 1. Support 4-way segmented buttons (.lang-switcher)
    const buttons = document.querySelectorAll('.lang-switcher .lang-btn');
    buttons.forEach(btn => {
      const lang = btn.dataset.lang;
      const isActive = lang === currentLang;
      const name = {zh:'中文',en:'EN · English',ja:'JA · 日本語',ko:'KO · 한국어'}[lang];
      if(name)btn.setAttribute('aria-label',name);
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
      // Remove hardcoded inline styles so CSS theme handles active state
      btn.style.background = '';
      btn.style.color = '';
      btn.style.boxShadow = '';

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (lang === currentLang) return;
        storage.set('site_lang', lang);
        const targetPath = getPathForLang(lang);
        const hash = window.location.hash;
        const chapter = document.getElementById(hash.slice(1))?.closest('section[id]');
        const fragment = chapter && /(?:codex|claude-code)-guide/.test(targetPath) && lang === 'zh'
          ? '#' + chapter.id : hash;
        window.location.href = targetPath + window.location.search + fragment;
      });
    });

    // A rebuilt course and a localized reference share some, but not all, anchors.
    const alternates = document.querySelectorAll('.guide-languages a[hreflang]');
    alternates.forEach(link => {
      function syncChapter() {
        const target = document.getElementById(window.location.hash.slice(1));
        const chapter = target?.closest('section[id]');
        link.search = window.location.search;
        link.hash = chapter?.id || '';
      }
      syncChapter();
      link.addEventListener('click', () => {
        syncChapter();
        storage.set('site_lang', link.hreflang);
      });
    });

    // 2. Backward-compatibility for old checkbox toggle if any remains
    const toggleCb = document.getElementById('lang-toggle-cb');
    if (toggleCb) {
      toggleCb.checked = currentLang === 'en';
      const knob = toggleCb.nextElementSibling ? toggleCb.nextElementSibling.querySelector('.knob') : null;
      if (knob) {
        knob.style.transform = currentLang === 'en' ? 'translateX(28px)' : 'translateX(0)';
      }
      toggleCb.addEventListener('change', () => {
        const newLang = toggleCb.checked ? 'en' : 'zh';
        storage.set('site_lang', newLang);
        window.location.href = getPathForLang(newLang) + window.location.search + window.location.hash;
      });
    }
  });
})();
