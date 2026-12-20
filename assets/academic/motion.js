(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const header = document.querySelector('.site-header');
  const nav = header.querySelector('.primary-nav');
  const links = [...nav.querySelectorAll('a:not(.nav-contact)')];
  const sections = links.map(link => {
    if (link.hash) return document.getElementById(link.hash.slice(1));
    if (link.pathname.includes('/publications/')) return document.getElementById('publications');
    return document.querySelector('.teaching-preview');
  });
  const currentPage = nav.querySelector('[aria-current="page"]');
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);

  // One underline follows pointer or keyboard navigation, then returns to the section.
  let active = currentPage;
  let hovered = null;
  const placeMarker = () => {
    const focused = nav.querySelector('a:focus-visible:not(.nav-contact)');
    const link = focused || hovered || active;
    nav.classList.toggle('has-marker', Boolean(link));
    if (!link) return;
    nav.style.setProperty('--marker-left', link.offsetLeft + 'px');
    nav.style.setProperty('--marker-width', link.offsetWidth + 'px');
  };
  links.forEach(link => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || !finePointer.matches) return;
      hovered = link;
      placeMarker();
    });
    link.addEventListener('pointerleave', () => {
      hovered = null;
      placeMarker();
    });
  });
  nav.addEventListener('focusin', placeMarker);
  nav.addEventListener('focusout', placeMarker);
  if ('ResizeObserver' in window) new ResizeObserver(placeMarker).observe(nav);
  document.fonts?.ready.then(placeMarker);

  let scrollFrame = 0;
  const updateScroll = () => {
    scrollFrame = 0;
    const extent = document.documentElement.scrollHeight - innerHeight;
    const fraction = extent > 0 ? Math.max(0, Math.min(1, scrollY / extent)) : 0;
    const sectionIndex = sections.findIndex(section => {
      if (!section) return false;
      const bounds = section.getBoundingClientRect();
      return bounds.top <= 160 && bounds.bottom > 160;
    });
    const next = links[sectionIndex] || currentPage;
    if (next !== active) {
      active?.classList.remove('is-active');
      active = next;
      active?.classList.add('is-active');
      placeMarker();
    }
    header.classList.toggle('is-scrolled', scrollY > 16);
    progress.style.transform = `scaleX(${fraction})`;
  };
  const queueScroll = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  };
  addEventListener('scroll', queueScroll, {passive: true});
  addEventListener('resize', queueScroll);
  if ('ResizeObserver' in window) new ResizeObserver(queueScroll).observe(document.body);
  placeMarker();
  updateScroll();

  // The observer starts an entrance, never gates visibility. Deep links, focus
  // and fast scrolling can all bypass the animation without hiding content.
  if ('IntersectionObserver' in window && !reduced.matches) {
    const targets = document.querySelectorAll([
      '.news-item', '.about-section > *', '.research-heading', '.research-item', '.research-outlook',
      '.section-heading', '.paper-reel-shell', '.publication-row', '.experience-section > .section-label', '.timeline-item',
      '.industry-header', '.project-list details', '.teaching-preview > *',
      '.contact-section > *', '.teaching-row', '.detail-figure', '.page-intro', '.detail-meta'
    ].join(','));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.boundingClientRect.top < 100 || entry.target.matches(':focus-within, .is-selected')) continue;
        entry.target.classList.add('is-revealed');
      }
    }, {rootMargin: '0px 0px -12px'});
    targets.forEach(target => observer.observe(target));
    reduced.addEventListener('change', () => {
      observer.disconnect();
      targets.forEach(target => target.classList.remove('is-revealed'));
    }, {once: true});
  }

  // Follow the actual curve in SVG coordinates once, independent of viewport
  // scaling. Never leave an observer or frame loop running after lock-on.
  const portrait = document.querySelector('.portrait-block');
  if (portrait && !reduced.matches && 'IntersectionObserver' in window) {
    const route = portrait.querySelector('.trace-route');
    // Reuse the curve for subsequent frames, before applying the opening dashes.
    const signal = route.cloneNode(false);
    signal.removeAttribute('id');
    signal.setAttribute('class','trace-signal');
    route.after(signal);
    const probe = portrait.querySelector('.trace-probe');
    const position = portrait.querySelector('.trace-position');
    const length = route.getTotalLength();
    const label = n => String(Math.round(n)).padStart(3,'0');
    let animation, start, lastReadout = -Infinity;
    const finish = () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      probe.setAttribute('visibility','hidden');
      route.removeAttribute('stroke-dashoffset');
      route.removeAttribute('stroke-dasharray');
      portrait.classList.remove('is-tracing');
      portrait.classList.add('is-locked');
      position.textContent = 'X 493  Y 022';
      reduced.removeEventListener('change',finish);
      document.removeEventListener('visibilitychange',finish);
    };
    const advance = now => {
      start ??= now;
      const elapsed = (now-start)/1900;
      if (elapsed >= 1) { finish(); return; }
      const fraction = elapsed*elapsed*(3-2*elapsed);
      const p = route.getPointAtLength(length*fraction);
      route.setAttribute('stroke-dashoffset',100*(1-fraction));
      probe.setAttribute('transform','translate('+p.x+' '+p.y+')');
      probe.setAttribute('visibility','visible');
      if (now-lastReadout >= 85) {
        position.textContent = 'X '+label(p.x)+'  Y '+label(p.y);
        lastReadout = now;
      }
      animation = requestAnimationFrame(advance);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && start == null && !animation) {
        portrait.classList.add('is-tracing');
        route.setAttribute('stroke-dasharray','100');
        route.setAttribute('stroke-dashoffset','100');
        animation = requestAnimationFrame(advance);
      } else if (!entry.isIntersecting && animation) finish();
    });
    observer.observe(portrait);
    reduced.addEventListener('change',finish);
    document.addEventListener('visibilitychange',finish);
  }

  // Each marker follows the actual SVG curve, in the same viewBox. Leave the
  // original dashed animation intact where CSS motion paths aren't available.
  if (window.CSS?.supports('offset-path', 'path("M0 0 H10")')) {
    document.querySelectorAll('.research-diagram svg').forEach(svg => {
      const make = (name,attributes) => {
        const element = document.createElementNS(svg.namespaceURI,name);
        for (const [key,value] of Object.entries(attributes)) element.setAttribute(key,value);
        return element;
      };
      const tracking = svg.closest('.research-diagram--tracking');
      svg.querySelectorAll('.diagram-flow').forEach((curve,i) => {
        curve.setAttribute('pathLength','100');
        curve.classList.add('route-'+i);
        const marker = make('g',{class:'diagram-runner route-'+i});
        marker.style.offsetPath = 'path("' + curve.getAttribute('d') + '")';
        if (tracking && i === 0) {
          marker.append(make('path',{d:'M-10 -4V-10H-4 M4 -10H10V-4 M10 4V10H4 M-4 10H-10V4'}));
        }
        marker.append(make('circle',{r:7,opacity:'.18'}),make('circle',{r:3.4}));
        svg.append(marker);
      });
      svg.classList.add('has-runners');
    });
  }

  const tiltTargets = [...document.querySelectorAll('.portrait-frame, .publication-thumb')];
  tiltTargets.forEach(target => {
    target.classList.add('motion-tilt');
    let frame = 0, point;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      target.style.setProperty('--tilt-x', '0deg');
      target.style.setProperty('--tilt-y', '0deg');
    };
    target.addEventListener('pointermove', event => {
      if (reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
      point = {x: event.clientX, y: event.clientY};
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (point.x - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (point.y - rect.top) / rect.height));
        target.style.setProperty('--tilt-x', `${(0.5 - y) * 3}deg`);
        target.style.setProperty('--tilt-y', `${(x - 0.5) * 4}deg`);
        target.style.setProperty('--pointer-x', `${x * 100}%`);
        target.style.setProperty('--pointer-y', `${y * 100}%`);
        frame = 0;
      });
    });
    target.addEventListener('pointerleave', reset);
    target.addEventListener('blur', reset, true);
    reduced.addEventListener('change', reset);
    finePointer.addEventListener('change', reset);
  });
  const gallery = document.querySelector('.photo-gallery');
  let slideTimer, frameTimer;
  let currentPhoto = gallery?.querySelector('[aria-current=true]');
  gallery?.querySelector('.photo-track').addEventListener('scroll', () => {
    gallery.classList.add('is-shifting');
    gallery.classList.remove('is-framed');
    clearTimeout(slideTimer);
    slideTimer = setTimeout(() => {
      gallery.classList.remove('is-shifting');
      const selected = gallery.querySelector('[aria-current=true]');
      if (selected === currentPhoto) return;
      currentPhoto = selected;
      if (reduced.matches || document.hidden || !portrait.classList.contains('is-locked')) return;
      gallery.classList.add('is-framed');
      clearTimeout(frameTimer);
      frameTimer = setTimeout(() => gallery.classList.remove('is-framed'), 1350);
    }, 160);
  }, {passive: true});
})();
