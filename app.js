(() => {
  'use strict';
  const main = document.querySelector('main');
  const config = window.PORTFOLIO;

  const captionStorageKey = 'samuel-shaw.about-captions.' + (config.aboutCaptionRevision || 'v1');
  let editingCaptions = false;
  let captionSaveState = '';
  let captionEdits = {};
  function readCaptionEdits(value) {
    const result = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
    config.aboutPhotos.forEach((photo, index) => {
      const item = value[index];
      if (!item || typeof item !== 'object') return;
      const edit = {};
      if (typeof item.title === 'string') edit.title = item.title.slice(0, 80);
      if (typeof item.caption === 'string') edit.caption = item.caption.slice(0, 300);
      result[index] = edit;
    });
    return result;
  }
  try {
    captionEdits = readCaptionEdits(JSON.parse(localStorage.getItem(captionStorageKey) || '{}'));
  } catch { /* Browsers can disable storage for local files. Export is still available. */ }
  function aboutPhoto(index) {
    return { ...config.aboutPhotos[index], ...(captionEdits[index] || {}) };
  }
  function saveCaptionEdits() {
    try {
      localStorage.setItem(captionStorageKey, JSON.stringify(captionEdits));
      captionSaveState = 'Saved in this browser';
    } catch {
      captionSaveState = 'Use Download captions to keep your changes';
    }
    const status = main.querySelector('[data-caption-status]');
    if (status) status.textContent = captionSaveState;
  }
  function downloadCaptions() {
    const payload = { version: 1, photos: config.aboutPhotos.map((photo, index) => ({
      photo: 'about-' + String(index + 1).padStart(2, '0') + '.jpg',
      title: aboutPhoto(index).title || '',
      caption: aboutPhoto(index).caption || ''
    })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Samuel_Shaw_About_Captions.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const { routes, normalizePath } = window.PortfolioPages;
  const description = document.querySelector('meta[name="description"]');
  const canonical = document.querySelector('link[rel="canonical"]');
  function render() {
    const result = window.PortfolioPages.render(config, location.pathname, { editingCaptions, captionSaveState, captionEdits });
    main.innerHTML = result.html;
    main.dataset.page = result.page;
    document.title = result.title;
    description.content = result.description;
    if (canonical) canonical.href = 'https://samuelshaw.ca' + result.canonicalPath;
    document.querySelectorAll('[data-nav]').forEach(link => {
      if (link.dataset.nav === result.page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    main.dataset.route = result.canonicalPath;
    startSlideshow();
  }
  function migrateHash() {
    if (!location.hash.startsWith('#/')) return false;
    const path = normalizePath(location.hash.slice(1));
    // Unknown legacy links go to the real host's 404 response.
    if (!routes.includes(path)) { location.replace(path); return true; }
    history.replaceState(null, '', path + location.search);
    return false;
  }
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Home "recent-projects" slideshow. Every render starts on the first slide (the first project in content.js). */
  const slideDelay = 5000;
  let slideTimer;
  function showSlide(show, index) {
    const slides = show.querySelectorAll('.slide');
    const active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === active);
      slide.inert = i !== active;
      if (i === active) slide.removeAttribute('aria-hidden'); else slide.setAttribute('aria-hidden', 'true');
    });
    show.querySelectorAll('[data-slide-to]').forEach((dot, i) => {
      if (i === active) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
    });
    show.dataset.index = active;
  }
  function setSlidePaused(show, paused) {
    show.dataset.paused = paused;
    const toggle = show.querySelector('[data-slide-toggle]');
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    toggle.firstElementChild.textContent = paused ? '▶' : '❚❚';
  }
  function startSlideshow() {
    if (slideTimer) clearTimeout(slideTimer);
    const show = main.querySelector?.('[data-slideshow]');
    if (!show) return;
    if (!show.dataset.ready) {
      show.dataset.ready = 'true';
      if (reduceMotion()) setSlidePaused(show, true);
      const hold = () => { show.dataset.hold = 'true'; clearTimeout(slideTimer); };
      const release = () => { delete show.dataset.hold; startSlideshow(); };
      show.addEventListener('mouseenter', hold);
      show.addEventListener('mouseleave', release);
      show.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) hold(); });
      show.addEventListener('focusout', event => { if (!show.contains(event.relatedTarget)) release(); });
    }
    if (show.dataset.paused === 'true' || show.dataset.hold) return;
    slideTimer = setTimeout(() => {
      if (!show.isConnected) return;
      showSlide(show, Number(show.dataset.index || 0) + 1);
      startSlideshow();
    }, slideDelay);
  }
  const sceneryToggle = document.querySelector('.scenery-toggle');
  if (sceneryToggle) {
    const returnButton = document.querySelector('.scenery-return');
    let dragStart, dragged = false;
    const panels = document.querySelectorAll('.site-header, main, .skip-link');
    function showScenery(show) {
      document.documentElement.classList.toggle('scenery-only', show);
      returnButton.hidden = !show;
      if (show) {
        transition?.skipTransition();
        returnButton.focus({preventScroll: true});
      }
      for (const panel of panels) panel.inert = show;
      if (!show) sceneryToggle.focus({preventScroll: true});
    }
    sceneryToggle.hidden = false;
    sceneryToggle.addEventListener('click', () => showScenery(true));
    returnButton.addEventListener('pointerdown', event => {
      dragStart = [event.clientX, event.clientY];
      dragged = false;
    });
    returnButton.addEventListener('pointermove', event => {
      if (dragStart && Math.hypot(event.clientX-dragStart[0], event.clientY-dragStart[1]) > 8) dragged = true;
    });
    returnButton.addEventListener('pointerup', () => { dragStart = null; });
    returnButton.addEventListener('pointercancel', () => { dragStart = null; });
    returnButton.addEventListener('click', event => {
      if (!dragged || !event?.detail) showScenery(false);
      dragged = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !returnButton.hidden) showScenery(false);
    });
    window.addEventListener('popstate', () => { if (!returnButton.hidden) showScenery(false); });
  }
  let navigation = 0;
  let transition;
  function projectPath(path) {
    return /^\/projects\/[^/]+\/$/.test(path);
  }
  function preview(path) {
    if (!path) return null;
    if (projectPath(main.dataset.route)) return main.querySelector('.detail-photo-one img');
    return main.querySelector(`a[href="${path}"] .project-glyph, a[href="${path}"] .card-preview img`);
  }
  function visit(destination = {}) {
    const sequence = ++navigation;
    if (transition) {
      transition.skipTransition();
      for (const old of main.querySelectorAll('[style*="view-transition-name"]')) old.style.removeProperty('view-transition-name');
    }
    const from = main.dataset.route;
    const to = normalizePath(location.pathname);
    const shared = projectPath(to) ? to : projectPath(from) ? from : null;
    const animate = document.startViewTransition && !reduceMotion();
    const source = animate && preview(shared);
    const previousTop = animate && main.getBoundingClientRect?.().top;
    if (source) source.style.viewTransitionName = 'project-preview';
    let target;
    function update() {
      if (sequence !== navigation) return;
      dismissImage(false);
      render();
      window.scrollTo({top: destination.y || 0, behavior: 'instant'});
      const focus = routes.includes(destination.focus) && main.querySelector(`a[href="${destination.focus}"]`);
      (focus || main).focus({preventScroll: true});
      if (typeof previousTop === 'number') {
        document.documentElement.style.setProperty('--previous-page-offset', (previousTop - main.getBoundingClientRect().top) + 'px');
      }
      target = source && preview(shared);
      if (target) target.style.viewTransitionName = 'project-preview';
      // Give a cold project image one short decode window before taking its snapshot.
      if (target?.decode && !target.complete) {
        return Promise.race([target.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, 100))]);
      }
    }
    if (!animate) {
      update();
      if (main.animate && !reduceMotion()) main.animate([{opacity: .35}, {opacity: 1}], {duration: 230, easing: 'ease-out'});
      return;
    }
    transition = document.startViewTransition(update);
    // A second navigation may supersede the snapshot before it becomes ready.
    transition.ready.catch(error => { if (error.name !== 'AbortError') console.error(error); });
    transition.finished.finally(() => {
      if (sequence !== navigation) return;
      target?.style.removeProperty('view-transition-name');
      transition = null;
    });
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  document.addEventListener('click', event => {
    // Leave error-page links native so the next request gets fresh indexing metadata.
    if (!canonical) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.hash || !routes.includes(normalizePath(url.pathname))) return;
    event.preventDefault();
    const path = normalizePath(url.pathname);
    if (path === normalizePath(location.pathname) && url.search === location.search) return;
    if (path === '/projects/' && history.state?.origin === path && projectPath(main.dataset.route)) {
      history.back();
      return;
    }
    history.replaceState({...history.state, y: window.scrollY, focus: projectPath(path) ? path : null}, '', location.href);
    history.pushState({origin: normalizePath(location.pathname)}, '', path + url.search);
    visit();
  });
  window.addEventListener('popstate', () => visit(history.state || {}));
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#/') && !migrateHash()) render();
  });

  main.addEventListener('click', event => {
    const show = event.target.closest('[data-slideshow]');
    if (!show) return;
    const dot = event.target.closest('[data-slide-to]');
    if (dot) showSlide(show, Number(dot.dataset.slideTo));
    else if (event.target.closest('[data-slide-toggle]')) setSlidePaused(show, show.dataset.paused !== 'true');
    else return;
    if (!show.matches(':hover')) delete show.dataset.hold;
    startSlideshow();
  });

  main.addEventListener('click', event => {
    const control = event.target.closest('[data-caption-action]');
    if (!control) return;
    if (control.dataset.captionAction === 'toggle') {
      editingCaptions = !editingCaptions;
      if (!editingCaptions) saveCaptionEdits();
      render();
      main.querySelector('[data-caption-action="toggle"]')?.focus();
    } else if (control.dataset.captionAction === 'download') {
      downloadCaptions();
    }
  });
  main.addEventListener('input', event => {
    const field = event.target.closest('[data-caption-field]');
    if (!field) return;
    const index = Number(field.dataset.captionIndex);
    const key = field.dataset.captionField;
    if (!Number.isInteger(index) || index < 0 || index >= config.aboutPhotos.length || !['title', 'caption'].includes(key)) return;
    const value = field.value.slice(0, key === 'title' ? 80 : 300);
    captionEdits[index] = { ...(captionEdits[index] || {}), [key]: value };
    const window = field.closest('.about-photo');
    if (key === 'title') {
      const title = window.querySelector('.window-title');
      title.textContent = value || 'photo-' + String(index + 1).padStart(2, '0') + '.jpg';
      window.setAttribute('aria-label', title.textContent);
    } else {
      let caption = window.querySelector('figcaption');
      if (value) {
        if (!caption) {
          caption = document.createElement('figcaption');
          window.querySelector('figure').append(caption);
        }
        caption.textContent = value;
      } else {
        caption?.remove();
      }
    }
    saveCaptionEdits();
  });

  const lightbox = document.querySelector('#image-lightbox');
  let imageTrigger;
  let imageAnimation;
  function animateImage(closing) {
    if (reduceMotion() || !imageTrigger?.isConnected) return;
    const image = lightbox.querySelector('img');
    const small = imageTrigger.querySelector('img').getBoundingClientRect();
    const large = image.getBoundingClientRect();
    if (!large.width || !small.width || !image.animate) return;
    const thumbnail = { transformOrigin: '0 0', transform: `translate(${small.x-large.x}px,${small.y-large.y}px) scale(${small.width/large.width},${small.height/large.height})` };
    const full = { transformOrigin: '0 0', transform: 'none' };
    return image.animate(closing ? [full, thumbnail] : [thumbnail, full], {duration: closing ? 170 : 230, easing: 'cubic-bezier(.22,.72,.2,1)'});
  }
  function dismissImage(animate = true) {
    if (!lightbox?.open) return;
    imageAnimation?.cancel();
    const finish = () => {
      lightbox.close();
      imageTrigger?.focus({preventScroll:true});
      imageTrigger = null;
    };
    imageAnimation = animate && animateImage(true);
    if (imageAnimation) imageAnimation.onfinish = finish;
    else finish();
  }
  if (lightbox) {
    main.addEventListener('click', event => {
      const trigger = event.target.closest('[data-full-image]');
      if (!trigger) return;
      const source = trigger.querySelector('img');
      const image = lightbox.querySelector('img');
      imageTrigger = trigger;
      image.width = Number(source.getAttribute('width')) || source.naturalWidth;
      image.height = Number(source.getAttribute('height')) || source.naturalHeight;
      image.style.width = `min(${image.width}px, 90vw, ${74 * image.width / image.height}dvh)`;
      image.src = source.currentSrc;
      image.alt = source.alt;
      lightbox.querySelector('p').textContent = trigger.parentElement?.querySelector('figcaption')?.textContent || source.alt;
      lightbox.showModal();
      imageAnimation = animateImage(false);
      const original = new Image();
      original.onload = () => { if (imageTrigger === trigger) image.src = original.src; };
      original.src = trigger.dataset.fullImage;
    });
    lightbox.querySelector('button').addEventListener('click', () => dismissImage());
    lightbox.addEventListener('cancel', event => { event.preventDefault(); dismissImage(); });
    lightbox.addEventListener('click', event => { if (event.target === lightbox) dismissImage(); });
  }
  if (!migrateHash()) {
    const path = normalizePath(location.pathname);
    const hasSavedCaptions = path === '/about/' && Object.keys(captionEdits).length > 0;
    if (main.dataset.route !== path || hasSavedCaptions) {
      render();
    } else {
      startSlideshow();
    }
  }
})();
