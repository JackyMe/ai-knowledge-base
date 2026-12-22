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

  // All editions retain public IDs. A translation may have a different worked
  // example for the same number, so only pair examples that teach the same task.
  /* chapter-variants:start */
  const chapterVariants = {"ai-browser-computer-use":{"overview--search":["zh"]},"ai-capability-expansion":{"attendance-clear":["en","ja","ko"],"attendance-demo":["en","ja","ko"],"attendance-number":["en","ja","ko"],"case-a--source":["en","ja","ko"],"case-studies--extra-1":["en","ja","ko"],"case-studies--extra-2":["en","ja","ko"],"engine--extra-1":["en","ja","ko"],"engine--walkthrough":["en","ja","ko"],"indie--extra-1":["en","ja","ko"],"learning-system--example-1":["en","ja","ko"],"learning-system--example-2":["en","ja","ko"],"learning-system--example-3":["en","ja","ko"],"learning-system--transfer":["en","ja","ko"],"mapping--extra-1":["en","ja","ko"]},"ai-leverage-guide":{"cases--answer":["zh"],"cases--example-1":["en","ja","ko"],"principles--correction":["zh"],"principles--repair":["en","ja","ko"]},"ai-ui-design-collab":{"compose--extra-1":["en","ja","ko"],"ios-web--extra-1":["en","ja","ko"],"ios-web--swift":["zh"],"ios-web--test":["zh"],"ios-web--theme":["zh"],"prompts--task-1":["zh"],"prompts--task-2":["zh"],"prompts--task-3":["zh"],"prompts--task-4":["zh"],"prompts--task-5":["zh"],"prompts--task-6":["zh"],"sync--extra-1":["en","ja","ko"],"verify--android":["zh"],"verify--extra-1":["en","ja","ko"]},"antigravity-usage":{"h3-10":["en","ja","ko"],"h3-13":["en","ja","ko"],"h3-16":["en","ja","ko"],"h3-18":["en","ja","ko"],"h3-2":["en","ja","ko"],"h3-3":["en","ja","ko"],"h3-4":["en","ja","ko"],"h3-6":["en","ja","ko"],"h3-7":["en","ja","ko"],"sec2--mac":["zh"],"sec2--win":["zh"]},"claude-code-guide":{"account-switch--part-1":["en","ja","ko"],"account-switch--part-2":["en","ja","ko"],"account-switch--part-3":["en","ja","ko"],"account-switch--part-4":["en","ja","ko"],"automation--part-1":["en","ja","ko"],"automation--part-2":["en","ja","ko"],"automation--part-3":["en","ja","ko"],"automation--part-4":["en","ja","ko"],"book-roadmap":["en","ja","ko"],"bug-workflow--part-1":["en","ja","ko"],"bug-workflow--part-2":["en","ja","ko"],"bug-workflow--part-3":["en","ja","ko"],"bug-workflow--part-4":["en","ja","ko"],"claude-memory--part-1":["en","ja","ko"],"claude-recovery--part-1":["en","ja","ko"],"claude-recovery--part-2":["en","ja","ko"],"claude-recovery--part-3":["en","ja","ko"],"community-practice--part-1":["en","ja","ko"],"community-practice--part-2":["en","ja","ko"],"community-practice--part-3":["en","ja","ko"],"community-practice--part-4":["en","ja","ko"],"config-debug--part-1":["en","ja","ko"],"config-debug--part-2":["en","ja","ko"],"config-debug--part-3":["en","ja","ko"],"config-debug--part-4":["en","ja","ko"],"config-examples--part-1":["en","ja","ko"],"config-examples--part-2":["en","ja","ko"],"config-examples--part-3":["en","ja","ko"],"config-examples--part-4":["en","ja","ko"],"context--part-1":["en","ja","ko"],"context--part-2":["en","ja","ko"],"context--part-3":["en","ja","ko"],"course-map":["en","ja","ko"],"design-workflow--part-1":["en","ja","ko"],"design-workflow--part-2":["en","ja","ko"],"design-workflow--part-3":["en","ja","ko"],"existing-code-lab--part-1":["en","ja","ko"],"existing-code-lab--part-2":["en","ja","ko"],"existing-code-lab--part-3":["en","ja","ko"],"existing-code-lab--part-4":["en","ja","ko"],"existing-code-lab--part-5":["en","ja","ko"],"existing-code-lab--part-6":["en","ja","ko"],"existing-code-lab--part-7":["en","ja","ko"],"extensions--part-1":["en","ja","ko"],"extensions--part-2":["en","ja","ko"],"feature-workflow--part-1":["en","ja","ko"],"feature-workflow--part-2":["en","ja","ko"],"feature-workflow--part-3":["en","ja","ko"],"feature-workflow--part-4":["en","ja","ko"],"feature-workflow--part-5":["en","ja","ko"],"first-task--part-1":["en","ja","ko"],"first-task--part-2":["en","ja","ko"],"first-task--part-3":["en","ja","ko"],"first-task--part-4":["en","ja","ko"],"first-task--part-5":["en","ja","ko"],"first-task--part-6":["en","ja","ko"],"learning-paths--part-1":["en","ja","ko"],"learning-paths--part-2":["en","ja","ko"],"learning-paths--part-3":["en","ja","ko"],"learning-paths--part-4":["en","ja","ko"],"learning-paths--part-5":["en","ja","ko"],"learning-paths--part-6":["en","ja","ko"],"learning-paths--part-7":["en","ja","ko"],"learning-paths--part-8":["en","ja","ko"],"mental-model--part-1":["en","ja","ko"],"mental-model--part-2":["en","ja","ko"],"mental-model--part-3":["en","ja","ko"],"model-cost--part-1":["en","ja","ko"],"model-cost--part-2":["en","ja","ko"],"model-cost--part-3":["en","ja","ko"],"model-cost--part-4":["en","ja","ko"],"official-practice--part-1":["en","ja","ko"],"official-practice--part-2":["en","ja","ko"],"official-practice--part-3":["en","ja","ko"],"pencil-workflow--part-1":["en","ja","ko"],"pencil-workflow--part-2":["en","ja","ko"],"permissions--part-1":["en","ja","ko"],"project-rules--part-1":["en","ja","ko"],"project-rules--part-2":["en","ja","ko"],"project-rules--part-3":["en","ja","ko"],"project-rules--part-4":["en","ja","ko"],"safe-change-workflow--part-1":["en","ja","ko"],"safe-change-workflow--part-2":["en","ja","ko"],"safe-change-workflow--part-3":["en","ja","ko"],"safe-change-workflow--part-4":["en","ja","ko"],"safe-change-workflow--part-5":["en","ja","ko"],"safe-change-workflow--part-6":["en","ja","ko"],"scratchpad-workflow--part-1":["en","ja","ko"],"scratchpad-workflow--part-2":["en","ja","ko"],"scratchpad-workflow--part-3":["en","ja","ko"],"scratchpad-workflow--part-4":["en","ja","ko"],"scratchpad-workflow--part-5":["en","ja","ko"],"settings-lab--part-1":["en","ja","ko"],"settings-lab--part-2":["en","ja","ko"],"setup--part-1":["en","ja","ko"],"setup--part-2":["en","ja","ko"],"setup--part-3":["en","ja","ko"],"setup--part-4":["en","ja","ko"],"setup--part-5":["en","ja","ko"],"skill-engineering--part-1":["en","ja","ko"],"skill-engineering--part-2":["en","ja","ko"],"skill-engineering--part-3":["en","ja","ko"],"skill-engineering--part-4":["en","ja","ko"],"team-quality--part-1":["en","ja","ko"],"team-quality--part-2":["en","ja","ko"],"team-quality--part-3":["en","ja","ko"],"team-quality--part-4":["en","ja","ko"],"team-quality--part-5":["en","ja","ko"],"tool-stack--part-1":["en","ja","ko"],"tool-stack--part-2":["en","ja","ko"],"troubleshooting--part-1":["en","ja","ko"],"whats-new--part-1":["en","ja","ko"],"whats-new--part-2":["en","ja","ko"]},"codex-guide":{"account-switch--part-1":["en","ja","ko"],"account-switch--part-2":["en","ja","ko"],"automation--part-1":["en","ja","ko"],"automation--part-2":["en","ja","ko"],"automation--part-3":["en","ja","ko"],"automation--part-4":["en","ja","ko"],"automation--part-5":["en","ja","ko"],"bug-workflow--part-1":["en","ja","ko"],"bug-workflow--part-2":["en","ja","ko"],"bug-workflow--part-3":["en","ja","ko"],"bug-workflow--part-4":["en","ja","ko"],"community-practice--part-1":["en","ja","ko"],"community-practice--part-2":["en","ja","ko"],"community-practice--part-3":["en","ja","ko"],"community-practice--part-4":["en","ja","ko"],"config-auth--part-1":["en","ja","ko"],"config-auth--part-2":["en","ja","ko"],"config-auth--part-3":["en","ja","ko"],"config-debug--part-1":["en","ja","ko"],"config-debug--part-2":["en","ja","ko"],"config-debug--part-3":["en","ja","ko"],"config-examples--part-1":["en","ja","ko"],"config-examples--part-2":["en","ja","ko"],"config-examples--part-3":["en","ja","ko"],"config-examples--part-4":["en","ja","ko"],"config-provider--part-1":["en","ja","ko"],"config-recipes--1":["zh"],"config-recipes--2":["zh"],"config-recipes--3":["zh"],"config-recipes--4":["zh"],"config-recipes--5":["zh"],"config-recipes--6":["zh"],"config-recipes--7":["zh"],"context--part-1":["en","ja","ko"],"context--part-2":["en","ja","ko"],"context--part-3":["en","ja","ko"],"course-map":["en","ja","ko"],"design-workflow--part-1":["en","ja","ko"],"design-workflow--part-2":["en","ja","ko"],"design-workflow--part-3":["en","ja","ko"],"design-workflow--part-4":["en","ja","ko"],"dots--part-1":["en","ja","ko"],"dots--part-2":["en","ja","ko"],"dots--part-3":["en","ja","ko"],"dots--part-4":["en","ja","ko"],"dots--part-5":["en","ja","ko"],"dots--part-6":["en","ja","ko"],"dots--part-7":["en","ja","ko"],"dots--part-8":["en","ja","ko"],"dots--part-9":["en","ja","ko"],"endpoint-protocol--catalog":["zh"],"extensions--part-1":["en","ja","ko"],"extensions--part-2":["en","ja","ko"],"extensions--part-3":["en","ja","ko"],"feature-workflow--part-1":["en","ja","ko"],"feature-workflow--part-2":["en","ja","ko"],"feature-workflow--part-3":["en","ja","ko"],"feature-workflow--part-4":["en","ja","ko"],"feature-workflow--part-5":["en","ja","ko"],"first-task--part-1":["en","ja","ko"],"first-task--part-2":["en","ja","ko"],"first-task--part-3":["en","ja","ko"],"first-task--part-4":["en","ja","ko"],"first-task--part-5":["en","ja","ko"],"first-task--part-6":["en","ja","ko"],"hooks-duplicate":["zh"],"learning-paths--part-1":["en","ja","ko"],"learning-paths--part-2":["en","ja","ko"],"learning-paths--part-3":["en","ja","ko"],"learning-paths--part-4":["en","ja","ko"],"learning-paths--part-5":["en","ja","ko"],"learning-paths--part-6":["en","ja","ko"],"learning-paths--part-7":["en","ja","ko"],"learning-paths--part-8":["en","ja","ko"],"model-cost--part-1":["en","ja","ko"],"model-cost--part-2":["en","ja","ko"],"model-cost--part-3":["en","ja","ko"],"model-cost--part-4":["en","ja","ko"],"official-practice--part-1":["en","ja","ko"],"official-practice--part-2":["en","ja","ko"],"official-practice--part-3":["en","ja","ko"],"overview--part-1":["en","ja","ko"],"overview--part-2":["en","ja","ko"],"overview--part-3":["en","ja","ko"],"pencil-workflow--part-1":["en","ja","ko"],"pencil-workflow--part-2":["en","ja","ko"],"pencil-workflow--part-3":["en","ja","ko"],"permissions--part-1":["en","ja","ko"],"permissions--part-2":["en","ja","ko"],"profiles--migration":["zh"],"profiles--part-1":["en","ja","ko"],"project-rules--part-1":["en","ja","ko"],"project-rules--part-2":["en","ja","ko"],"project-rules--part-3":["en","ja","ko"],"project-rules--part-4":["en","ja","ko"],"remote-work--part-1":["en","ja","ko"],"remote-work--part-2":["en","ja","ko"],"remote-work--part-3":["en","ja","ko"],"remote-work--part-4":["en","ja","ko"],"resources--part-1":["en","ja","ko"],"setup--part-1":["en","ja","ko"],"setup--part-2":["en","ja","ko"],"setup--part-3":["en","ja","ko"],"setup--part-4":["en","ja","ko"],"skydive--part-1":["en","ja","ko"],"skydive--part-2":["en","ja","ko"],"skydive--part-3":["en","ja","ko"],"skydive--part-4":["en","ja","ko"],"skydive--part-5":["en","ja","ko"],"skydive--part-6":["en","ja","ko"],"skydive--part-7":["en","ja","ko"],"skydive--part-8":["en","ja","ko"],"skydive-cli":["en","ja","ko"],"skydrive":["en","ja","ko"],"tool-stack--part-1":["en","ja","ko"],"tool-stack--part-2":["en","ja","ko"],"tool-stack--part-3":["en","ja","ko"],"troubleshooting--part-1":["en","ja","ko"],"voice":["en","ja","ko"],"voice-mode":["en","ja","ko"],"whats-new--part-1":["en","ja","ko"],"whats-new--part-2":["en","ja","ko"],"your-dot":["en","ja","ko"]},"grok-ecosystem-guide":{"ch1-3--example":["zh"]},"ops-basics":{"intro--request":["zh"],"ja-completeness":["zh","en","ko"],"stage4--pipeline":["zh"]},"pencil-claude-code-best-practices":{"advanced--extra-1":["en","ja","ko"],"cases--extra-1":["en","ja","ko"],"design-system--extra-1":["en","ja","ko"],"ja-completeness":["zh","en","ko"],"workflows--extra-1":["en","ja","ko"]},"pencil-docs-zh":{"ja-completeness":["zh","en","ko"]},"prompt-context-engineering":{"agentic--extra-1":["en","ja","ko"],"cases--example-1":["en","ja","ko"],"cases--example-2":["en","ja","ko"],"cases--example-3":["en","ja","ko"],"cases--example-4":["en","ja","ko"],"cases--example-5":["en","ja","ko"],"cases--example-6":["en","ja","ko"],"cases--extra-1":["en","ja","ko"],"cases--item-1":["zh"],"cases--item-2":["zh"],"cases--item-3":["zh"],"cases--item-4":["zh"],"cases--item-5":["zh"],"cases--item-6":["zh"],"cost--compare":["zh"],"cost--example-1":["zh"],"cost--extra-1":["en","ja","ko"],"eval--extra-1":["en","ja","ko"],"eval-help":["zh"],"ja-completeness":["zh","en","ko"],"models--criteria":["en","ja","ko"],"overview--example-b":["zh"],"overview--version-b":["en","ja","ko"],"rag--extra-1":["en","ja","ko"],"review-rate":["zh"],"security--example-1":["zh"],"security--handoff":["en","ja","ko"],"structured--example-1":["en","ja","ko"],"structured--extra-1":["en","ja","ko"],"structured--extra-2":["en","ja","ko"],"templates--example-1":["en","ja","ko"],"templates--example-10":["en","ja","ko"],"templates--example-11":["en","ja","ko"],"templates--example-12":["en","ja","ko"],"templates--example-2":["en","ja","ko"],"templates--example-3":["en","ja","ko"],"templates--example-4":["en","ja","ko"],"templates--example-5":["en","ja","ko"],"templates--example-6":["en","ja","ko"],"templates--example-7":["en","ja","ko"],"templates--example-8":["en","ja","ko"],"templates--example-9":["en","ja","ko"],"templates--item-1":["zh"],"templates--item-10":["zh"],"templates--item-11":["zh"],"templates--item-12":["zh"],"templates--item-2":["zh"],"templates--item-3":["zh"],"templates--item-4":["zh"],"templates--item-5":["zh"],"templates--item-6":["zh"],"templates--item-7":["zh"],"templates--item-8":["zh"],"templates--item-9":["zh"]}};
  /* chapter-variants:end */
  const equivalentAnchors = {
    'ai-leverage-guide': {
      'principles--repair':'principles--correction',
      'cases--example-1':'cases--answer',
      'life--example-1':'life--example-2',
      'life--example-2':'life'
    },
    'prompt-context-engineering': {
      'overview--version-b':'overview--example-b',
      'templates--example-1':'templates--item-7',
      'templates--example-2':'templates--item-2',
      'templates--example-4':'templates--item-3',
      'templates--example-5':'templates--item-11',
      'templates--example-6':'templates--item-8',
      'templates--example-7':'templates--item-10',
      'templates--example-8':'templates--item-4',
      'templates--example-9':'templates--item-5',
      'templates--example-11':'templates--item-6',
      'templates--example-12':'templates--item-12'
    }
  };
  const reviewSections = {
    'ops-basics':'stage4','pencil-docs-zh':'troubleshooting',
    'pencil-claude-code-best-practices':'cases','prompt-context-engineering':'eval'
  };
  function translatedHash(lang) {
    const hash=window.location.hash;
    if (!hash || getCurrentPageLang()===lang) return hash;
    const page=window.location.pathname.split('/').pop().replace(/(?:\.(?:en|ko|ja))?(?:\.html)?$/,'');
    let id;
    try { id=decodeURIComponent(hash.slice(1)); } catch { return ''; }
    if (id==='ja-completeness') return '#'+(reviewSections[page]||'');
    const chapter=document.getElementById(id)?.closest('section[id]');
    if (!chapter) return hash;
    const pairs=equivalentAnchors[page];
    if (pairs && getCurrentPageLang()==='zh' && Object.hasOwn(pairs,id))return '#'+pairs[id];
    if (pairs && lang==='zh' && id!==chapter.id) {
      const pair=Object.keys(pairs).find(src=>pairs[src]===id);
      if (pair) return '#'+pair;
      if (page==='ai-leverage-guide' && id.startsWith('life--'))return '#life';
    }
    const absent = chapterVariants[page]?.[id];
    if (absent?.includes(lang)) return '#'+chapter.id;
    return hash;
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
        const fragment = translatedHash(lang);
        window.location.href = targetPath + window.location.search + fragment;
      });
    });

    // A rebuilt course and a localized reference share some, but not all, anchors.
    const alternates = document.querySelectorAll('.guide-languages a[hreflang]');
    alternates.forEach(link => {
      function syncChapter() {
        link.search = window.location.search;
        link.hash = translatedHash(link.hreflang);
      }
      syncChapter();
      document.addEventListener('chapterchange',syncChapter);
      window.addEventListener('hashchange',syncChapter);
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
        window.location.href = getPathForLang(newLang) + window.location.search + translatedHash(newLang);
      });
    }
  });
})();
